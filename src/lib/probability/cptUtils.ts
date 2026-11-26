import { BayesianNodeData, VariableState } from '../../types/bayesian';

export interface ParentStateCombo {
  key: string; // e.g. "Rain=Yes,Sprinkler=No"
  assignments: Record<string, VariableState>; // { [parentId]: state }
}

/**
 * Builds the canonical key string for a set of parent variable assignments.
 * E.g., { "rain": "Yes", "sprinkler": "No" } => "rain=Yes,sprinkler=No"
 */
export function buildParentComboKey(assignments: Record<string, VariableState>): string {
  const sortedParentIds = Object.keys(assignments).sort();
  if (sortedParentIds.length === 0) return '';
  return sortedParentIds.map((pId) => `${pId}=${assignments[pId]}`).join(',');
}

/**
 * Parses a canonical parent combo key into an assignment object.
 */
export function parseParentComboKey(key: string): Record<string, VariableState> {
  if (!key || key.trim() === '') return {};
  const assignments: Record<string, VariableState> = {};
  const parts = key.split(',');
  for (const part of parts) {
    const [pId, val] = part.split('=');
    if (pId && val) {
      assignments[pId.trim()] = val.trim();
    }
  }
  return assignments;
}

/**
 * Generates the Cartesian product of all possible state combinations for given parent nodes.
 */
export function generateParentCombinations(
  parentIds: string[],
  nodesMap: Map<string, BayesianNodeData>
): ParentStateCombo[] {
  const sortedParentIds = [...parentIds].sort();
  if (sortedParentIds.length === 0) {
    return [{ key: '', assignments: {} }];
  }

  const parentStateLists: { parentId: string; states: VariableState[] }[] = [];
  for (const pId of sortedParentIds) {
    const pNode = nodesMap.get(pId);
    if (pNode && pNode.states.length > 0) {
      parentStateLists.push({ parentId: pId, states: pNode.states });
    }
  }

  let combinations: Record<string, VariableState>[] = [{}];

  for (const { parentId, states } of parentStateLists) {
    const nextCombinations: Record<string, VariableState>[] = [];
    for (const combo of combinations) {
      for (const st of states) {
        nextCombinations.push({
          ...combo,
          [parentId]: st,
        });
      }
    }
    combinations = nextCombinations;
  }

  return combinations.map((assignments) => ({
    key: buildParentComboKey(assignments),
    assignments,
  }));
}

/**
 * Ensures that a node's CPT is fully populated for all parent combinations and states.
 * Preserves existing values where possible, and sets uniform distribution for new entries.
 */
export function reconcileNodeCPT(
  node: BayesianNodeData,
  allNodes: BayesianNodeData[]
): Record<string, Record<VariableState, number>> {
  const nodesMap = new Map<string, BayesianNodeData>(allNodes.map((n) => [n.id, n]));
  const combos = generateParentCombinations(node.parents, nodesMap);
  const updatedCPT: Record<string, Record<VariableState, number>> = {};

  const numStates = node.states.length;
  const uniformProb = numStates > 0 ? 1 / numStates : 0;

  for (const combo of combos) {
    const existingRow = node.cpt ? node.cpt[combo.key] : undefined;
    updatedCPT[combo.key] = {};

    let rowSum = 0;
    let missingOrZero = false;

    for (const st of node.states) {
      if (existingRow && typeof existingRow[st] === 'number') {
        updatedCPT[combo.key][st] = existingRow[st];
        rowSum += existingRow[st];
      } else {
        missingOrZero = true;
      }
    }

    // If completely missing or empty, assign uniform
    if (missingOrZero || Math.abs(rowSum - 1.0) > 0.05) {
      // Re-initialize row uniformly if missing
      for (const st of node.states) {
        if (!existingRow || typeof existingRow[st] !== 'number') {
          updatedCPT[combo.key][st] = uniformProb;
        }
      }
    }
  }

  return updatedCPT;
}

/**
 * Validates whether all probability distributions in a node's CPT sum to 1.0 (within epsilon tolerance).
 */
export function validateNodeCPT(
  node: BayesianNodeData,
  tolerance: number = 0.001
): { isValid: boolean; rowErrors: Record<string, { sum: number; message: string }> } {
  const rowErrors: Record<string, { sum: number; message: string }> = {};
  let isValid = true;

  if (!node.cpt) {
    return { isValid: false, rowErrors: { all: { sum: 0, message: 'CPT is empty' } } };
  }

  for (const [key, distribution] of Object.entries(node.cpt)) {
    let sum = 0;
    for (const st of node.states) {
      const val = distribution[st] ?? 0;
      sum += val;
      if (val < 0 || val > 1) {
        isValid = false;
        rowErrors[key] = {
          sum,
          message: `Probability ${val} is out of bounds [0, 1] for state "${st}"`,
        };
        break;
      }
    }

    if (!rowErrors[key] && Math.abs(sum - 1.0) > tolerance) {
      isValid = false;
      rowErrors[key] = {
        sum,
        message: `Probabilities sum to ${sum.toFixed(4)}, but must sum to 1.0`,
      };
    }
  }

  return { isValid, rowErrors };
}

/**
 * Normalizes a probability row so that its entries sum strictly to 1.0.
 */
export function normalizeRow(distribution: Record<VariableState, number>): Record<VariableState, number> {
  const states = Object.keys(distribution);
  const sum = states.reduce((acc, st) => acc + (distribution[st] || 0), 0);
  const normalized: Record<VariableState, number> = {};

  if (sum === 0) {
    const uniform = 1 / states.length;
    for (const st of states) {
      normalized[st] = uniform;
    }
    return normalized;
  }

  for (const st of states) {
    normalized[st] = (distribution[st] || 0) / sum;
  }
  return normalized;
}
