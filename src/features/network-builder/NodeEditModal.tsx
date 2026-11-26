import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Info, Check } from 'lucide-react';
import { BayesianNodeData, VariableState } from '../../types/bayesian';

interface NodeEditModalProps {
  node: BayesianNodeData | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (nodeId: string, updates: Partial<BayesianNodeData>) => void;
}

export const NodeEditModal: React.FC<NodeEditModalProps> = ({
  node,
  isOpen,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [label, setLabel] = useState('');
  const [description, setDescription] = useState('');
  const [states, setStates] = useState<VariableState[]>([]);
  const [newStateInput, setNewStateInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (node) {
      setName(node.name);
      setLabel(node.label || node.name);
      setDescription(node.description || '');
      setStates([...node.states]);
      setError(null);
    }
  }, [node]);

  if (!isOpen || !node) return null;

  const handleAddState = () => {
    const trimmed = newStateInput.trim();
    if (!trimmed) return;
    if (states.includes(trimmed)) {
      setError(`State "${trimmed}" already exists.`);
      return;
    }
    setStates([...states, trimmed]);
    setNewStateInput('');
    setError(null);
  };

  const handleRemoveState = (st: string) => {
    if (states.length <= 2) {
      setError('A Bayesian random variable must have at least 2 states.');
      return;
    }
    setStates(states.filter((s) => s !== st));
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Variable name cannot be empty.');
      return;
    }
    if (states.length < 2) {
      setError('Variable must have at least 2 discrete states.');
      return;
    }

    onSave(node.id, {
      name: name.trim(),
      label: label.trim() || name.trim(),
      description: description.trim(),
      states,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Edit Variable Properties
            </h3>
            <p className="text-xs text-slate-500">Configure name, label, and discrete states</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-400 text-xs font-medium">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Variable Identifier / Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g. Rain, Temperature, Disease"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Display Label
            </label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Human friendly description"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Description (Optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              placeholder="What does this random variable represent in the real world?"
            />
          </div>

          {/* States Editor */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Possible Discrete States (Minimum 2)
            </label>
            <div className="space-y-1.5 mb-2 max-h-36 overflow-y-auto">
              {states.map((st) => (
                <div
                  key={st}
                  className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  <span>{st}</span>
                  {states.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveState(st)}
                      className="p-1 rounded text-slate-400 hover:text-rose-600 transition-colors"
                      title={`Remove state "${st}"`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Add state input */}
            <div className="flex gap-2">
              <input
                type="text"
                value={newStateInput}
                onChange={(e) => setNewStateInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddState();
                  }
                }}
                className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Add state (e.g. Medium, High)"
              />
              <button
                type="button"
                onClick={handleAddState}
                className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-semibold text-xs hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-blue-50/60 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 text-[11px]">
            <Info className="w-4 h-4 shrink-0" />
            <span>
              Modifying states will automatically re-initialize or adjust the Conditional Probability Table (CPT).
            </span>
          </div>

          {/* Footer buttons */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-semibold shadow-md shadow-indigo-500/20 hover:from-blue-700 hover:to-indigo-700 flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
