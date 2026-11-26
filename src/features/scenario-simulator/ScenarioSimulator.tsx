import React, { useState } from 'react';
import {
  GitCompare,
  Plus,
  Trash2,
  Bookmark,
  RotateCcw,
  Sparkles,
  ArrowRight,
  Eye,
  Check,
} from 'lucide-react';
import { useBayesian } from '../../context/BayesianContext';
import { Scenario } from '../../types/bayesian';
import { computeExactBeliefs } from '../../lib/probability/exactInference';

export const ScenarioSimulator: React.FC = () => {
  const {
    activeNetwork,
    evidence,
    beliefs,
    scenarios,
    saveScenario,
    deleteScenario,
    applyScenarioPreset,
    settings,
  } = useBayesian();

  const [newScenarioName, setNewScenarioName] = useState('');
  const [newScenarioDesc, setNewScenarioDesc] = useState('');
  const [selectedScenariosToCompare, setSelectedScenariosToCompare] = useState<string[]>([]);

  const handleSaveCurrent = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newScenarioName.trim() || `Scenario ${scenarios.length + 1}`;
    saveScenario(name, newScenarioDesc.trim());
    setNewScenarioName('');
    setNewScenarioDesc('');
  };

  // Toggle scenario selection for comparison
  const toggleSelectScenario = (id: string) => {
    if (selectedScenariosToCompare.includes(id)) {
      setSelectedScenariosToCompare(selectedScenariosToCompare.filter((s) => s !== id));
    } else {
      if (selectedScenariosToCompare.length >= 3) {
        alert('You can compare at most 3 scenarios side by side.');
        return;
      }
      setSelectedScenariosToCompare([...selectedScenariosToCompare, id]);
    }
  };

  // Build active comparison scenarios
  // Default to comparing the current state + any selected saved scenarios
  const comparisonList: { name: string; evidence: Record<string, string>; beliefs: any }[] = [
    {
      name: 'Current Live Network',
      evidence: { ...evidence },
      beliefs: { ...beliefs },
    },
    ...scenarios
      .filter((s) => selectedScenariosToCompare.includes(s.id))
      .map((s) => ({
        name: s.name,
        evidence: s.evidence,
        beliefs: s.beliefs,
      })),
  ];

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <GitCompare className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Scenario Simulator & Sensitivity Comparator
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Save snapshot configurations, test "what-if" hypotheses, and compare belief distributions side-by-side.
          </p>
        </div>

        {/* Save Current Snapshot Form */}
        <form onSubmit={handleSaveCurrent} className="flex items-center gap-2 flex-wrap">
          <input
            type="text"
            value={newScenarioName}
            onChange={(e) => setNewScenarioName(e.target.value)}
            placeholder="Scenario Name (e.g. Rain Alarm)"
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 w-44 sm:w-56"
          />
          <button
            type="submit"
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-semibold shadow-sm flex items-center gap-1.5 transition-all"
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Save Snapshot</span>
          </button>
        </form>
      </div>

      {/* Saved Scenarios List */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Saved Scenarios ({scenarios.length}) — Select up to 2 to compare with Current Live State
        </h3>

        {scenarios.length === 0 ? (
          <div className="p-6 text-center text-slate-400 text-xs border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
            No scenarios saved yet. Condition variables with evidence and click "Save Snapshot" above to create scenarios.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {scenarios.map((s) => {
              const isSelected = selectedScenariosToCompare.includes(s.id);
              const evCount = Object.keys(s.evidence).length;

              return (
                <div
                  key={s.id}
                  className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                    isSelected
                      ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-300 dark:border-indigo-700 ring-2 ring-indigo-500/20'
                      : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200 truncate">
                        {s.name}
                      </h4>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                        {evCount} evidence
                      </span>
                    </div>

                    {s.description && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2 line-clamp-1">
                        {s.description}
                      </p>
                    )}

                    {/* Evidence summary */}
                    <div className="flex flex-wrap gap-1 mb-3">
                      {evCount === 0 ? (
                        <span className="text-[10px] text-slate-400 italic">No evidence (Prior)</span>
                      ) : (
                        Object.entries(s.evidence).map(([id, st]) => {
                          const n = activeNetwork.nodes.find((x) => x.id === id);
                          return (
                            <span
                              key={id}
                              className="text-[10px] px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-mono"
                            >
                              {n?.name || id}: {st}
                            </span>
                          );
                        })
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-200/60 dark:border-slate-800">
                    <button
                      onClick={() => toggleSelectScenario(s.id)}
                      className={`flex-1 py-1 px-2 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1 ${
                        isSelected
                          ? 'bg-indigo-600 text-white'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {isSelected ? <Check className="w-3 h-3" /> : <GitCompare className="w-3 h-3" />}
                      <span>{isSelected ? 'Comparing' : 'Compare'}</span>
                    </button>

                    <button
                      onClick={() => applyScenarioPreset(s.evidence)}
                      className="py-1 px-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 text-xs font-medium"
                      title="Load this scenario into live canvas"
                    >
                      Apply
                    </button>

                    <button
                      onClick={() => deleteScenario(s.id)}
                      className="p-1 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                      title="Delete Scenario"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Side-by-Side Comparison Table */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Side-by-Side Belief Distribution Comparison
          </h3>
          <p className="text-xs text-slate-500">
            Comparing {comparisonList.length} scenario{comparisonList.length > 1 ? 's' : ''} across all network variables.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-semibold uppercase text-[11px]">
              <tr>
                <th className="px-4 py-3">Variable & State</th>
                {comparisonList.map((col, idx) => (
                  <th key={idx} className="px-4 py-3 min-w-[160px]">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                      <span className="font-bold">{col.name}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {activeNetwork.nodes.map((node) => {
                return (
                  <React.Fragment key={node.id}>
                    <tr className="bg-slate-50/50 dark:bg-slate-800/20 font-bold text-slate-900 dark:text-white">
                      <td colSpan={comparisonList.length + 1} className="px-4 py-2 text-xs">
                        {node.name} ({node.nodeType})
                      </td>
                    </tr>

                    {node.states.map((st) => (
                      <tr key={`${node.id}_${st}`} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-2.5 font-medium text-slate-700 dark:text-slate-300 pl-8">
                          {st}
                        </td>

                        {comparisonList.map((col, idx) => {
                          const dist = col.beliefs[node.id]?.states || {};
                          const p = (dist[st] ?? 0) * 100;
                          const isEv = col.evidence[node.id] === st;

                          return (
                            <td key={idx} className="px-4 py-2.5 font-mono">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`text-xs font-bold ${
                                    isEv
                                      ? 'text-amber-600 dark:text-amber-400'
                                      : 'text-indigo-600 dark:text-indigo-400'
                                  }`}
                                >
                                  {p.toFixed(1)}%
                                </span>
                                {isEv && (
                                  <span className="text-[9px] uppercase font-bold px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                                    Fixed
                                  </span>
                                )}
                              </div>
                              {/* Mini progress */}
                              <div className="w-24 h-1 rounded-full bg-slate-100 dark:bg-slate-800 mt-1 overflow-hidden">
                                <div
                                  className="h-full bg-indigo-500 rounded-full"
                                  style={{ width: `${p.toFixed(0)}%` }}
                                />
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
