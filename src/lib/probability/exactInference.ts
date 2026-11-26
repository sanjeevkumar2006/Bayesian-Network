import {
  BayesianNetwork,
  BayesianNodeData,
  EvidenceMap,
  NetworkBeliefs,
  NodeProbabilityDistribution,
  VariableState,
  InferenceExplanation,
  CalculationStep,
} from '../../types/bayesian';
import { Factor } from './factors';
import { validateDAG } from './dagValidation';

export interface ExactInferenceResult {
  beliefs: NetworkBeliefs;
  evidenceLikelihood: number;
  isConsistent: boolean;
  explanationTrace?: Record<string, string[]>;
}

/**
 * Computes exact marginal distributions for ALL variables in the network given an evidence set.
 * Uses Variable Elimination for general discrete networks.
 */
export function computeExactBeliefs(
  network: BayesianNetwork,
  evidence: EvidenceMap = {}
): ExactInferenceResult {
  const beliefs: NetworkBeliefs = {};
  const nodesMap = new Map<string, BayesianNodeData>(network.nodes.map((n) => [n.id, n]));

  // If graph is empty or has cycle, return fallback
  const dagCheck = validateDAG(network.nodes, network.edges);
  if (!dagCheck.isValid || network.nodes.length === 0) {
    for (const node of network.nodes) {
      const uniform: Record<VariableState, number> = {};
      const p = node.states.length > 0 ? 1 / node.states.length : 0;
      for (const st of node.states) uniform[st] = p;
      beliefs[node.id] = {
        nodeId: node.id,
        nodeName: node.name,
        states: uniform,
        isEvidence: evidence[node.id] !== undefined,
        observedState: evidence[node.id],
      };
    }
    return { beliefs, evidenceLikelihood: 1.0, isConsistent: true };
  }

  let evidenceLikelihood = 1.0;

  for (const node of network.nodes) {
    const isObserved = evidence[node.id] !== undefined;
    const observedState = evidence[node.id];

    if (isObserved && node.states.includes(observedState)) {
      // Deterministic 100% distribution for observed evidence
      const statesDist: Record<VariableState, number> = {};
      for (const st of node.states) {
        statesDist[st] = st === observedState ? 1.0 : 0.0;
      }
      beliefs[node.id] = {
        nodeId: node.id,
        nodeName: node.name,
        states: statesDist,
        isEvidence: true,
        observedState,
      };
    } else {
      // Query this variable using variable elimination
      const { distribution, normalizer } = queryVariableElimination(network, node.id, evidence);
      evidenceLikelihood = normalizer > 0 ? normalizer : evidenceLikelihood;

      beliefs[node.id] = {
        nodeId: node.id,
        nodeName: node.name,
        states: distribution,
        isEvidence: false,
      };
    }
  }

  return {
    beliefs,
    evidenceLikelihood,
    isConsistent: evidenceLikelihood > 0,
  };
}

/**
 * Runs variable elimination to compute P(queryNodeId | evidence).
 */
export function queryVariableElimination(
  network: BayesianNetwork,
  queryNodeId: string,
  evidence: EvidenceMap
): { distribution: Record<VariableState, number>; normalizer: number } {
  const nodesMap = new Map<string, BayesianNodeData>(network.nodes.map((n) => [n.id, n]));
  const queryNode = nodesMap.get(queryNodeId);

  if (!queryNode) {
    return { distribution: {}, normalizer: 0 };
  }

  // Step 1: Create initial factors from all nodes' CPTs
  let factors: Factor[] = network.nodes.map((node) => Factor.fromNodeCPT(node, nodesMap));

  // Step 2: Reduce factors according to evidence
  const evidenceEntries = Object.entries(evidence).filter(([_, state]) => state !== undefined && state !== '');
  for (const [eVar, eState] of evidenceEntries) {
    if (eVar === queryNodeId) continue; // If query itself is evidence, handle outside
    factors = factors.map((f) => f.reduce(eVar, eState));
  }

  // Filter out empty scalar factors
  factors = factors.filter((f) => f.variables.length > 0 || (f.values.get('') ?? 0) > 0);

  // Step 3: Identify hidden variables to eliminate
  const evidenceVars = new Set(evidenceEntries.map(([k]) => k));
  const hiddenVars = network.nodes
    .map((n) => n.id)
    .filter((id) => id !== queryNodeId && !evidenceVars.has(id));

  // Order hidden variables with min-neighbors heuristic
  const eliminationOrder = orderVariablesByMinNeighbors(hiddenVars, factors);

  // Step 4: Eliminate hidden variables one by one
  for (const z of eliminationOrder) {
    const factorsWithZ = factors.filter((f) => f.variables.includes(z));
    const factorsWithoutZ = factors.filter((f) => !f.variables.includes(z));

    if (factorsWithZ.length === 0) continue;

    // Multiply all factors containing z
    let productFactor = factorsWithZ[0];
    for (let i = 1; i < factorsWithZ.length; i++) {
      productFactor = productFactor.multiply(factorsWithZ[i]);
    }

    // Sum out z
    const summedFactor = productFactor.sumOut(z);

    factors = [...factorsWithoutZ, summedFactor];
  }

  // Step 5: Multiply all remaining factors
  if (factors.length === 0) {
    const uniform: Record<VariableState, number> = {};
    const p = queryNode.states.length > 0 ? 1 / queryNode.states.length : 0;
    for (const st of queryNode.states) uniform[st] = p;
    return { distribution: uniform, normalizer: 1.0 };
  }

  let finalFactor = factors[0];
  for (let i = 1; i < factors.length; i++) {
    finalFactor = finalFactor.multiply(factors[i]);
  }

  // Step 6: Normalize to obtain posterior distribution
  const { normalizedFactor, normalizer } = finalFactor.normalize();
  const distribution = normalizedFactor.toDistribution(queryNodeId);

  // Fallback for uniform if all probabilities are zero
  let sum = 0;
  for (const st of queryNode.states) sum += distribution[st] || 0;
  if (sum === 0 && queryNode.states.length > 0) {
    const p = 1 / queryNode.states.length;
    for (const st of queryNode.states) distribution[st] = p;
  }

  return { distribution, normalizer };
}

/**
 * Calculates the exact joint probability P(X1=x1, X2=x2, ..., Xn=xn)
 * Using the Bayesian Network chain rule factorization:
 * P(X1..Xn) = Product_{i=1}^n P(Xi | Parents(Xi))
 */
export function computeJointProbability(
  network: BayesianNetwork,
  assignment: Record<string, VariableState>
): number {
  const nodesMap = new Map<string, BayesianNodeData>(network.nodes.map((n) => [n.id, n]));
  let jointProb = 1.0;

  for (const node of network.nodes) {
    const nodeState = assignment[node.id];
    if (!nodeState) return 0; // Incomplete assignment

    if (node.parents.length === 0) {
      // Root node
      const dist = node.cpt[''] || {};
      const prob = dist[nodeState] ?? 0;
      jointProb *= prob;
    } else {
      // Find parent assignment
      const parentAssignments: Record<string, VariableState> = {};
      for (const pId of node.parents) {
        parentAssignments[pId] = assignment[pId];
      }
      const sortedParentIds = [...node.parents].sort();
      const parentKey = sortedParentIds.map((pId) => `${pId}=${parentAssignments[pId]}`).join(',');

      const dist = node.cpt[parentKey] || {};
      const prob = dist[nodeState] ?? 0;
      jointProb *= prob;
    }
  }

  return jointProb;
}

/**
 * Heuristic variable ordering for elimination: chooses variable appearing in fewest factors / smallest product.
 */
function orderVariablesByMinNeighbors(variables: string[], factors: Factor[]): string[] {
  const remaining = [...variables];
  const order: string[] = [];

  while (remaining.length > 0) {
    let bestVar = remaining[0];
    let minCost = Infinity;

    for (const v of remaining) {
      const involving = factors.filter((f) => f.variables.includes(v));
      const unionVars = new Set<string>();
      for (const f of involving) {
        for (const varName of f.variables) unionVars.add(varName);
      }
      const cost = unionVars.size;
      if (cost < minCost) {
        minCost = cost;
        bestVar = v;
      }
    }

    order.push(bestVar);
    const idx = remaining.indexOf(bestVar);
    remaining.splice(idx, 1);
  }

  return order;
}
