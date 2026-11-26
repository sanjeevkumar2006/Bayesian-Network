import { BayesianNetwork, BayesianNodeData } from '../../types/bayesian';

export interface MarkovBlanketResult {
  nodeId: string;
  nodeName: string;
  parents: { id: string; name: string }[];
  children: { id: string; name: string }[];
  coParents: { id: string; name: string; childName: string }[];
  totalBlanketSize: number;
  blanketNodeIds: string[];
}

/**
 * Computes the Markov Blanket of a variable in the Bayesian Network.
 * MB(X) = Parents(X) ∪ Children(X) ∪ Co-Parents(Children(X)) \ {X}
 */
export function computeMarkovBlanket(network: BayesianNetwork, targetNodeId: string): MarkovBlanketResult {
  const nodesMap = new Map<string, BayesianNodeData>(network.nodes.map((n) => [n.id, n]));
  const target = nodesMap.get(targetNodeId);

  if (!target) {
    return {
      nodeId: targetNodeId,
      nodeName: targetNodeId,
      parents: [],
      children: [],
      coParents: [],
      totalBlanketSize: 0,
      blanketNodeIds: [],
    };
  }

  // Parents
  const parents = target.parents
    .map((pId) => ({ id: pId, name: nodesMap.get(pId)?.name || pId }));

  // Children
  const children = target.children
    .map((cId) => ({ id: cId, name: nodesMap.get(cId)?.name || cId }));

  // Co-Parents: parents of children other than target
  const coParentsList: { id: string; name: string; childName: string }[] = [];
  const coParentIdSet = new Set<string>();

  for (const childId of target.children) {
    const childNode = nodesMap.get(childId);
    if (childNode) {
      for (const pId of childNode.parents) {
        if (pId !== targetNodeId && !parents.some((p) => p.id === pId) && !coParentIdSet.has(pId)) {
          coParentIdSet.add(pId);
          coParentsList.push({
            id: pId,
            name: nodesMap.get(pId)?.name || pId,
            childName: childNode.name,
          });
        }
      }
    }
  }

  const allBlanketIds = new Set<string>([
    ...parents.map((p) => p.id),
    ...children.map((c) => c.id),
    ...coParentsList.map((cp) => cp.id),
  ]);

  return {
    nodeId: targetNodeId,
    nodeName: target.name,
    parents,
    children,
    coParents: coParentsList,
    totalBlanketSize: allBlanketIds.size,
    blanketNodeIds: Array.from(allBlanketIds),
  };
}
