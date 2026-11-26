import React, { useState, useMemo } from 'react';
import {
  TableProperties,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  RotateCcw,
  Sliders,
  HelpCircle,
  Percent,
  Check,
} from 'lucide-react';
import { useBayesian } from '../../context/BayesianContext';
import {
  generateParentCombinations,
  validateNodeCPT,
  normalizeRow,
  parseParentComboKey,
} from '../../lib/probability/cptUtils';
import { BayesianNodeData, VariableState } from '../../types/bayesian';

interface CPTEditorProps {
  initialSelectedNodeId?: string;
}

export const CPTEditor: React.FC<CPTEditorProps> = ({ initialSelectedNodeId }) => {
  const { activeNetwork, updateCPT, cptValidationErrors } = useBayesian();

  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    initialSelectedNodeId || activeNetwork.nodes[0]?.id || ''
  );

  const selectedNode = useMemo(() => {
    return activeNetwork.nodes.find((n) => n.id === selectedNodeId) || activeNetwork.nodes[0];
  }, [activeNetwork.nodes, selectedNodeId]);

  const nodesMap = useMemo(() => {
    return new Map<string, BayesianNodeData>(activeNetwork.nodes.map((n) => [n.id, n]));
  }, [activeNetwork.nodes]);

  // Generate parent state combinations
  const parentCombos = useMemo(() => {
    if (!selectedNode) return [];
    return generateParentCombinations(selectedNode.parents, nodesMap);
  }, [selectedNode, nodesMap]);

  // Validate CPT
  const validation = useMemo(() => {
    if (!selectedNode) return { isValid: true, rowErrors: {} };
    return validateNodeCPT(selectedNode);
  }, [selectedNode]);

  if (!selectedNode) {
    return (
      <div className="p-8 text-center text-slate-500">
        <p>No variables found in this network. Please add variables in the Network Builder.</p>
      </div>
    );
  }

  // Handle cell value change
  const handleProbChange = (comboKey: string, state: VariableState, rawValue: string) => {
    const val = parseFloat(rawValue);
    const safeVal = isNaN(val) ? 0 : Math.max(0, Math.min(1, val));

    const updated = {
      ...(selectedNode.cpt || {}),
      [comboKey]: {
        ...(selectedNode.cpt?.[comboKey] || {}),
        [state]: safeVal,
      },
    };

    updateCPT(selectedNode.id, updated);
  };

  // Normalize single row
  const handleNormalizeRow = (comboKey: string) => {
    const currentRow = selectedNode.cpt?.[comboKey] || {};
    const normalized = normalizeRow(currentRow);

    updateCPT(selectedNode.id, {
      ...(selectedNode.cpt || {}),
      [comboKey]: normalized,
    });
  };

  // Uniform row
  const handleUniformRow = (comboKey: string) => {
    const uniformVal = 1 / selectedNode.states.length;
    const uniformDist: Record<VariableState, number> = {};
    for (const st of selectedNode.states) {
      uniformDist[st] = uniformVal;
    }

    updateCPT(selectedNode.id, {
      ...(selectedNode.cpt || {}),
      [comboKey]: uniformDist,
    });
  };

  // Normalize entire table
  const handleNormalizeAll = () => {
    const nextCPT: Record<string, Record<VariableState, number>> = {};
    for (const combo of parentCombos) {
      const row = selectedNode.cpt?.[combo.key] || {};
      nextCPT[combo.key] = normalizeRow(row);
    }
    updateCPT(selectedNode.id, nextCPT);
  };

  // Uniform entire table
  const handleUniformAll = () => {
    const uniformVal = 1 / selectedNode.states.length;
    const nextCPT: Record<string, Record<VariableState, number>> = {};
    for (const combo of parentCombos) {
      const row: Record<VariableState, number> = {};
      for (const st of selectedNode.states) {
        row[st] = uniformVal;
      }
      nextCPT[combo.key] = row;
    }
    updateCPT(selectedNode.id, nextCPT);
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Banner & Variable Selector */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <TableProperties className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Conditional Probability Table (CPT) Editor
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Define the conditional distribution P({selectedNode.name} | Parents) for every combination of parent states.
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleNormalizeAll}
            className="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-indigo-200 dark:border-indigo-900/50"
            title="Scale all rows so they sum to 1.0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Normalize All Rows</span>
          </button>

          <button
            onClick={handleUniformAll}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            title="Reset all rows to uniform probabilities"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Uniform</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left: Variable List */}
        <div className="lg:col-span-1 space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
            Select Variable
          </h3>
          <div className="space-y-1.5">
            {activeNetwork.nodes.map((node) => {
              const isSelected = node.id === selectedNode.id;
              const hasError = cptValidationErrors[node.id];
              const parentCount = node.parents.length;

              return (
                <button
                  key={node.id}
                  onClick={() => setSelectedNodeId(node.id)}
                  className={`w-full p-3 rounded-2xl text-left transition-all border ${
                    isSelected
                      ? 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-300 dark:border-blue-700 text-blue-900 dark:text-blue-100 shadow-xs'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-sm truncate">{node.name}</span>
                    {hasError ? (
                      <span className="p-1 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-600" title="CPT does not sum to 1.0">
                        <AlertTriangle className="w-3 h-3" />
                      </span>
                    ) : (
                      <span className="p-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600" title="Valid CPT">
                        <CheckCircle2 className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <span>{node.states.length} states</span>
                    <span>•</span>
                    <span>
                      {parentCount === 0
                        ? 'Root (0 parents)'
                        : `${parentCount} parent${parentCount > 1 ? 's' : ''}`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: CPT Table */}
        <div className="lg:col-span-3 space-y-4">
          {/* Selected Variable Overview */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  CPT for: <span className="text-indigo-600 dark:text-indigo-400">{selectedNode.name}</span>
                </h3>
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium">
                  {selectedNode.nodeType.toUpperCase()}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {selectedNode.parents.length === 0
                  ? 'Unconditional Prior Distribution P(' + selectedNode.name + ')'
                  : `Conditioned on: ${selectedNode.parents
                      .map((pId) => nodesMap.get(pId)?.name || pId)
                      .join(', ')}`}
              </p>
            </div>

            {/* Overall status */}
            <div
              className={`flex items-center gap-1.5 py-1.5 px-3 rounded-xl text-xs font-semibold ${
                validation.isValid
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50'
                  : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50'
              }`}
            >
              {validation.isValid ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>All rows valid (sum to 1.0)</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  <span>Validation errors detected</span>
                </>
              )}
            </div>
          </div>

          {/* Table Container */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                {/* Table Header */}
                <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    {selectedNode.parents.length > 0 &&
                      selectedNode.parents.map((pId) => {
                        const pNode = nodesMap.get(pId);
                        return (
                          <th key={pId} className="px-4 py-3 border-r border-slate-200 dark:border-slate-800">
                            Parent: {pNode?.name || pId}
                          </th>
                        );
                      })}
                    {selectedNode.states.map((st) => (
                      <th key={st} className="px-4 py-3 min-w-[110px]">
                        P({selectedNode.name} = {st})
                      </th>
                    ))}
                    <th className="px-4 py-3 text-center min-w-[90px]">Row Sum</th>
                    <th className="px-4 py-3 text-right">Row Actions</th>
                  </tr>
                </thead>

                {/* Table Body */}
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {parentCombos.map((combo) => {
                    const rowData = selectedNode.cpt?.[combo.key] || {};
                    const parentAssignments = parseParentComboKey(combo.key);

                    // Compute current row sum
                    const rowSum = selectedNode.states.reduce(
                      (acc, st) => acc + (rowData[st] ?? 0),
                      0
                    );
                    const isRowValid = Math.abs(rowSum - 1.0) <= 0.001;

                    return (
                      <tr
                        key={combo.key}
                        className={`hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors ${
                          !isRowValid ? 'bg-rose-50/20 dark:bg-rose-950/10' : ''
                        }`}
                      >
                        {/* Parent columns */}
                        {selectedNode.parents.length > 0 &&
                          selectedNode.parents.map((pId) => (
                            <td
                              key={pId}
                              className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-200 border-r border-slate-100 dark:border-slate-800"
                            >
                              <span className="px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                                {parentAssignments[pId] || '—'}
                              </span>
                            </td>
                          ))}

                        {/* State probability inputs */}
                        {selectedNode.states.map((st) => {
                          const val = rowData[st] ?? 0;
                          return (
                            <td key={st} className="px-4 py-2.5">
                              <div className="relative flex items-center">
                                <input
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  max="1"
                                  value={val}
                                  onChange={(e) =>
                                    handleProbChange(combo.key, st, e.target.value)
                                  }
                                  className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                              </div>
                            </td>
                          );
                        })}

                        {/* Row sum indicator */}
                        <td className="px-4 py-2.5 text-center font-mono font-bold">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-md text-[11px] ${
                              isRowValid
                                ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300'
                                : 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300'
                            }`}
                          >
                            {rowSum.toFixed(3)}
                          </span>
                        </td>

                        {/* Row Actions */}
                        <td className="px-4 py-2.5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleNormalizeRow(combo.key)}
                              className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 text-[11px] font-semibold transition-colors"
                              title="Normalize row to sum to 1.0"
                            >
                              Normalize
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUniformRow(combo.key)}
                              className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 text-[11px] transition-colors"
                              title="Equal probabilities"
                            >
                              Uniform
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
