import React, { useState, useMemo } from 'react';
import {
  Calculator,
  ArrowRight,
  Sparkles,
  BookOpen,
  Info,
  CheckCircle2,
  Bookmark,
  Share2,
  FileCode,
  Sigma,
} from 'lucide-react';
import { useBayesian } from '../../context/BayesianContext';
import { explainInferenceStepByStep } from '../../lib/probability/stepExplainer';
import { computeJointProbability } from '../../lib/probability/exactInference';
import { VariableState } from '../../types/bayesian';

export const BayesianInference: React.FC = () => {
  const {
    activeNetwork,
    evidence,
    beliefs,
    priorBeliefs,
    evidenceLikelihood,
    logCalculation,
    settings,
  } = useBayesian();

  const [selectedQueryNodeId, setSelectedQueryNodeId] = useState<string>(
    activeNetwork.nodes[0]?.id || ''
  );

  // Joint Probability Calculator state
  const [jointAssignment, setJointAssignment] = useState<Record<string, VariableState>>(() => {
    const init: Record<string, VariableState> = {};
    for (const node of activeNetwork.nodes) {
      init[node.id] = node.states[0] || '';
    }
    return init;
  });

  const queryNode = useMemo(() => {
    return activeNetwork.nodes.find((n) => n.id === selectedQueryNodeId) || activeNetwork.nodes[0];
  }, [activeNetwork.nodes, selectedQueryNodeId]);

  // Step-by-Step explanation
  const explanation = useMemo(() => {
    if (!queryNode) return null;
    try {
      return explainInferenceStepByStep(activeNetwork, queryNode.id, evidence);
    } catch (e) {
      console.warn('Failed to generate explanation:', e);
      return null;
    }
  }, [activeNetwork, queryNode, evidence]);

  // Current joint probability computation
  const calculatedJointProb = useMemo(() => {
    return computeJointProbability(activeNetwork, jointAssignment);
  }, [activeNetwork, jointAssignment]);

  if (!queryNode) {
    return (
      <div className="p-8 text-center text-slate-500">
        <p>No variables available for inference.</p>
      </div>
    );
  }

  const queryDist = beliefs[queryNode.id]?.states || {};
  const priorDist = priorBeliefs[queryNode.id]?.states || {};
  const isObservedEvidence = evidence[queryNode.id] !== undefined;

  const handleSaveToHistory = () => {
    logCalculation(queryNode.name, queryDist);
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400">
              <Calculator className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Exact Bayesian Inference & Step-by-Step Walkthrough
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Variable Elimination exact probabilistic inference with rigorous mathematical derivations and CPT expansions.
          </p>
        </div>

        <button
          onClick={handleSaveToHistory}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-semibold shadow-md shadow-indigo-500/20 hover:from-blue-700 hover:to-indigo-700 flex items-center gap-1.5 transition-all self-start lg:self-auto"
        >
          <Bookmark className="w-3.5 h-3.5" />
          <span>Save to Calculation History</span>
        </button>
      </div>

      {/* Query Selection & Belief Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Query Variable Selector */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            1. Select Query Target
          </h3>
          <p className="text-xs text-slate-500">
            Choose the variable whose posterior probability distribution P(Q | Evidence) you wish to inspect.
          </p>

          <div className="space-y-1.5">
            {activeNetwork.nodes.map((n) => {
              const isSelected = n.id === queryNode.id;
              const isEv = evidence[n.id] !== undefined;

              return (
                <button
                  key={n.id}
                  onClick={() => setSelectedQueryNodeId(n.id)}
                  className={`w-full p-3 rounded-2xl text-left transition-all border flex items-center justify-between ${
                    isSelected
                      ? 'bg-indigo-50/80 dark:bg-indigo-950/40 border-indigo-300 dark:border-indigo-700 text-indigo-900 dark:text-indigo-200 shadow-xs'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div>
                    <span className="font-bold text-xs">{n.name}</span>
                    <p className="text-[10px] text-slate-400">
                      {n.states.join(' / ')}
                    </p>
                  </div>

                  {isEv && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-400">
                      Evidence: {evidence[n.id]}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Evidence Context */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Active Evidence Context
            </span>
            {Object.keys(evidence).length === 0 ? (
              <p className="text-xs text-slate-400 italic">
                No evidence currently observed (calculating marginal priors).
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(evidence).map(([id, state]) => {
                  const n = activeNetwork.nodes.find((x) => x.id === id);
                  return (
                    <span
                      key={id}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900/50 text-amber-700 dark:text-amber-300"
                    >
                      <span>{n?.name || id}:</span>
                      <span className="underline">{state}</span>
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Distribution Card & Delta comparison */}
        <div className="lg:col-span-2 p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Inference Results for: <span className="text-indigo-600 dark:text-indigo-400">{queryNode.name}</span>
              </h3>
              <p className="text-xs text-slate-500">
                P({queryNode.name} {Object.keys(evidence).length > 0 ? '| Evidence' : ''})
              </p>
            </div>

            {isObservedEvidence ? (
              <span className="text-xs font-bold px-2.5 py-1 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300">
                Observed Variable (100% Fixed)
              </span>
            ) : (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                Exact Posterior Belief
              </span>
            )}
          </div>

          {/* State Comparison Cards */}
          <div className="space-y-3">
            {queryNode.states.map((st) => {
              const pPrior = priorDist[st] ?? 0;
              const pPost = queryDist[st] ?? 0;
              const delta = pPost - pPrior;
              const isPositive = delta > 0;
              const isNeutral = Math.abs(delta) < 0.0001;

              return (
                <div
                  key={st}
                  className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                      State: {st}
                    </span>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
                          Prior
                        </span>
                        <span className="text-xs font-mono font-medium text-slate-600 dark:text-slate-400">
                          {(pPrior * 100).toFixed(settings.precision)}%
                        </span>
                      </div>

                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" />

                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
                          Posterior
                        </span>
                        <span className="text-sm font-mono font-bold text-indigo-600 dark:text-indigo-400">
                          {(pPost * 100).toFixed(settings.precision)}%
                        </span>
                      </div>

                      {/* Delta badge */}
                      <span
                        className={`text-xs font-mono font-semibold px-2 py-0.5 rounded-lg ${
                          isNeutral
                            ? 'bg-slate-200 text-slate-600'
                            : isPositive
                            ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300'
                            : 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {isNeutral ? '0.0%' : `${isPositive ? '+' : ''}${(delta * 100).toFixed(settings.precision)}%`}
                      </span>
                    </div>
                  </div>

                  {/* Visual Bar Comparison */}
                  <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden relative">
                    <div
                      className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 rounded-full transition-all duration-500"
                      style={{ width: `${(pPost * 100).toFixed(1)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Natural Language Summary */}
          {explanation && (
            <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-indigo-900 dark:text-indigo-200 mb-0.5">
                  Probabilistic Interpretation
                </h4>
                <p className="text-xs text-indigo-800/80 dark:text-indigo-300/80 leading-relaxed">
                  {explanation.naturalLanguageSummary}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Step-by-Step Mathematical Explanation Section */}
      {explanation && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Mathematical Derivation Walkthrough
            </h3>
          </div>

          <div className="space-y-4">
            {explanation.steps.map((step) => (
              <div
                key={step.stepNumber}
                className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                      {step.stepNumber}
                    </span>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                      {step.title}
                    </h4>
                  </div>
                </div>

                {/* Mathematical Formula Box */}
                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono text-xs text-indigo-600 dark:text-indigo-400 overflow-x-auto">
                  {step.formula}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {step.explanation}
                </p>

                {/* Intermediate values list */}
                {step.intermediateValues && (
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {Object.entries(step.intermediateValues).map(([k, v]) => (
                      <div key={k} className="flex flex-col">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {k}
                        </span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {String(v)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Joint Probability Calculator */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sigma className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Full Joint Probability Factorization Calculator
            </h3>
          </div>
          <span className="text-xs text-slate-400">
            Chain Rule: ∏ P(Xi | Parents(Xi))
          </span>
        </div>
        <p className="text-xs text-slate-500">
          Compute the exact joint probability P(X1 = x1, X2 = x2, ..., Xn = xn) for any specific complete combination of states.
        </p>

        {/* State Assignment Selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {activeNetwork.nodes.map((node) => (
            <div
              key={node.id}
              className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-1.5"
            >
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                {node.name}
              </label>
              <select
                value={jointAssignment[node.id] || node.states[0]}
                onChange={(e) =>
                  setJointAssignment((prev) => ({
                    ...prev,
                    [node.id]: e.target.value,
                  }))
                }
                className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {node.states.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        {/* Joint Probability Result Banner */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-purple-500/10 border border-indigo-200 dark:border-indigo-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Joint Probability P(X1=x1, ..., Xn=xn)
            </span>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Product of conditional probabilities evaluated from CPTs
            </p>
          </div>

          <div className="text-right">
            <span className="text-2xl font-bold font-mono text-indigo-600 dark:text-indigo-400">
              {calculatedJointProb.toFixed(6)}
            </span>
            <span className="block text-[11px] text-slate-400">
              ({(calculatedJointProb * 100).toFixed(4)}%)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
