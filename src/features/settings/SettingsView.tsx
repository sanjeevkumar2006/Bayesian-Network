import React, { useState } from 'react';
import {
  Settings,
  Sun,
  Moon,
  Hash,
  Sparkles,
  RotateCcw,
  Trash2,
  Check,
  Grid,
  Info,
} from 'lucide-react';
import { useBayesian } from '../../context/BayesianContext';

export const SettingsView: React.FC = () => {
  const {
    settings,
    updateSettings,
    resetToDefaultNetwork,
    clearEvidence,
  } = useBayesian();

  const [notification, setNotification] = useState<string | null>(null);

  const notify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleClearLocalStorage = () => {
    if (
      window.confirm(
        'Are you sure you want to clear all locally saved networks, evidence, and custom scenarios? This will reset the workspace to initial defaults.'
      )
    ) {
      localStorage.clear();
      resetToDefaultNetwork();
      clearEvidence();
      notify('Local storage cleared. Reset to default state.');
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-6">
      {/* Banner */}
      <div className="flex items-center justify-between p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              <Settings className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Application Settings & Preferences
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Configure visual theme, numeric calculation precision, and local data persistence.
          </p>
        </div>

        {notification && (
          <div className="px-3.5 py-1.5 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-1.5 animate-in fade-in">
            <Check className="w-3.5 h-3.5" />
            <span>{notification}</span>
          </div>
        )}
      </div>

      <div className="space-y-4">
        {/* Visual Appearance & Theme */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Visual Appearance & Theme
            </h3>
            <p className="text-xs text-slate-500">
              Switch between Light Mode and Dark Mode interface styles.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => updateSettings({ theme: 'light' })}
              className={`flex-1 p-4 rounded-2xl border transition-all flex items-center gap-3 ${
                settings.theme === 'light'
                  ? 'bg-blue-50/80 border-blue-500 text-blue-900 ring-2 ring-blue-500/20'
                  : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
              }`}
            >
              <Sun className="w-5 h-5 text-amber-500 shrink-0" />
              <div className="text-left">
                <span className="font-bold text-xs block">Light Theme</span>
                <span className="text-[11px] text-slate-400">Clean light blue & white palette</span>
              </div>
            </button>

            <button
              onClick={() => updateSettings({ theme: 'dark' })}
              className={`flex-1 p-4 rounded-2xl border transition-all flex items-center gap-3 ${
                settings.theme === 'dark'
                  ? 'bg-indigo-950/60 border-indigo-500 text-indigo-100 ring-2 ring-indigo-500/20'
                  : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
              }`}
            >
              <Moon className="w-5 h-5 text-indigo-400 shrink-0" />
              <div className="text-left">
                <span className="font-bold text-xs block">Dark Theme</span>
                <span className="text-[11px] text-slate-400">Deep slate & vibrant accents</span>
              </div>
            </button>
          </div>
        </div>

        {/* Calculation & Precision Preferences */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Probability Display Precision
            </h3>
            <p className="text-xs text-slate-500">
              Select the number of decimal places for displaying probability percentages.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {[2, 3, 4, 5].map((prec) => (
              <button
                key={prec}
                onClick={() => {
                  updateSettings({ precision: prec });
                  notify(`Precision set to ${prec} decimal places.`);
                }}
                className={`flex-1 py-2.5 rounded-xl border text-xs font-bold transition-all ${
                  settings.precision === prec
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                }`}
              >
                {prec} Decimals (e.g. {(0.442436 * 100).toFixed(prec)}%)
              </button>
            ))}
          </div>

          {/* Grid Toggle */}
          <div className="pt-2 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                Network Canvas Background Grid
              </span>
              <span className="text-[11px] text-slate-400">
                Display subtle dot grid on React Flow graph editor
              </span>
            </div>

            <button
              onClick={() => updateSettings({ showGrid: !settings.showGrid })}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                settings.showGrid
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              {settings.showGrid ? 'Enabled' : 'Disabled'}
            </button>
          </div>
        </div>

        {/* Data Management & Resets */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Data Management & Workspace Resets
            </h3>
            <p className="text-xs text-slate-500">
              Manage cached graphs, evidence state, and custom projects.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={() => {
                resetToDefaultNetwork();
                notify('Active network reset to textbook Rain & Wet Grass example.');
              }}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Default Network (Rain & Wet Grass)</span>
            </button>

            <button
              onClick={handleClearLocalStorage}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-900/60 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Local Storage Cache</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
