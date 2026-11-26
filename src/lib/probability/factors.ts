import { BayesianNodeData, VariableState } from '../../types/bayesian';
import { buildParentComboKey } from './cptUtils';

export interface VariableDomain {
  name: string;
  states: VariableState[];
}

/**
 * A Factor represents a multi-dimensional table over a set of discrete variables.
 */
export class Factor {
  variables: string[]; // List of variable IDs in this factor (e.g. ['Rain', 'Sprinkler', 'WetGrass'])
  domains: Record<string, VariableState[]>; // States for each variable in scope
  values: Map<string, number>; // Serialized assignment key -> probability value

  constructor(
    variables: string[],
    domains: Record<string, VariableState[]>,
    values?: Map<string, number>
  ) {
    this.variables = [...variables];
    this.domains = { ...domains };
    this.values = values ? new Map(values) : new Map();
  }

  /**
   * Helper to serialize an assignment of variables to a canonical key.
   */
  static assignmentKey(vars: string[], assignment: Record<string, VariableState>): string {
    const sorted = [...vars].sort();
    return sorted.map((v) => `${v}=${assignment[v]}`).join('|');
  }

  /**
   * Parse an assignment key back into a dictionary.
   */
  static parseAssignmentKey(key: string): Record<string, VariableState> {
    if (!key) return {};
    const res: Record<string, VariableState> = {};
    for (const part of key.split('|')) {
      const [k, v] = part.split('=');
      if (k && v) res[k] = v;
    }
    return res;
  }

  /**
   * Creates a Factor from a Bayesian node's CPT.
   */
  static fromNodeCPT(node: BayesianNodeData, allNodesMap: Map<string, BayesianNodeData>): Factor {
    const factorVars = [node.id, ...node.parents];
    const domains: Record<string, VariableState[]> = {};

    domains[node.id] = [...node.states];
    for (const pId of node.parents) {
      const pNode = allNodesMap.get(pId);
      if (pNode) {
        domains[pId] = [...pNode.states];
      } else {
        domains[pId] = [];
      }
    }

    const factor = new Factor(factorVars, domains);

    // Populate values from node.cpt
    if (node.parents.length === 0) {
      // Root node
      const dist = node.cpt[''] || {};
      for (const st of node.states) {
        const key = Factor.assignmentKey([node.id], { [node.id]: st });
        factor.values.set(key, dist[st] ?? 0);
      }
    } else {
      // Node with parents
      for (const [parentKey, dist] of Object.entries(node.cpt)) {
        // parentKey is in format "P1=s1,P2=s2"
        const parentAssignments: Record<string, VariableState> = {};
        if (parentKey.trim() !== '') {
          for (const item of parentKey.split(',')) {
            const [pId, pState] = item.split('=');
            if (pId && pState) {
              parentAssignments[pId] = pState;
            }
          }
        }

        for (const st of node.states) {
          const fullAssignment: Record<string, VariableState> = {
            ...parentAssignments,
            [node.id]: st,
          };
          const key = Factor.assignmentKey(factorVars, fullAssignment);
          factor.values.set(key, dist[st] ?? 0);
        }
      }
    }

    return factor;
  }

  /**
   * Multiply this factor by another factor (pointwise product).
   */
  multiply(other: Factor): Factor {
    // Union of variables
    const combinedVars = Array.from(new Set([...this.variables, ...other.variables]));
    const combinedDomains: Record<string, VariableState[]> = {};

    for (const v of combinedVars) {
      combinedDomains[v] = this.domains[v] || other.domains[v] || [];
    }

    const result = new Factor(combinedVars, combinedDomains);
    const allAssignments = generateAssignments(combinedVars, combinedDomains);

    for (const assignment of allAssignments) {
      const thisKey = Factor.assignmentKey(this.variables, assignment);
      const otherKey = Factor.assignmentKey(other.variables, assignment);

      const val1 = this.values.get(thisKey) ?? 0;
      const val2 = other.values.get(otherKey) ?? 0;

      const resKey = Factor.assignmentKey(combinedVars, assignment);
      result.values.set(resKey, val1 * val2);
    }

    return result;
  }

  /**
   * Sum out (marginalize) a single variable from this factor.
   */
  sumOut(variableToEliminate: string): Factor {
    if (!this.variables.includes(variableToEliminate)) {
      return this.clone();
    }

    const remainingVars = this.variables.filter((v) => v !== variableToEliminate);
    const remainingDomains: Record<string, VariableState[]> = {};
    for (const v of remainingVars) {
      remainingDomains[v] = this.domains[v];
    }

    const result = new Factor(remainingVars, remainingDomains);
    const elimStates = this.domains[variableToEliminate] || [];

    if (remainingVars.length === 0) {
      // Empty remaining vars: scalar factor
      let sum = 0;
      for (const st of elimStates) {
        const key = Factor.assignmentKey([variableToEliminate], { [variableToEliminate]: st });
        sum += this.values.get(key) ?? 0;
      }
      result.values.set('', sum);
      return result;
    }

    const remainingAssignments = generateAssignments(remainingVars, remainingDomains);

    for (const remAssignment of remainingAssignments) {
      let sum = 0;
      for (const st of elimStates) {
        const fullAssignment: Record<string, VariableState> = {
          ...remAssignment,
          [variableToEliminate]: st,
        };
        const key = Factor.assignmentKey(this.variables, fullAssignment);
        sum += this.values.get(key) ?? 0;
      }

      const resKey = Factor.assignmentKey(remainingVars, remAssignment);
      result.values.set(resKey, sum);
    }

    return result;
  }

  /**
   * Reduce (condition) this factor on observed evidence.
   * Drops the evidence variable from scope and keeps only matching entries.
   */
  reduce(evidenceVar: string, observedState: VariableState): Factor {
    if (!this.variables.includes(evidenceVar)) {
      return this.clone();
    }

    const remainingVars = this.variables.filter((v) => v !== evidenceVar);
    const remainingDomains: Record<string, VariableState[]> = {};
    for (const v of remainingVars) {
      remainingDomains[v] = this.domains[v];
    }

    const result = new Factor(remainingVars, remainingDomains);

    if (remainingVars.length === 0) {
      const key = Factor.assignmentKey([evidenceVar], { [evidenceVar]: observedState });
      result.values.set('', this.values.get(key) ?? 0);
      return result;
    }

    const remainingAssignments = generateAssignments(remainingVars, remainingDomains);

    for (const remAssignment of remainingAssignments) {
      const fullAssignment: Record<string, VariableState> = {
        ...remAssignment,
        [evidenceVar]: observedState,
      };
      const originalKey = Factor.assignmentKey(this.variables, fullAssignment);
      const val = this.values.get(originalKey) ?? 0;

      const resKey = Factor.assignmentKey(remainingVars, remAssignment);
      result.values.set(resKey, val);
    }

    return result;
  }

  /**
   * Normalize this factor so that the sum of its values equals 1.0.
   */
  normalize(): { normalizedFactor: Factor; normalizer: number } {
    let sum = 0;
    for (const val of this.values.values()) {
      sum += val;
    }

    const result = new Factor(this.variables, this.domains);
    if (sum === 0) {
      // Avoid division by zero
      const count = this.values.size || 1;
      for (const [k] of this.values.entries()) {
        result.values.set(k, 1 / count);
      }
      return { normalizedFactor: result, normalizer: 0 };
    }

    for (const [k, v] of this.values.entries()) {
      result.values.set(k, v / sum);
    }

    return { normalizedFactor: result, normalizer: sum };
  }

  /**
   * Extracts single-variable distribution if this factor only has 1 variable.
   */
  toDistribution(targetVar: string): Record<VariableState, number> {
    const states = this.domains[targetVar] || [];
    const dist: Record<VariableState, number> = {};

    for (const st of states) {
      const key = Factor.assignmentKey([targetVar], { [targetVar]: st });
      dist[st] = this.values.get(key) ?? 0;
    }

    return dist;
  }

  clone(): Factor {
    return new Factor(this.variables, this.domains, this.values);
  }
}

/**
 * Generates all Cartesian combinations of states for the specified variables.
 */
export function generateAssignments(
  variables: string[],
  domains: Record<string, VariableState[]>
): Record<string, VariableState>[] {
  if (variables.length === 0) return [{}];

  let combinations: Record<string, VariableState>[] = [{}];

  for (const v of variables) {
    const states = domains[v] || [];
    const nextCombos: Record<string, VariableState>[] = [];

    for (const combo of combinations) {
      for (const st of states) {
        nextCombos.push({
          ...combo,
          [v]: st,
        });
      }
    }
    combinations = nextCombos;
  }

  return combinations;
}
