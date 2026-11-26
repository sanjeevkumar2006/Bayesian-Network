import {
  BayesianNetwork,
  BayesianNodeData,
  EvidenceMap,
  InferenceExplanation,
  CalculationStep,
  VariableState,
} from '../../types/bayesian';
import { queryVariableElimination, computeExactBeliefs } from './exactInference';

/**
 * Generates an educational, step-by-step walkthrough of how Bayesian inference
 * computes P(Query | Evidence).
 */
export function explainInferenceStepByStep(
  network: BayesianNetwork,
  queryNodeId: string,
  evidence: EvidenceMap = {}
): InferenceExplanation {
  const nodesMap = new Map<string, BayesianNodeData>(network.nodes.map((n) => [n.id, n]));
  const queryNode = nodesMap.get(queryNodeId);

  if (!queryNode) {
    throw new Error(`Node ${queryNodeId} not found in network.`);
  }

  // 1. Prior distribution (with empty evidence)
  const priorBeliefs = computeExactBeliefs(network, {});
  const priorDist = priorBeliefs.beliefs[queryNodeId]?.states || {};

  // 2. Posterior distribution (with current evidence)
  const posteriorRes = queryVariableElimination(network, queryNodeId, evidence);
  const posteriorDist = posteriorRes.distribution;

  // 3. Involved nodes and CPTs
  const evidenceNodes = Object.keys(evidence);
  const involvedNodes = Array.from(new Set([queryNodeId, ...evidenceNodes]));
  const cptsUsed = involvedNodes
    .map((id) => nodesMap.get(id)?.name || id)
    .filter(Boolean);

  const steps: CalculationStep[] = [];

  // Step 1: Definition of the Inference Query
  const evidenceStrings = Object.entries(evidence).map(([id, state]) => {
    const nodeName = nodesMap.get(id)?.name || id;
    return `${nodeName} = ${state}`;
  });

  const queryHeader = evidenceStrings.length > 0
    ? `P(${queryNode.name} | ${evidenceStrings.join(', ')})`
    : `P(${queryNode.name}) [Prior Distribution]`;

  steps.push({
    stepNumber: 1,
    title: 'Identify Variables and Define the Query',
    formula: queryHeader,
    explanation:
      evidenceStrings.length > 0
        ? `We want to determine the posterior probability distribution of "${queryNode.name}" given the observed evidence: ${evidenceStrings.join(', ')}.`
        : `No evidence is observed. We compute the prior marginal probability distribution for "${queryNode.name}".`,
    intermediateValues: {
      'Query Variable': queryNode.name,
      'Possible States': queryNode.states.join(', '),
      'Observed Evidence': evidenceStrings.length > 0 ? evidenceStrings.join(', ') : 'None (Prior)',
    },
  });

  // Step 2: Joint Probability Factorization
  const chainRuleFormula = `P(X_1, \\dots, X_n) = \\prod_{i=1}^n P(X_i \\mid \\text{Parents}(X_i))`;
  steps.push({
    stepNumber: 2,
    title: 'Apply the Bayesian Network Chain Rule Factorization',
    formula: chainRuleFormula,
    explanation:
      `The joint probability distribution of all variables in this DAG factorizes as the product of each variable conditional on its immediate parents.`,
    intermediateValues: {
      'DAG Factorization': network.nodes
        .map((n) => {
          if (n.parents.length === 0) return `P(${n.name})`;
          const parentNames = n.parents.map((p) => nodesMap.get(p)?.name || p).join(', ');
          return `P(${n.name} | ${parentNames})`;
        })
        .join(' · '),
    },
  });

  // Step 3: Conditional Probability by Summation (Marginalization)
  const hiddenNodes = network.nodes
    .filter((n) => n.id !== queryNodeId && evidence[n.id] === undefined)
    .map((n) => n.name);

  steps.push({
    stepNumber: 3,
    title: 'Incorporate Evidence and Sum Over Hidden Variables',
    formula: `P(Q \\mid E=e) = \\alpha \\sum_{H} P(Q, H, E=e)`,
    explanation:
      hiddenNodes.length > 0
        ? `We fix the evidence variables to their observed values and eliminate/sum over hidden (unobserved) variables: [${hiddenNodes.join(', ')}].`
        : `All other variables are either the query or observed evidence.`,
    intermediateValues: {
      'Hidden Variables': hiddenNodes.length > 0 ? hiddenNodes.join(', ') : 'None',
      'Normalization Constant (α)': posteriorRes.normalizer > 0 ? (1 / posteriorRes.normalizer).toFixed(4) : '1.0',
    },
  });

  // Step 4: Numerical Results per State
  const stateWalkthrough: Record<string, string> = {};
  for (const st of queryNode.states) {
    const priorP = priorDist[st] ?? 0;
    const postP = posteriorDist[st] ?? 0;
    const delta = postP - priorP;
    const sign = delta >= 0 ? '+' : '';
    stateWalkthrough[st] = `Prior: ${(priorP * 100).toFixed(2)}%  →  Posterior: ${(postP * 100).toFixed(2)}% (${sign}${(delta * 100).toFixed(2)}%)`;
  }

  steps.push({
    stepNumber: 4,
    title: 'Normalize and Evaluate the Final Posterior Distribution',
    formula: `\\sum_{s \\in \\text{States}} P(${queryNode.name} = s \\mid E) = 1.0`,
    explanation:
      `By summing the joint terms across all hidden states and dividing by the likelihood of the evidence, we obtain the normalized posterior probabilities for each state of "${queryNode.name}".`,
    intermediateValues: stateWalkthrough,
  });

  // Prior vs Posterior Comparison
  const priorComparison: Record<VariableState, { prior: number; posterior: number; delta: number }> = {};
  for (const st of queryNode.states) {
    const p = priorDist[st] ?? 0;
    const post = posteriorDist[st] ?? 0;
    priorComparison[st] = {
      prior: p,
      posterior: post,
      delta: post - p,
    };
  }

  // Plain-English natural language summary
  let summary = '';
  if (evidenceStrings.length === 0) {
    const topState = Object.entries(posteriorDist).sort((a, b) => b[1] - a[1])[0];
    summary = `Without any evidence observed, "${queryNode.name}" has prior probability highest for state "${topState?.[0]}" at ${((topState?.[1] || 0) * 100).toFixed(1)}%.`;
  } else {
    // Find most shifted state
    let maxShiftState = queryNode.states[0];
    let maxShift = -Infinity;
    for (const st of queryNode.states) {
      const shift = Math.abs((posteriorDist[st] || 0) - (priorDist[st] || 0));
      if (shift > maxShift) {
        maxShift = shift;
        maxShiftState = st;
      }
    }
    const priorVal = ((priorDist[maxShiftState] || 0) * 100).toFixed(1);
    const postVal = ((posteriorDist[maxShiftState] || 0) * 100).toFixed(1);
    const diff = (posteriorDist[maxShiftState] || 0) - (priorDist[maxShiftState] || 0);
    const direction = diff >= 0 ? 'increased' : 'decreased';

    summary = `Observing ${evidenceStrings.join(' and ')} ${direction} the belief in "${queryNode.name} = ${maxShiftState}" from ${priorVal}% (prior) to ${postVal}% (posterior), a change of ${Math.abs(diff * 100).toFixed(1)} percentage points.`;
  }

  return {
    queryNodeId,
    queryNodeName: queryNode.name,
    evidence,
    involvedNodes,
    cptsUsed,
    steps,
    finalPosterior: posteriorDist,
    priorComparison,
    naturalLanguageSummary: summary,
  };
}
