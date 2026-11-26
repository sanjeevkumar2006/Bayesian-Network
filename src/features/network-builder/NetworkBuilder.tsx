import React, { useState, useCallback, useMemo } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge as rfAddEdge,
  Connection,
  Edge,
  Node,
  MarkerType,
  BackgroundVariant,
  Panel,
} from '@xyflow/react';
import dagre from 'dagre';
import {
  Plus,
  Sparkles,
  RotateCcw,
  Maximize2,
  AlertCircle,
  Eye,
  Sliders,
  CheckCircle2,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { useBayesian } from '../../context/BayesianContext';
import { BayesianNode } from './BayesianNode';
import { NodeEditModal } from './NodeEditModal';
import { BayesianNodeData, VariableState } from '../../types/bayesian';

const nodeTypes = {
  bayesianNode: BayesianNode,
};

interface NetworkBuilderProps {
  onOpenCPT: (nodeId?: string) => void;
}

export const NetworkBuilder: React.FC<NetworkBuilderProps> = ({ onOpenCPT }) => {
  const {
    activeNetwork,
    beliefs,
    evidence,
    cptValidationErrors,
    addNode,
    updateNode,
    deleteNode,
    addEdge,
    deleteEdge,
    setEvidence,
    clearEvidence,
    dagValidation,
    settings,
  } = useBayesian();

  const [editingNode, setEditingNode] = useState<BayesianNodeData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newVarName, setNewVarName] = useState('');
  const [varPreset, setVarPreset] = useState<'yes-no' | 'high-med-low' | 'true-false'>('yes-no');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Convert Bayesian nodes into React Flow nodes
  const flowNodes: Node[] = useMemo(() => {
    return activeNetwork.nodes.map((node, index) => {
      const position = activeNetwork.nodePositions?.[node.id] || {
        x: 100 + (index % 3) * 260,
        y: 80 + Math.floor(index / 3) * 220,
      };

      const isEv = evidence[node.id] !== undefined;
      const obsState = evidence[node.id];
      const dist = beliefs[node.id]?.states || {};

      return {
        id: node.id,
        type: 'bayesianNode',
        position,
        data: {
          node,
          distribution: dist,
          isEvidence: isEv,
          observedState: obsState,
          hasCptError: cptValidationErrors[node.id],
          onEditNode: (n: BayesianNodeData) => {
            setEditingNode(n);
            setIsModalOpen(true);
          },
          onOpenCPT: (nodeId: string) => {
            onOpenCPT(nodeId);
          },
          onDeleteNode: (nodeId: string) => {
            deleteNode(nodeId);
            showSuccess(`Variable "${node.name}" deleted.`);
          },
          onToggleEvidence: (nodeId: string, state: VariableState) => {
            if (evidence[nodeId] === state) {
              setEvidence(nodeId, undefined);
              showSuccess(`Removed evidence for "${node.name}".`);
            } else {
              setEvidence(nodeId, state);
              showSuccess(`Observed "${node.name}" = "${state}".`);
            }
          },
        },
      };
    });
  }, [
    activeNetwork.nodes,
    activeNetwork.nodePositions,
    beliefs,
    evidence,
    cptValidationErrors,
    deleteNode,
    setEvidence,
    onOpenCPT,
  ]);

  // Convert Bayesian edges into React Flow edges with smooth directed arrows
  const flowEdges: Edge[] = useMemo(() => {
    return activeNetwork.edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      animated: true,
      style: { strokeWidth: 2.5, stroke: '#6366f1' },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        width: 18,
        height: 18,
        color: '#6366f1',
      },
    }));
  }, [activeNetwork.edges]);

  const [nodes, setNodes, onNodesChange] = useNodesState(flowNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(flowEdges);

  // Sync internal state when active network updates
  React.useEffect(() => {
    setNodes(flowNodes);
  }, [flowNodes, setNodes]);

  React.useEffect(() => {
    setEdges(flowEdges);
  }, [flowEdges, setEdges]);

  const showSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const showError = (msg: string) => {
    setErrorMessage(msg);
    setTimeout(() => setErrorMessage(null), 5000);
  };

  // On Connect Handler with cycle validation
  const onConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) return;

      const res = addEdge(connection.source, connection.target);
      if (!res.success) {
        showError(res.error || 'Failed to connect variables.');
      } else {
        showSuccess('Directed dependency edge added successfully.');
      }
    },
    [addEdge]
  );

  // On Edge Click Handler (allows edge deletion)
  const onEdgeClick = useCallback(
    (_: React.MouseEvent, edge: Edge) => {
      if (window.confirm('Delete this directed relationship edge?')) {
        deleteEdge(edge.id);
        showSuccess('Dependency edge removed.');
      }
    },
    [deleteEdge]
  );

  // Add new node
  const handleAddVariable = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newVarName.trim();
    if (!name) {
      showError('Please enter a variable name.');
      return;
    }

    let states: string[] = ['Yes', 'No'];
    if (varPreset === 'high-med-low') states = ['High', 'Medium', 'Low'];
    if (varPreset === 'true-false') states = ['True', 'False'];

    const newId = addNode(name, states);
    setNewVarName('');
    showSuccess(`Variable "${name}" added to network.`);
  };

  // Automated Dagre Hierarchical Layout
  const handleAutoLayout = useCallback(() => {
    const dagreGraph = new dagre.graphlib.Graph();
    dagreGraph.setDefaultEdgeLabel(() => ({}));
    dagreGraph.setGraph({ rankdir: 'TB', ranksep: 80, nodesep: 60 });

    const nodeWidth = 240;
    const nodeHeight = 180;

    activeNetwork.nodes.forEach((node) => {
      dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
    });

    activeNetwork.edges.forEach((edge) => {
      dagreGraph.setEdge(edge.source, edge.target);
    });

    dagre.layout(dagreGraph);

    setNodes((prevNodes) =>
      prevNodes.map((node) => {
        const nodeWithPosition = dagreGraph.node(node.id);
        if (nodeWithPosition) {
          return {
            ...node,
            position: {
              x: nodeWithPosition.x - nodeWidth / 2,
              y: nodeWithPosition.y - nodeHeight / 2,
            },
          };
        }
        return node;
      })
    );

    showSuccess('Layout organized hierarchically via Dagre.');
  }, [activeNetwork.nodes, activeNetwork.edges, setNodes]);

  return (
    <div className="relative w-full h-[calc(100vh-4rem)] flex flex-col bg-slate-50 dark:bg-slate-950 overflow-hidden">
      {/* Top Action Bar */}
      <div className="p-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 shadow-xs z-10">
        {/* Add Variable Form */}
        <form onSubmit={handleAddVariable} className="flex items-center gap-2 flex-wrap">
          <input
            type="text"
            value={newVarName}
            onChange={(e) => setNewVarName(e.target.value)}
            placeholder="New Variable Name (e.g. Alarm)"
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 w-44 sm:w-56"
          />

          <select
            value={varPreset}
            onChange={(e: any) => setVarPreset(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="yes-no">States: [Yes, No]</option>
            <option value="true-false">States: [True, False]</option>
            <option value="high-med-low">States: [High, Med, Low]</option>
          </select>

          <button
            type="submit"
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-semibold shadow-sm shadow-indigo-500/20 flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Variable</span>
          </button>
        </form>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleAutoLayout}
            className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 text-xs font-semibold border border-indigo-200 dark:border-indigo-900/50 flex items-center gap-1.5 transition-colors"
            title="Auto-arrange DAG hierarchical layout"
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Auto Layout</span>
          </button>

          <button
            onClick={() => onOpenCPT()}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-colors flex items-center gap-1.5"
            title="Open CPT Editor"
          >
            <Sliders className="w-3.5 h-3.5 text-blue-600" />
            <span className="hidden sm:inline">CPT Tables</span>
          </button>

          {Object.keys(evidence).length > 0 && (
            <button
              onClick={clearEvidence}
              className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 text-amber-700 dark:text-amber-400 text-xs font-semibold border border-amber-200 dark:border-amber-900/50 flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Evidence</span>
            </button>
          )}
        </div>
      </div>

      {/* Notifications / Alerts */}
      {errorMessage && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 max-w-lg px-4 py-2.5 rounded-2xl bg-rose-600 text-white shadow-xl flex items-center gap-2 text-xs font-medium animate-in fade-in slide-in-from-top-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-2xl bg-emerald-600 text-white shadow-xl flex items-center gap-2 text-xs font-medium animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Main Canvas */}
      <div className="flex-1 w-full h-full">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onEdgeClick={onEdgeClick}
          nodeTypes={nodeTypes}
          fitView
          attributionPosition="bottom-left"
          minZoom={0.2}
          maxZoom={2.5}
        >
          {settings.showGrid && (
            <Background
              variant={BackgroundVariant.Dots}
              gap={20}
              size={1}
              color={settings.theme === 'dark' ? '#334155' : '#cbd5e1'}
            />
          )}
          <Controls className="!bg-white dark:!bg-slate-900 !border-slate-200 dark:!border-slate-800 !rounded-xl !shadow-md" />
          <MiniMap
            nodeStrokeColor="#6366f1"
            nodeColor="#c7d2fe"
            maskColor={settings.theme === 'dark' ? 'rgba(15, 23, 42, 0.7)' : 'rgba(241, 245, 249, 0.7)'}
            className="!rounded-2xl !border-slate-200 dark:!border-slate-800 !shadow-md !bottom-4 !right-4"
          />

          {/* Quick Helper Panel */}
          <Panel position="bottom-left" className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-3 rounded-2xl border border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 shadow-sm max-w-xs space-y-1">
            <p className="font-semibold text-slate-700 dark:text-slate-300">
              Visual Canvas Tips:
            </p>
            <ul className="list-disc list-inside space-y-0.5">
              <li>Drag from bottom handle to top handle to add directed edge.</li>
              <li>Click any state to observe/unobserve evidence.</li>
              <li>Click edge to remove relationship.</li>
              <li>Cycle prevention prevents illegal circular connections.</li>
            </ul>
          </Panel>
        </ReactFlow>
      </div>

      {/* Node Edit Modal */}
      <NodeEditModal
        node={editingNode}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingNode(null);
        }}
        onSave={(nodeId, updates) => {
          updateNode(nodeId, updates);
          showSuccess('Variable updated.');
        }}
      />
    </div>
  );
};
