import React, { useMemo } from 'react';
import {
  Eye,
  RotateCcw,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Layers,
  HelpCircle,
} from 'lucide-react';
import { useBayesian } from '../../context/BayesianContext';
import { PREBUILT_NETWORKS } from '../../data/prebuiltNetworks';
import { VariableState } from '../../types/bayesian';

export const EvidenceManager: React.FC = () => {
  const {
    activeNetwork,
    evidence,
    beliefs,
    priorBeliefs,
    setEvidence,
    clearEvidence,
    applyScenarioPreset,
    settings,
  } = useBayesian();

  // Find suggested scenarios for current network if any
  const prebuiltMeta = useMemo(() => {
    return PREBUILT_NETWORKS.find((p) => p.id === activeNetwork.id);
  }, [activeNetwork.id]);

  // Identify nodes downstream of evidence (children and their descendants)
  const affectedDownstreamNodes = useMemo(() => {
    const evidenceNodeIds = Object.keys(evidence);
    const downstream = new Set<string>();

    const queue = [...evidenceNodeIds];
    while (queue.length > 0) {
      const currId = queue.shift()!;
      const node = activeNetwork.nodes.find((n) => n.id === currId);
      if (node) {
        for (const childId of node.children) {
          if (!downstream.has(childId)) {
            downstream.add(childId);
            queue.push(childId);
          }
        }
      }
    }

    return downstream;
  }, [activeNetwork.nodes, evidence]);

  const evidenceCount = Object.keys(evidence).length;

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
              <Eye className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Evidence Observation & Belief Propagation Panel
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Set hard evidence (observed states) to trigger exact Bayesian belief updates across the network.
          </p>
        </div>

        {evidenceCount > 0 && (
          <button
            onClick={clearEvidence}
            className="px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/60 dark:hover:bg-amber-900/60 text-amber-700 dark:text-amber-300 text-xs font-semibold border border-amber-200 dark:border-amber-900/50 flex items-center gap-1.5 transition-colors self-start lg:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear All Evidence ({evidenceCount})</span>
          </button>
        )}
      </div>

      {/* Suggested Scenario Presets */}
      {prebuiltMeta && prebuiltMeta.suggestedScenarios.length > 0 && (
        <div className="p-5 rounded-3xl bg-gradient-to-br from-indigo-50/70 to-purple-50/70 dark:from-indigo-950/30 dark:to-purple-950/30 border border-indigo-100 dark:border-indigo-900/50 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-200">
              Curated Scenario Presets for {activeNetwork.name}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {prebuiltMeta.suggestedScenarios.map((scen, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-indigo-100 dark:border-indigo-900/60 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200 mb-1">
                    {scen.name}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed mb-3">
                    {scen.description}
                  </p>
                </div>

                <button
                  onClick={() => applyScenarioPreset(scen.evidence)}
                  className="w-full py-1.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <span>Apply Scenario</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Variable Observation Cards Grid */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
          Network Variables: Condition States & Inspect Belief Shifts
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeNetwork.nodes.map((node) => {
            const isObserved = evidence[node.id] !== undefined;
            const observedState = evidence[node.id];
            const isDownstream = affectedDownstreamNodes.has(node.id);
            const priorDist = priorBeliefs[node.id]?.states || {};
            const postDist = beliefs[node.id]?.states || {};

            return (
              <div
                key={node.id}
                className={`p-5 rounded-3xl border transition-all ${
                  isObserved
                    ? 'bg-amber-50/60 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800 shadow-md shadow-amber-500/5'
                    : isDownstream
                    ? 'bg-indigo-50/30 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-800/60'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-xs'
                }`}
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                        {node.name}
                      </h4>
                      <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500">
                        {node.nodeType}
                      </span>
                    </div>
                    {node.description && (
                      <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                        {node.description}
                      </p>
                    )}
                  </div>

                  {/* Badges */}
                  {isObserved ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 shrink-0">
                      Evidence: {observedState}
                    </span>
                  ) : isDownstream ? (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 shrink-0">
                      Downstream Affected
                    </span>
                  ) : null}
                </div>

                {/* Evidence State Selector */}
                <div className="mb-4">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block mb-1">
                    Set Observation:
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEvidence(node.id, undefined)}
                      className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-all ${
                        !isObserved
                          ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                      }`}
                    >
                      Unobserved
                    </button>

                    {node.states.map((st) => {
                      const isThisSelected = isObserved && observedState === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setEvidence(node.id, st)}
                          className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-all ${
                            isThisSelected
                              ? 'bg-amber-500 text-white shadow-xs'
                              : 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 hover:bg-amber-100 border border-amber-200/60 dark:border-amber-900/40'
                          }`}
                        >
                          {st}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Prior vs Posterior Breakdown */}
                <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                  <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    <span>State</span>
                    <span>Prior → Posterior (Delta)</span>
                  </div>

                  {node.states.map((st) => {
                    const pPrior = priorDist[st] ?? 0;
                    const pPost = postDist[st] ?? 0;
                    const delta = pPost - pPrior;
                    const isPositive = delta > 0;
                    const isZero = Math.abs(delta) < 0.0001;

                    return (
                      <div
                        key={st}
                        className="flex items-center justify-between text-xs font-medium"
                      >
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          {st}
                        </span>

                        <div className="flex items-center gap-1.5 font-mono text-xs">
                          <span className="text-slate-400 text-[11px]">
                            {(pPrior * 100).toFixed(1)}%
                          </span>
                          <span className="text-slate-300 dark:text-slate-600">→</span>
                          <span className="font-bold text-indigo-600 dark:text-indigo-400">
                            {(pPost * 100).toFixed(1)}%
                          </span>
                          {!isZero && (
                            <span
                              className={`text-[10px] font-bold px-1 rounded ${
                                isPositive
                                  ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300'
                              }`}
                            >
                              {isPositive ? '+' : ''}
                              {(delta * 100).toFixed(1)}%
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
