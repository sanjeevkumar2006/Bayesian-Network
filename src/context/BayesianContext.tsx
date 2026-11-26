import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  BayesianNetwork,
  BayesianNodeData,
  EvidenceMap,
  NetworkBeliefs,
  Scenario,
  VariableState,
  BayesianNetworkSchema,
} from '../types/bayesian';
import { PREBUILT_NETWORKS } from '../data/prebuiltNetworks';
import { computeExactBeliefs } from '../lib/probability/exactInference';
import { validateDAG, wouldCauseCycle, updateNodeRelationships, DAGValidationResult } from '../lib/probability/dagValidation';
import { reconcileNodeCPT, validateNodeCPT } from '../lib/probability/cptUtils';

export interface UserSettings {
  theme: 'light' | 'dark';
  precision: number;
  autoInference: boolean;
  showGrid: boolean;
}

export interface CalculationLog {
  id: string;
  timestamp: string;
  networkName: string;
  queryNodeName: string;
  evidence: Record<string, string>;
  distribution: Record<string, number>;
}

interface BayesianContextType {
  activeNetwork: BayesianNetwork;
  evidence: EvidenceMap;
  beliefs: NetworkBeliefs;
  priorBeliefs: NetworkBeliefs;
  evidenceLikelihood: number;
  dagValidation: DAGValidationResult;
  calculationHistory: CalculationLog[];
  scenarios: Scenario[];
  settings: UserSettings;
  cptValidationErrors: Record<string, boolean>; // nodeId -> has error

  // Actions
  setActiveNetwork: (network: BayesianNetwork) => void;
  loadPrebuiltNetwork: (id: string) => void;
  resetToDefaultNetwork: () => void;
  addNode: (name: string, states: string[], position?: { x: number; y: number }) => string;
  updateNode: (nodeId: string, updates: Partial<BayesianNodeData>) => void;
  deleteNode: (nodeId: string) => void;
  addEdge: (sourceId: string, targetId: string) => { success: boolean; error?: string };
  deleteEdge: (edgeId: string) => void;
  updateCPT: (nodeId: string, newCPT: Record<string, Record<VariableState, number>>) => void;
  setEvidence: (nodeId: string, state: VariableState | undefined) => void;
  clearEvidence: () => void;
  applyScenarioPreset: (evidence: Record<string, string>) => void;
  saveScenario: (name: string, description: string) => void;
  deleteScenario: (scenarioId: string) => void;
  updateSettings: (newSettings: Partial<UserSettings>) => void;
  logCalculation: (queryNodeName: string, distribution: Record<string, number>) => void;
  importNetworkJSON: (jsonString: string) => { success: boolean; error?: string };
  exportNetworkJSON: () => string;
  exportResultsCSV: () => string;
}

const BayesianContext = createContext<BayesianContextType | null>(null);

const STORAGE_KEYS = {
  NETWORK: 'bayesian_network_active',
  EVIDENCE: 'bayesian_network_evidence',
  SETTINGS: 'bayesian_network_settings',
  SCENARIOS: 'bayesian_network_scenarios',
  HISTORY: 'bayesian_network_history',
};

const DEFAULT_SETTINGS: UserSettings = {
  theme: 'light',
  precision: 3,
  autoInference: true,
  showGrid: true,
};

export const BayesianProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Settings
  const [settings, setSettings] = useState<UserSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  // Apply dark theme class to document element
  useEffect(() => {
    if (settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  // 2. Active Network
  const [activeNetwork, setActiveNetworkState] = useState<BayesianNetwork>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.NETWORK);
      if (saved) {
        const parsed = JSON.parse(saved);
        const validated = BayesianNetworkSchema.safeParse(parsed);
        if (validated.success) return validated.data as BayesianNetwork;
      }
    } catch (e) {
      console.warn('Failed to load saved network:', e);
    }
    return PREBUILT_NETWORKS[0].network;
  });

  // 3. Evidence
  const [evidence, setEvidenceState] = useState<EvidenceMap>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.EVIDENCE);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // 4. Scenarios
  const [scenarios, setScenarios] = useState<Scenario[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SCENARIOS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // 5. Calculation History
  const [calculationHistory, setCalculationHistory] = useState<CalculationLog[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.HISTORY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Persist state updates
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.NETWORK, JSON.stringify(activeNetwork));
    } catch (e) {
      console.warn('Failed to persist network:', e);
    }
  }, [activeNetwork]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.EVIDENCE, JSON.stringify(evidence));
    } catch (e) {
      console.warn('Failed to persist evidence:', e);
    }
  }, [evidence]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SCENARIOS, JSON.stringify(scenarios));
    } catch (e) {
      console.warn('Failed to persist scenarios:', e);
    }
  }, [scenarios]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(calculationHistory.slice(-20)));
    } catch (e) {
      console.warn('Failed to persist history:', e);
    }
  }, [calculationHistory]);

  // DAG Validation memo
  const dagValidation = useMemo(() => {
    return validateDAG(activeNetwork.nodes, activeNetwork.edges);
  }, [activeNetwork.nodes, activeNetwork.edges]);

  // Prior beliefs memo (empty evidence)
  const priorBeliefs = useMemo(() => {
    return computeExactBeliefs(activeNetwork, {}).beliefs;
  }, [activeNetwork]);

  // Current beliefs memo (with current evidence)
  const { beliefs, evidenceLikelihood } = useMemo(() => {
    const res = computeExactBeliefs(activeNetwork, evidence);
    return { beliefs: res.beliefs, evidenceLikelihood: res.evidenceLikelihood };
  }, [activeNetwork, evidence]);

  // CPT Validation errors per node
  const cptValidationErrors = useMemo(() => {
    const map: Record<string, boolean> = {};
    for (const node of activeNetwork.nodes) {
      const check = validateNodeCPT(node);
      map[node.id] = !check.isValid;
    }
    return map;
  }, [activeNetwork.nodes]);

  // Update Settings
  const updateSettings = useCallback((newSettings: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  }, []);

  // Set Active Network
  const setActiveNetwork = useCallback((network: BayesianNetwork) => {
    const updatedNodes = updateNodeRelationships(network.nodes, network.edges);
    setActiveNetworkState({
      ...network,
      nodes: updatedNodes,
      updatedAt: new Date().toISOString(),
    });
    setEvidenceState({});
  }, []);

  // Load Prebuilt Network
  const loadPrebuiltNetwork = useCallback((id: string) => {
    const found = PREBUILT_NETWORKS.find((p) => p.id === id);
    if (found) {
      setActiveNetwork(found.network);
    }
  }, [setActiveNetwork]);

  // Reset to default network
  const resetToDefaultNetwork = useCallback(() => {
    setActiveNetwork(PREBUILT_NETWORKS[0].network);
    setEvidenceState({});
  }, [setActiveNetwork]);

  // Add Node
  const addNode = useCallback(
    (name: string, states: string[] = ['Yes', 'No'], position?: { x: number; y: number }): string => {
      const id = `node_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      const newNode: BayesianNodeData = {
        id,
        name: name.trim() || `Variable_${activeNetwork.nodes.length + 1}`,
        label: name.trim() || `Variable ${activeNetwork.nodes.length + 1}`,
        states: states.length >= 2 ? states : ['Yes', 'No'],
        nodeType: 'root',
        parents: [],
        children: [],
        cpt: {},
      };

      // Set uniform distribution for root
      const uniformP = 1 / newNode.states.length;
      newNode.cpt[''] = {};
      for (const st of newNode.states) {
        newNode.cpt[''][st] = uniformP;
      }

      const updatedNodes = [...activeNetwork.nodes, newNode];
      const nodePositions = {
        ...(activeNetwork.nodePositions || {}),
        [id]: position || { x: 150 + Math.random() * 300, y: 150 + Math.random() * 200 },
      };

      setActiveNetworkState((prev) => ({
        ...prev,
        nodes: updatedNodes,
        nodePositions,
        updatedAt: new Date().toISOString(),
      }));

      return id;
    },
    [activeNetwork.nodes, activeNetwork.nodePositions]
  );

  // Update Node
  const updateNode = useCallback(
    (nodeId: string, updates: Partial<BayesianNodeData>) => {
      setActiveNetworkState((prev) => {
        const nextNodes = prev.nodes.map((node) => {
          if (node.id !== nodeId) return node;
          const merged: BayesianNodeData = { ...node, ...updates };

          // If states changed or parents changed, reconcile CPT
          if (updates.states || updates.parents) {
            merged.cpt = reconcileNodeCPT(merged, prev.nodes);
          }
          return merged;
        });

        const withRelationships = updateNodeRelationships(nextNodes, prev.edges);
        return {
          ...prev,
          nodes: withRelationships,
          updatedAt: new Date().toISOString(),
        };
      });
    },
    []
  );

  // Delete Node
  const deleteNode = useCallback(
    (nodeId: string) => {
      setActiveNetworkState((prev) => {
        const nextNodes = prev.nodes.filter((n) => n.id !== nodeId);
        const nextEdges = prev.edges.filter((e) => e.source !== nodeId && e.target !== nodeId);
        const nextPositions = { ...(prev.nodePositions || {}) };
        delete nextPositions[nodeId];

        // Reconcile CPTs for remaining children
        const reconciledNodes = updateNodeRelationships(nextNodes, nextEdges).map((node) => ({
          ...node,
          cpt: reconcileNodeCPT(node, nextNodes),
        }));

        return {
          ...prev,
          nodes: reconciledNodes,
          edges: nextEdges,
          nodePositions: nextPositions,
          updatedAt: new Date().toISOString(),
        };
      });

      // Clear evidence for deleted node
      setEvidenceState((prev) => {
        const next = { ...prev };
        delete next[nodeId];
        return next;
      });
    },
    []
  );

  // Add Edge with DAG Cycle Check
  const addEdge = useCallback(
    (sourceId: string, targetId: string): { success: boolean; error?: string } => {
      if (sourceId === targetId) {
        return { success: false, error: 'Cannot connect a node to itself (self-loops are prohibited).' };
      }

      // Check if edge already exists
      const exists = activeNetwork.edges.some((e) => e.source === sourceId && e.target === targetId);
      if (exists) {
        return { success: false, error: 'Edge already exists between these variables.' };
      }

      // Check for cycles
      const causesCycle = wouldCauseCycle(activeNetwork.nodes, activeNetwork.edges, sourceId, targetId);
      if (causesCycle) {
        const srcNode = activeNetwork.nodes.find((n) => n.id === sourceId);
        const tgtNode = activeNetwork.nodes.find((n) => n.id === targetId);
        return {
          success: false,
          error: `Cycle detected! Adding edge from "${srcNode?.name}" to "${tgtNode?.name}" would violate the Directed Acyclic Graph (DAG) property.`,
        };
      }

      const newEdge = {
        id: `e_${sourceId}_${targetId}_${Date.now()}`,
        source: sourceId,
        target: targetId,
      };

      setActiveNetworkState((prev) => {
        const nextEdges = [...prev.edges, newEdge];
        let nextNodes = updateNodeRelationships(prev.nodes, nextEdges);

        // Reconcile target node's CPT because it acquired a new parent
        nextNodes = nextNodes.map((n) => {
          if (n.id === targetId) {
            return {
              ...n,
              cpt: reconcileNodeCPT(n, nextNodes),
            };
          }
          return n;
        });

        return {
          ...prev,
          nodes: nextNodes,
          edges: nextEdges,
          updatedAt: new Date().toISOString(),
        };
      });

      return { success: true };
    },
    [activeNetwork.nodes, activeNetwork.edges]
  );

  // Delete Edge
  const deleteEdge = useCallback(
    (edgeId: string) => {
      const edge = activeNetwork.edges.find((e) => e.id === edgeId);
      if (!edge) return;

      setActiveNetworkState((prev) => {
        const nextEdges = prev.edges.filter((e) => e.id !== edgeId);
        let nextNodes = updateNodeRelationships(prev.nodes, nextEdges);

        // Target lost a parent; reconcile its CPT
        nextNodes = nextNodes.map((n) => {
          if (n.id === edge.target) {
            return {
              ...n,
              cpt: reconcileNodeCPT(n, nextNodes),
            };
          }
          return n;
        });

        return {
          ...prev,
          nodes: nextNodes,
          edges: nextEdges,
          updatedAt: new Date().toISOString(),
        };
      });
    },
    [activeNetwork.edges]
  );

  // Update CPT
  const updateCPT = useCallback(
    (nodeId: string, newCPT: Record<string, Record<VariableState, number>>) => {
      setActiveNetworkState((prev) => ({
        ...prev,
        nodes: prev.nodes.map((n) => (n.id === nodeId ? { ...n, cpt: newCPT } : n)),
        updatedAt: new Date().toISOString(),
      }));
    },
    []
  );

  // Set Evidence
  const setEvidence = useCallback((nodeId: string, state: VariableState | undefined) => {
    setEvidenceState((prev) => {
      const next = { ...prev };
      if (state === undefined || state === '') {
        delete next[nodeId];
      } else {
        next[nodeId] = state;
      }
      return next;
    });
  }, []);

  // Clear Evidence
  const clearEvidence = useCallback(() => {
    setEvidenceState({});
  }, []);

  // Apply Scenario Preset
  const applyScenarioPreset = useCallback((presetEvidence: Record<string, string>) => {
    setEvidenceState(presetEvidence);
  }, []);

  // Save Scenario
  const saveScenario = useCallback(
    (name: string, description: string) => {
      const newScenario: Scenario = {
        id: `scen_${Date.now()}`,
        name: name.trim() || `Scenario ${scenarios.length + 1}`,
        description,
        evidence: { ...evidence },
        beliefs: { ...beliefs },
      };
      setScenarios((prev) => [newScenario, ...prev]);
    },
    [evidence, beliefs, scenarios.length]
  );

  // Delete Scenario
  const deleteScenario = useCallback((scenarioId: string) => {
    setScenarios((prev) => prev.filter((s) => s.id !== scenarioId));
  }, []);

  // Log calculation
  const logCalculation = useCallback(
    (queryNodeName: string, distribution: Record<string, number>) => {
      const newLog: CalculationLog = {
        id: `log_${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        networkName: activeNetwork.name,
        queryNodeName,
        evidence: { ...evidence },
        distribution,
      };
      setCalculationHistory((prev) => [newLog, ...prev.slice(0, 25)]);
    },
    [activeNetwork.name, evidence]
  );

  // Import Network JSON
  const importNetworkJSON = useCallback(
    (jsonString: string): { success: boolean; error?: string } => {
      try {
        const raw = JSON.parse(jsonString);
        const parsed = BayesianNetworkSchema.safeParse(raw);
        if (!parsed.success) {
          const issueMsg = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join(', ');
          return { success: false, error: `Invalid network schema: ${issueMsg}` };
        }

        const network = parsed.data as BayesianNetwork;
        const dagCheck = validateDAG(network.nodes, network.edges);
        if (!dagCheck.isValid) {
          return { success: false, error: `Invalid graph structure: ${dagCheck.errors.join('; ')}` };
        }

        setActiveNetwork(network);
        return { success: true };
      } catch (e: any) {
        return { success: false, error: `Malformed JSON: ${e.message || 'Parse error'}` };
      }
    },
    [setActiveNetwork]
  );

  // Export Network JSON
  const exportNetworkJSON = useCallback((): string => {
    return JSON.stringify(activeNetwork, null, 2);
  }, [activeNetwork]);

  // Export Results CSV
  const exportResultsCSV = useCallback((): string => {
    const rows = ['Node ID,Variable Name,State,Observed Evidence,Prior Probability,Posterior Probability,Delta'];
    for (const node of activeNetwork.nodes) {
      const prior = priorBeliefs[node.id]?.states || {};
      const post = beliefs[node.id]?.states || {};
      const isEv = evidence[node.id] !== undefined;
      const evState = evidence[node.id] || 'None';

      for (const st of node.states) {
        const pPrior = (prior[st] ?? 0).toFixed(4);
        const pPost = (post[st] ?? 0).toFixed(4);
        const delta = ((post[st] ?? 0) - (prior[st] ?? 0)).toFixed(4);
        rows.push(`"${node.id}","${node.name}","${st}","${isEv ? evState : 'No'}","${pPrior}","${pPost}","${delta}"`);
      }
    }
    return rows.join('\n');
  }, [activeNetwork.nodes, priorBeliefs, beliefs, evidence]);

  return (
    <BayesianContext.Provider
      value={{
        activeNetwork,
        evidence,
        beliefs,
        priorBeliefs,
        evidenceLikelihood,
        dagValidation,
        calculationHistory,
        scenarios,
        settings,
        cptValidationErrors,
        setActiveNetwork,
        loadPrebuiltNetwork,
        resetToDefaultNetwork,
        addNode,
        updateNode,
        deleteNode,
        addEdge,
        deleteEdge,
        updateCPT,
        setEvidence,
        clearEvidence,
        applyScenarioPreset,
        saveScenario,
        deleteScenario,
        updateSettings,
        logCalculation,
        importNetworkJSON,
        exportNetworkJSON,
        exportResultsCSV,
      }}
    >
      {children}
    </BayesianContext.Provider>
  );
};

export const useBayesian = (): BayesianContextType => {
  const ctx = useContext(BayesianContext);
  if (!ctx) {
    throw new Error('useBayesian must be used within a BayesianProvider');
  }
  return ctx;
};
