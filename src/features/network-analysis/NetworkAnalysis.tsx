import React, { useState, useMemo } from 'react';
import {
  GitBranch,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Shield,
  HelpCircle,
  Network,
  Share2,
  Split,
  Eye,
  Info,
} from 'lucide-react';
import { useBayesian } from '../../context/BayesianContext';
import { computeMarkovBlanket } from '../../lib/probability/markovBlanket';
import { checkDSeparation } from '../../lib/probability/dSeparation';

export const NetworkAnalysis: React.FC = () => {
  const { activeNetwork, dagValidation, cptValidationErrors } = useBayesian();

  // Markov Blanket Target Selector
  const [mbTargetId, setMbTargetId] = useState<string>(
    activeNetwork.nodes[0]?.id || ''
  );

  // D-Separation Selectors
  const [dSepNodeA, setDSepNodeA] = useState<string>(activeNetwork.nodes[0]?.id || '');
  const [dSepNodeB, setDSepNodeB] = useState<string>(activeNetwork.nodes[1]?.id || activeNetwork.nodes[0]?.id || '');
  const [dSepConditioningSet, setDSepConditioningSet] = useState<string[]>([]);

  // Markov blanket computation
  const markovBlanket = useMemo(() => {
    if (!mbTargetId) return null;
    return computeMarkovBlanket(activeNetwork, mbTargetId);
  }, [activeNetwork, mbTargetId]);

  // D-Separation computation
  const dSepResult = useMemo(() => {
    if (!dSepNodeA || !dSepNodeB) return null;
    return checkDSeparation(activeNetwork, dSepNodeA, dSepNodeB, dSepConditioningSet);
  }, [activeNetwork, dSepNodeA, dSepNodeB, dSepConditioningSet]);

  // Node type classification
  const rootNodes = activeNetwork.nodes.filter((n) => n.nodeType === 'root');
  const intermediateNodes = activeNetwork.nodes.filter((n) => n.nodeType === 'intermediate');
  const leafNodes = activeNetwork.nodes.filter((n) => n.nodeType === 'leaf');

  const toggleConditioningNode = (id: string) => {
    if (dSepConditioningSet.includes(id)) {
      setDSepConditioningSet(dSepConditioningSet.filter((x) => x !== id));
    } else {
      setDSepConditioningSet([...dSepConditioningSet, id]);
    }
  };

  const hasCptErrors = Object.values(cptValidationErrors).some((v) => v);

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
              <GitBranch className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Network Graph Structure & Independence Analysis
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Topological structure, DAG acyclicity validation, Markov blankets, and d-separation independence testing.
          </p>
        </div>

        {/* Validation Badge */}
        <div
          className={`flex items-center gap-2 py-1.5 px-3.5 rounded-2xl text-xs font-semibold self-start lg:self-auto ${
            dagValidation.isValid && !hasCptErrors
              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50'
              : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50'
          }`}
        >
          {dagValidation.isValid && !hasCptErrors ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Certified Valid Bayesian Network</span>
            </>
          ) : (
            <>
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              <span>Issues Detected in Graph or CPTs</span>
            </>
          )}
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Total Variables
          </span>
          <span className="text-2xl font-bold text-slate-900 dark:text-white">
            {activeNetwork.nodes.length}
          </span>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Nodes in graph
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Directed Edges
          </span>
          <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
            {activeNetwork.edges.length}
          </span>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Causal dependencies
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Root Variables
          </span>
          <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {rootNodes.length}
          </span>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Prior distributions
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Leaf Variables
          </span>
          <span className="text-2xl font-bold text-purple-600 dark:text-purple-400">
            {leafNodes.length}
          </span>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Observable outcomes
          </p>
        </div>
      </div>

      {/* Topological Sort & Node Roles */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <Layers className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Topological Ordering & Node Classification
            </h3>
            <p className="text-xs text-slate-500">
              Causal hierarchy satisfying: Parents precede Children
            </p>
          </div>
        </div>

        {/* Topological Flow Badges */}
        <div>
          <span className="text-xs font-bold text-slate-600 dark:text-slate-400 block mb-2">
            Topological Sort Order:
          </span>
          {dagValidation.topologicalOrder && dagValidation.topologicalOrder.length > 0 ? (
            <div className="flex items-center gap-2 flex-wrap">
              {dagValidation.topologicalOrder.map((id, index) => {
                const node = activeNetwork.nodes.find((n) => n.id === id);
                return (
                  <React.Fragment key={id}>
                    <div className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center gap-2 text-xs">
                      <span className="w-4 h-4 rounded-full bg-indigo-600 text-white font-bold text-[10px] flex items-center justify-center">
                        {index + 1}
                      </span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {node?.name || id}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-white dark:bg-slate-900 text-slate-400 font-mono">
                        {node?.nodeType}
                      </span>
                    </div>
                    {index < dagValidation.topologicalOrder!.length - 1 && (
                      <span className="text-slate-400">→</span>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-rose-500">
              Cannot compute topological order due to cycles or missing nodes.
            </p>
          )}
        </div>
      </div>

      {/* D-Separation & Conditional Independence Explorer */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <Split className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              D-Separation & Conditional Independence Tester: (A ⊥ B | Z)
            </h3>
            <p className="text-xs text-slate-500">
              Test whether variable A and variable B are d-separated (independent) given conditioning set Z.
            </p>
          </div>
        </div>

        {/* Form controls for d-separation */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
              Variable A:
            </label>
            <select
              value={dSepNodeA}
              onChange={(e) => setDSepNodeA(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {activeNetwork.nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
              Variable B:
            </label>
            <select
              value={dSepNodeB}
              onChange={(e) => setDSepNodeB(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {activeNetwork.nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
              Conditioning Set Z (Click to toggle):
            </label>
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
              {activeNetwork.nodes
                .filter((n) => n.id !== dSepNodeA && n.id !== dSepNodeB)
                .map((n) => {
                  const isConditioned = dSepConditioningSet.includes(n.id);
                  return (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => toggleConditioningNode(n.id)}
                      className={`px-2 py-1 rounded-lg text-xs font-medium transition-colors ${
                        isConditioned
                          ? 'bg-amber-500 text-white font-bold shadow-xs'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                      }`}
                    >
                      {n.name}
                    </button>
                  );
                })}
            </div>
          </div>
        </div>

        {/* D-Separation Result Banner */}
        {dSepResult && (
          <div
            className={`p-4 rounded-2xl border ${
              dSepResult.isIndependent
                ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                : 'bg-amber-50/60 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800'
            } space-y-2`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Independence Verdict:
              </span>
              <span
                className={`text-xs font-bold px-3 py-1 rounded-xl ${
                  dSepResult.isIndependent
                    ? 'bg-emerald-600 text-white'
                    : 'bg-amber-600 text-white'
                }`}
              >
                {dSepResult.isIndependent
                  ? 'Conditionally Independent (d-separated)'
                  : 'Conditionally Dependent (d-connected)'}
              </span>
            </div>

            <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
              {dSepResult.explanation}
            </p>

            {/* Active Paths */}
            {dSepResult.activePaths.length > 0 && (
              <div className="text-xs space-y-1 pt-1">
                <span className="font-bold text-amber-700 dark:text-amber-400">
                  Active (D-Connecting) Paths:
                </span>
                <ul className="list-disc list-inside space-y-0.5 text-slate-700 dark:text-slate-300">
                  {dSepResult.activePaths.map((p, idx) => (
                    <li key={idx} className="font-mono text-[11px]">
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Blocked Paths */}
            {dSepResult.blockedPaths.length > 0 && (
              <div className="text-xs space-y-1 pt-1">
                <span className="font-bold text-slate-500">
                  Blocked Paths:
                </span>
                <ul className="list-disc list-inside space-y-0.5 text-slate-500 dark:text-slate-400">
                  {dSepResult.blockedPaths.map((p, idx) => (
                    <li key={idx} className="font-mono text-[11px]">
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Markov Blanket Section */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Markov Blanket Calculator
              </h3>
              <p className="text-xs text-slate-500">
                MB(X) = Parents(X) ∪ Children(X) ∪ Co-Parents of Children(X)
              </p>
            </div>
          </div>

          <select
            value={mbTargetId}
            onChange={(e) => setMbTargetId(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {activeNetwork.nodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.name}
              </option>
            ))}
          </select>
        </div>

        {markovBlanket && (
          <div className="space-y-4">
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Conditioned on its Markov Blanket,{' '}
              <span className="font-bold text-indigo-600 dark:text-indigo-400">
                {markovBlanket.nodeName}
              </span>{' '}
              is conditionally independent of every other variable in the entire network.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Parents */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Parents ({markovBlanket.parents.length})
                </span>
                {markovBlanket.parents.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No parents (Root node)</p>
                ) : (
                  <div className="flex flex-wrap gap-1">
                    {markovBlanket.parents.map((p) => (
                      <span
                        key={p.id}
                        className="text-xs font-semibold px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                      >
                        {p.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Children */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                  Children ({markovBlanket.children.length})
                </span>
                {markovBlanket.children.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No children (Leaf node)</p>
                ) : (
                  <div className="flex flex-wrap gap-1">
                    {markovBlanket.children.map((c) => (
                      <span
                        key={c.id}
                        className="text-xs font-semibold px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                      >
                        {c.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Co-Parents */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  Co-Parents ({markovBlanket.coParents.length})
                </span>
                {markovBlanket.coParents.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No other co-parents</p>
                ) : (
                  <div className="flex flex-wrap gap-1">
                    {markovBlanket.coParents.map((cp) => (
                      <span
                        key={cp.id}
                        className="text-xs font-semibold px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                        title={`Co-parent with ${cp.childName}`}
                      >
                        {cp.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
