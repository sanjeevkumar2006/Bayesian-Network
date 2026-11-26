import { z } from 'zod';

// Basic state definition for a discrete variable
export type VariableState = string;

// Node type based on graph connectivity
export type BayesianNodeType = 'root' | 'intermediate' | 'leaf';

// Node definition in the Bayesian Network
export interface BayesianNodeData {
  id: string;
  name: string;
  label: string;
  description?: string;
  states: VariableState[];
  nodeType: BayesianNodeType;
  parents: string[]; // Parent node IDs
  children: string[]; // Child node IDs
  // CPT table: map from parent state combo key to distribution over this node's states
  // Key format for root nodes: ""
  // Key format for nodes with parents: "P1=s1,P2=s2" (sorted by parent ID)
  cpt: Record<string, Record<VariableState, number>>;
}

export interface NetworkEdge {
  id: string;
  source: string; // Parent ID
  target: string; // Child ID
}

export interface BayesianNetwork {
  id: string;
  name: string;
  description: string;
  category?: string;
  nodes: BayesianNodeData[];
  edges: NetworkEdge[];
  nodePositions?: Record<string, { x: number; y: number }>;
  createdAt?: string;
  updatedAt?: string;
}

// Evidence mapping: node ID -> observed state
export type EvidenceMap = Record<string, VariableState>;

// Inference result per node: node ID -> state probabilities
export interface NodeProbabilityDistribution {
  nodeId: string;
  nodeName: string;
  states: Record<VariableState, number>; // state -> probability (0 to 1)
  isEvidence: boolean;
  observedState?: VariableState;
}

export type NetworkBeliefs = Record<string, NodeProbabilityDistribution>;

// Step-by-step derivation details
export interface CalculationStep {
  stepNumber: number;
  title: string;
  formula: string;
  explanation: string;
  intermediateValues?: Record<string, number | string>;
}

export interface InferenceExplanation {
  queryNodeId: string;
  queryNodeName: string;
  queryState?: string;
  evidence: EvidenceMap;
  involvedNodes: string[];
  cptsUsed: string[];
  steps: CalculationStep[];
  finalPosterior: Record<VariableState, number>;
  priorComparison?: Record<VariableState, { prior: number; posterior: number; delta: number }>;
  naturalLanguageSummary: string;
}

// Scenario comparison
export interface Scenario {
  id: string;
  name: string;
  description: string;
  evidence: EvidenceMap;
  beliefs: NetworkBeliefs;
}

// D-Separation query & result
export interface DSeparationResult {
  nodeA: string;
  nodeB: string;
  conditioningSet: string[];
  isIndependent: boolean;
  explanation: string;
  activePaths: string[];
  blockedPaths: string[];
}

// Quiz types
export type QuizDifficulty = 'beginner' | 'intermediate' | 'advanced';

export interface QuizQuestion {
  id: string;
  difficulty: QuizDifficulty;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  formula?: string;
  networkContext?: string;
}

// Zod schema for Network Validation & Import
export const BayesianNodeDataSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  label: z.string(),
  description: z.string().optional(),
  states: z.array(z.string()).min(2),
  nodeType: z.enum(['root', 'intermediate', 'leaf']),
  parents: z.array(z.string()),
  children: z.array(z.string()),
  cpt: z.record(z.string(), z.record(z.string(), z.number())),
});

export const NetworkEdgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
});

export const BayesianNetworkSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  description: z.string(),
  category: z.string().optional(),
  nodes: z.array(BayesianNodeDataSchema),
  edges: z.array(NetworkEdgeSchema),
  nodePositions: z.record(z.string(), z.object({ x: z.number(), y: z.number() })).optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});
