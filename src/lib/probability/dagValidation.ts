import { BayesianNetwork, BayesianNodeData, NetworkEdge } from '../../types/bayesian';

/**
 * Validates whether the given edges and nodes form a valid Directed Acyclic Graph (DAG).
 */
export interface DAGValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  hasCycle: boolean;
  cycleNodes?: string[];
  topologicalOrder?: string[];
}

export function validateDAG(nodes: BayesianNodeData[], edges: NetworkEdge[]): DAGValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const nodeIds = new Set(nodes.map((n) => n.id));

  // Check 1: Edge targets and sources exist
  for (const edge of edges) {
    if (!nodeIds.has(edge.source)) {
      errors.push(`Edge references non-existent source node: ${edge.source}`);
    }
    if (!nodeIds.has(edge.target)) {
      errors.push(`Edge references non-existent target node: ${edge.target}`);
    }
    // Check 2: Self loops
    if (edge.source === edge.target) {
      errors.push(`Self-loop detected on node: ${edge.source}`);
    }
  }

  // Check 3: Duplicate edges
  const seenEdges = new Set<string>();
  for (const edge of edges) {
    const key = `${edge.source}->${edge.target}`;
    if (seenEdges.has(key)) {
      errors.push(`Duplicate edge detected: ${key}`);
    }
    seenEdges.add(key);
  }

  // Check 4: Cycle detection via Kahn's Algorithm / in-degree topological sort
  const inDegree: Record<string, number> = {};
  const adjList: Record<string, string[]> = {};

  for (const node of nodes) {
    inDegree[node.id] = 0;
    adjList[node.id] = [];
  }

  for (const edge of edges) {
    if (inDegree[edge.target] !== undefined && adjList[edge.source] !== undefined) {
      inDegree[edge.target]++;
      adjList[edge.source].push(edge.target);
    }
  }

  const queue: string[] = [];
  for (const node of nodes) {
    if (inDegree[node.id] === 0) {
      queue.push(node.id);
    }
  }

  const topologicalOrder: string[] = [];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    topologicalOrder.push(curr);

    for (const neighbor of adjList[curr] || []) {
      inDegree[neighbor]--;
      if (inDegree[neighbor] === 0) {
        queue.push(neighbor);
      }
    }
  }

  const hasCycle = topologicalOrder.length !== nodes.length;
  if (hasCycle) {
    const remainingNodes = nodes.filter((n) => !topologicalOrder.includes(n.id)).map((n) => n.name);
    errors.push(`Directed cycle detected involving nodes: ${remainingNodes.join(', ')}`);
    return {
      isValid: false,
      errors,
      warnings,
      hasCycle: true,
      cycleNodes: remainingNodes,
    };
  }

  if (nodes.length === 0) {
    warnings.push('Network currently has no variables.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    hasCycle: false,
    topologicalOrder,
  };
}

/**
 * Checks whether adding a new proposed edge (source -> target) would create a cycle in the DAG.
 */
export function wouldCauseCycle(nodes: BayesianNodeData[], edges: NetworkEdge[], newSource: string, newTarget: string): boolean {
  if (newSource === newTarget) return true;

  // DFS to check if there is already a path from newTarget to newSource
  // If a path exists from target to source, adding source -> target creates a cycle
  const adjList: Record<string, string[]> = {};
  for (const n of nodes) {
    adjList[n.id] = [];
  }
  for (const e of edges) {
    if (adjList[e.source]) {
      adjList[e.source].push(e.target);
    }
  }

  const visited = new Set<string>();
  const queue = [newTarget];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (curr === newSource) {
      return true; // Found path from target back to source => cycle!
    }
    if (!visited.has(curr)) {
      visited.add(curr);
      for (const nxt of adjList[curr] || []) {
        queue.push(nxt);
      }
    }
  }

  return false;
}

/**
 * Recalculates and assigns nodeType (root, intermediate, leaf) and parent/child lists for all nodes based on edges.
 */
export function updateNodeRelationships(nodes: BayesianNodeData[], edges: NetworkEdge[]): BayesianNodeData[] {
  return nodes.map((node) => {
    const parents = edges.filter((e) => e.target === node.id).map((e) => e.source);
    const children = edges.filter((e) => e.source === node.id).map((e) => e.target);

    let nodeType: 'root' | 'intermediate' | 'leaf' = 'intermediate';
    if (parents.length === 0 && children.length === 0) {
      nodeType = 'root';
    } else if (parents.length === 0) {
      nodeType = 'root';
    } else if (children.length === 0) {
      nodeType = 'leaf';
    }

    return {
      ...node,
      parents,
      children,
      nodeType,
    };
  });
}
