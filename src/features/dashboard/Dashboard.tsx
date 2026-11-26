import React from 'react';
import {
  Network,
  Calculator,
  TableProperties,
  Eye,
  BookOpen,
  HelpCircle,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Layers,
  History,
  CheckCircle2,
  AlertTriangle,
  Play,
} from 'lucide-react';
import { useBayesian } from '../../context/BayesianContext';
import { PREBUILT_NETWORKS } from '../../data/prebuiltNetworks';
import { ActiveTab } from '../../components/layout/Sidebar';

interface DashboardProps {
  onNavigate: (tab: ActiveTab) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const {
    activeNetwork,
    evidence,
    beliefs,
    dagValidation,
    calculationHistory,
    loadPrebuiltNetwork,
    clearEvidence,
    settings,
  } = useBayesian();

  const evidenceCount = Object.keys(evidence).length;

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-xl shadow-indigo-500/15">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Interactive Probabilistic Reasoning & Decision Support</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Bayesian Network System
          </h1>
          <p className="text-indigo-100 text-sm leading-relaxed">
            Construct directed acyclic graphs, formulate conditional probability tables, condition observed evidence, and calculate mathematically exact posterior beliefs via variable elimination.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => onNavigate('builder')}
              className="px-4 py-2 rounded-xl bg-white text-indigo-700 hover:bg-indigo-50 text-xs font-bold shadow-md transition-all flex items-center gap-1.5"
            >
              <Network className="w-4 h-4" />
              <span>Launch Network Builder</span>
            </button>
            <button
              onClick={() => onNavigate('inference')}
              className="px-4 py-2 rounded-xl bg-indigo-700/60 hover:bg-indigo-700/80 backdrop-blur-md text-white text-xs font-bold border border-white/20 transition-all flex items-center gap-1.5"
            >
              <Calculator className="w-4 h-4" />
              <span>Run Exact Inference</span>
            </button>
          </div>
        </div>

        {/* Decorative backdrop shapes */}
        <div className="absolute -right-12 -bottom-12 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {/* Active Network */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider">Active Network</span>
            <Network className="w-4 h-4 text-blue-500" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white truncate" title={activeNetwork.name}>
            {activeNetwork.name}
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {activeNetwork.nodes.length} nodes • {activeNetwork.edges.length} edges
          </p>
        </div>

        {/* Variables in Network */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider">Total Variables</span>
            <Layers className="w-4 h-4 text-indigo-500" />
          </div>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
            {activeNetwork.nodes.length}
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Random variables
          </p>
        </div>

        {/* Observed Evidence */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider">Observed Evidence</span>
            <Eye className="w-4 h-4 text-amber-500" />
          </div>
          <h3 className="text-2xl font-bold text-amber-600 dark:text-amber-400">
            {evidenceCount}
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Conditioned states
          </p>
        </div>

        {/* Calculations performed */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider">Calculations</span>
            <History className="w-4 h-4 text-purple-500" />
          </div>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
            {calculationHistory.length}
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Logged inference queries
          </p>
        </div>
      </div>

      {/* Quick Probability Distribution Preview on Active Network */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Current Belief Distributions: <span className="text-indigo-600 dark:text-indigo-400">{activeNetwork.name}</span>
            </h3>
            <p className="text-xs text-slate-500">
              Live probability percentages updated by exact Bayesian inference
            </p>
          </div>

          <button
            onClick={() => onNavigate('inference')}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 flex items-center gap-1"
          >
            <span>In-depth Explanation</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {activeNetwork.nodes.map((node) => {
            const dist = beliefs[node.id]?.states || {};
            const isObserved = evidence[node.id] !== undefined;

            return (
              <div
                key={node.id}
                className={`p-3.5 rounded-2xl border transition-all ${
                  isObserved
                    ? 'bg-amber-50/50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800'
                    : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-xs text-slate-800 dark:text-slate-200 truncate">
                    {node.name}
                  </span>
                  {isObserved ? (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                      Ev: {evidence[node.id]}
                    </span>
                  ) : (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-700 text-slate-500 uppercase font-mono">
                      {node.nodeType}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  {node.states.map((st) => {
                    const prob = dist[st] ?? 0;
                    const pct = (prob * 100).toFixed(1);

                    return (
                      <div key={st}>
                        <div className="flex justify-between text-[11px] mb-0.5">
                          <span className="text-slate-600 dark:text-slate-400 font-medium">
                            {st}
                          </span>
                          <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                            {pct}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                          <div
                            className="h-full bg-indigo-500 rounded-full"
                            style={{ width: `${pct}%` }}
                          />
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

      {/* Prebuilt Example Networks Showcase */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Prebuilt Educational Network Examples
            </h3>
            <p className="text-xs text-slate-500">
              Load ready-to-use models with preconfigured DAGs, valid CPTs, and scenarios
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {PREBUILT_NETWORKS.map((item) => (
            <div
              key={item.id}
              className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                activeNetwork.id === item.id
                  ? 'bg-blue-50/60 dark:bg-blue-950/40 border-blue-300 dark:border-blue-700 shadow-sm'
                  : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 hover:border-slate-300'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {item.category}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white dark:bg-slate-900 text-slate-500 border border-slate-200 dark:border-slate-700">
                    {item.network.nodes.length} variables
                  </span>
                </div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-1">
                  {item.network.name}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed mb-3">
                  {item.network.description}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-200/60 dark:border-slate-800">
                <button
                  onClick={() => loadPrebuiltNetwork(item.id)}
                  disabled={activeNetwork.id === item.id}
                  className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                    activeNetwork.id === item.id
                      ? 'bg-emerald-600 text-white cursor-default'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
                  }`}
                >
                  {activeNetwork.id === item.id ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Active Network</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Load Network</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => {
                    loadPrebuiltNetwork(item.id);
                    onNavigate('builder');
                  }}
                  className="py-1.5 px-3 rounded-xl bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 text-xs font-medium"
                >
                  Inspect
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
