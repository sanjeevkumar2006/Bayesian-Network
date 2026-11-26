import { BayesianNetwork, BayesianNodeData, DSeparationResult } from '../../types/bayesian';

/**
 * Checks whether nodeA and nodeB are d-separated given a set of conditioning nodes Z.
 * Returns d-separation status along with active/blocked paths and an educational explanation.
 */
export function checkDSeparation(
  network: BayesianNetwork,
  nodeAId: string,
  nodeBId: string,
  conditioningSet: string[]
): DSeparationResult {
  const nodesMap = new Map<string, BayesianNodeData>(network.nodes.map((n) => [n.id, n]));
  const nameA = nodesMap.get(nodeAId)?.name || nodeAId;
  const nameB = nodesMap.get(nodeBId)?.name || nodeBId;
  const condNames = conditioningSet.map((id) => nodesMap.get(id)?.name || id);

  if (nodeAId === nodeBId) {
    return {
      nodeA: nodeAId,
      nodeB: nodeBId,
      conditioningSet,
      isIndependent: false,
      explanation: `${nameA} is the same variable as ${nameB}, so they are not independent.`,
      activePaths: ['Trivial direct self path'],
      blockedPaths: [],
    };
  }

  // Precompute descendants for each node (needed for colliders)
  const descendantsMap = computeAllDescendants(network);
  const zSet = new Set(conditioningSet);

  // Helper: Is node W in Z or has a descendant in Z?
  function isInZOrHasDescendantInZ(nodeId: string): boolean {
    if (zSet.has(nodeId)) return true;
    const desc = descendantsMap.get(nodeId);
    if (!desc) return false;
    for (const d of desc) {
      if (zSet.has(d)) return true;
    }
    return false;
  }

  // Find all simple undirected paths between nodeA and nodeB
  const allPaths = findAllUndirectedPaths(network, nodeAId, nodeBId);

  const activePaths: string[] = [];
  const blockedPaths: string[] = [];

  for (const path of allPaths) {
    let isActive = true;
    let blockingReason = '';

    // Inspect each intermediate vertex along the path
    for (let i = 1; i < path.length - 1; i++) {
      const prev = path[i - 1];
      const curr = path[i];
      const next = path[i + 1];

      // Check edge orientations:
      // prev -> curr ?
      // next -> curr ?
      const prevToCurr = hasDirectedEdge(network, prev, curr);
      const currToPrev = hasDirectedEdge(network, curr, prev);
      const nextToCurr = hasDirectedEdge(network, next, curr);
      const currToNext = hasDirectedEdge(network, curr, next);

      // Is curr a collider on this path? (prev -> curr <- next)
      const isCollider = prevToCurr && nextToCurr;

      if (isCollider) {
        // Collider: active only if curr or one of its descendants is in Z
        if (!isInZOrHasDescendantInZ(curr)) {
          isActive = false;
          const currName = nodesMap.get(curr)?.name || curr;
          blockingReason = `Collider ${currName} (prev -> ${currName} <- next) is not in conditioning set and has no descendants in it.`;
          break;
        }
      } else {
        // Non-collider (chain prev -> curr -> next or curr <- prev, or fork prev <- curr -> next)
        // Active only if curr is NOT in Z
        if (zSet.has(curr)) {
          isActive = false;
          const currName = nodesMap.get(curr)?.name || curr;
          blockingReason = `Non-collider ${currName} is observed (conditioned upon).`;
          break;
        }
      }
    }

    const pathString = path.map((id) => nodesMap.get(id)?.name || id).join(' — ');

    if (isActive) {
      activePaths.push(pathString);
    } else {
      blockedPaths.push(`${pathString} [Blocked: ${blockingReason}]`);
    }
  }

  const isIndependent = activePaths.length === 0;

  let explanation = '';
  if (isIndependent) {
    explanation = `${nameA} and ${nameB} are d-separated (conditionally independent) given {${condNames.join(', ') || '∅'}}. All ${allPaths.length} trail paths between them are blocked.`;
  } else {
    explanation = `${nameA} and ${nameB} are d-connected (conditionally dependent) given {${condNames.join(', ') || '∅'}}. Found ${activePaths.length} active (d-connecting) path(s).`;
  }

  return {
    nodeA: nodeAId,
    nodeB: nodeBId,
    conditioningSet,
    isIndependent,
    explanation,
    activePaths,
    blockedPaths,
  };
}

function hasDirectedEdge(network: BayesianNetwork, sourceId: string, targetId: string): boolean {
  return network.edges.some((e) => e.source === sourceId && e.target === targetId);
}

function computeAllDescendants(network: BayesianNetwork): Map<string, Set<string>> {
  const descMap = new Map<string, Set<string>>();

  for (const node of network.nodes) {
    const visited = new Set<string>();
    const queue = [...node.children];

    while (queue.length > 0) {
      const curr = queue.shift()!;
      if (!visited.has(curr)) {
        visited.add(curr);
        const currNode = network.nodes.find((n) => n.id === curr);
        if (currNode) {
          for (const ch of currNode.children) {
            queue.push(ch);
          }
        }
      }
    }

    descMap.set(node.id, visited);
  }

  return descMap;
}

function findAllUndirectedPaths(
  network: BayesianNetwork,
  startId: string,
  endId: string,
  maxDepth: number = 7
): string[][] {
  const adj = new Map<string, Set<string>>();
  for (const node of network.nodes) {
    adj.set(node.id, new Set());
  }

  for (const edge of network.edges) {
    adj.get(edge.source)?.add(edge.target);
    adj.get(edge.target)?.add(edge.source);
  }

  const paths: string[][] = [];

  function dfs(curr: string, target: string, visited: Set<string>, currentPath: string[]) {
    if (currentPath.length > maxDepth) return;
    if (curr === target) {
      paths.push([...currentPath]);
      return;
    }

    const neighbors = adj.get(curr) || new Set();
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        currentPath.push(neighbor);
        dfs(neighbor, target, visited, currentPath);
        currentPath.pop();
        visited.delete(neighbor);
      }
    }
  }

  const visited = new Set<string>([startId]);
  dfs(startId, endId, visited, [startId]);

  return paths;
}
