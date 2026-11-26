import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import {
  TableProperties,
  Edit2,
  Trash2,
  Eye,
  CheckCircle,
  HelpCircle,
} from 'lucide-react';
import { BayesianNodeData, BayesianNodeType, VariableState } from '../../types/bayesian';

export interface BayesianNodeProps {
  id: string;
  data: {
    node: BayesianNodeData;
    distribution?: Record<VariableState, number>;
    isEvidence: boolean;
    observedState?: VariableState;
    hasCptError?: boolean;
    onEditNode: (node: BayesianNodeData) => void;
    onOpenCPT: (nodeId: string) => void;
    onDeleteNode: (nodeId: string) => void;
    onToggleEvidence: (nodeId: string, state: VariableState) => void;
  };
  selected?: boolean;
}

const TYPE_CONFIG: Record<
  BayesianNodeType,
  { label: string; badgeBg: string; border: string; headerBg: string }
> = {
  root: {
    label: 'Root Variable',
    badgeBg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300',
    border: 'border-emerald-300 dark:border-emerald-700/60',
    headerBg: 'bg-emerald-50/60 dark:bg-emerald-950/30',
  },
  intermediate: {
    label: 'Intermediate',
    badgeBg: 'bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300',
    border: 'border-blue-300 dark:border-blue-700/60',
    headerBg: 'bg-blue-50/60 dark:bg-blue-950/30',
  },
  leaf: {
    label: 'Leaf Variable',
    badgeBg: 'bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300',
    border: 'border-purple-300 dark:border-purple-700/60',
    headerBg: 'bg-purple-50/60 dark:bg-purple-950/30',
  },
};

export const BayesianNode = memo(({ id, data, selected }: BayesianNodeProps) => {
  const {
    node,
    distribution = {},
    isEvidence,
    observedState,
    hasCptError,
    onEditNode,
    onOpenCPT,
    onDeleteNode,
    onToggleEvidence,
  } = data;

  const typeMeta = TYPE_CONFIG[node.nodeType] || TYPE_CONFIG.intermediate;

  return (
    <div
      className={`relative min-w-[220px] max-w-[260px] rounded-2xl bg-white dark:bg-slate-900 border-2 transition-all shadow-md ${
        isEvidence
          ? 'border-amber-400 ring-2 ring-amber-400/30 shadow-amber-500/10'
          : selected
          ? 'border-indigo-600 ring-4 ring-indigo-500/20 shadow-lg'
          : typeMeta.border
      }`}
    >
      {/* Target Handle (Incoming arrows from Parents) */}
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3.5 !h-3.5 !bg-indigo-600 !border-2 !border-white dark:!border-slate-900 !-top-2"
      />

      {/* Header */}
      <div className={`p-3 rounded-t-2xl border-b border-slate-100 dark:border-slate-800/80 ${typeMeta.headerBg}`}>
        <div className="flex items-start justify-between gap-1">
          <div className="flex-1 min-w-0">
            <span
              className={`inline-block text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider mb-1 ${typeMeta.badgeBg}`}
            >
              {typeMeta.label}
            </span>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate" title={node.name}>
              {node.name}
            </h3>
          </div>

          {/* Quick Node Actions */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onOpenCPT(node.id);
              }}
              className="p-1 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Open CPT Table"
            >
              <TableProperties className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEditNode(node);
              }}
              className="p-1 rounded-md text-slate-400 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Edit Variable Properties"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDeleteNode(node.id);
              }}
              className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Delete Variable"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Evidence Status Badge */}
        {isEvidence && (
          <div className="mt-1.5 flex items-center justify-between py-0.5 px-2 rounded-md bg-amber-100 dark:bg-amber-950/70 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300 text-[10px] font-bold">
            <span className="flex items-center gap-1">
              <Eye className="w-3 h-3 text-amber-600" />
              <span>Evidence: {observedState}</span>
            </span>
            <span className="text-[9px] uppercase tracking-wider">100% Fixed</span>
          </div>
        )}

        {hasCptError && (
          <div className="mt-1 text-[10px] text-rose-600 font-semibold flex items-center gap-1">
            <HelpCircle className="w-3 h-3 shrink-0" />
            <span>CPT requires validation</span>
          </div>
        )}
      </div>

      {/* State Probabilities List */}
      <div className="p-3 space-y-2">
        {node.states.map((st) => {
          const prob = distribution[st] ?? 0;
          const percentage = (prob * 100).toFixed(1);
          const isSelectedEvidence = isEvidence && observedState === st;

          return (
            <div
              key={st}
              onClick={(e) => {
                e.stopPropagation();
                onToggleEvidence(node.id, st);
              }}
              className={`group cursor-pointer rounded-xl p-1.5 transition-all ${
                isSelectedEvidence
                  ? 'bg-amber-50 dark:bg-amber-950/40 ring-1 ring-amber-400'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
              }`}
              title={`Click to toggle evidence for state "${st}"`}
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                  {isSelectedEvidence && <CheckCircle className="w-3 h-3 text-amber-600" />}
                  <span>{st}</span>
                </span>
                <span className="font-mono text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                  {percentage}%
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isSelectedEvidence
                      ? 'bg-amber-500'
                      : 'bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500'
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Source Handle (Outgoing arrows to Children) */}
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-3.5 !h-3.5 !bg-indigo-600 !border-2 !border-white dark:!border-slate-900 !-bottom-2"
      />
    </div>
  );
});

BayesianNode.displayName = 'BayesianNode';
