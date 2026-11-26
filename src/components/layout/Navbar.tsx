import React, { useState } from 'react';
import {
  Sun,
  Moon,
  Network,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  Sparkles,
  RotateCcw,
  Menu,
  Eye,
  SlidersHorizontal,
} from 'lucide-react';
import { useBayesian } from '../../context/BayesianContext';
import { PREBUILT_NETWORKS } from '../../data/prebuiltNetworks';
import { ActiveTab } from './Sidebar';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onOpenMobileMenu: () => void;
}

const TAB_TITLES: Record<ActiveTab, { title: string; subtitle: string }> = {
  dashboard: { title: 'Dashboard Overview', subtitle: 'Real-time metrics, active model stats & quick shortcuts' },
  builder: { title: 'Interactive Network Builder', subtitle: 'Visual DAG editor with directed edges & cycle validation' },
  cpt: { title: 'Conditional Probability Table (CPT)', subtitle: 'Define and validate probability distributions' },
  inference: { title: 'Exact Bayesian Inference', subtitle: 'Variable elimination engine & step-by-step mathematical trace' },
  evidence: { title: 'Evidence Observation Panel', subtitle: 'Condition variables and observe belief propagation' },
  probability: { title: 'Probability Analysis & Charts', subtitle: 'Interactive distributions, marginals & sensitivity shifts' },
  scenarios: { title: 'Scenario Simulator', subtitle: 'Side-by-side comparative analysis under different evidence' },
  'network-analysis': { title: 'Network Structure Analysis', subtitle: 'DAG validation, Markov blankets & d-separation' },
  learning: { title: 'Bayesian Learning Center', subtitle: 'Educational tutorials, formulas and worked examples' },
  quiz: { title: 'Interactive Quiz & Practice', subtitle: 'Test your probabilistic reasoning and Bayes knowledge' },
  reports: { title: 'Reports & Data Export', subtitle: 'Diagnostic probability summaries, JSON & CSV export' },
  settings: { title: 'Application Settings', subtitle: 'Preferences, calculation precision & theme controls' },
};

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onTabChange, onOpenMobileMenu }) => {
  const {
    activeNetwork,
    evidence,
    loadPrebuiltNetwork,
    clearEvidence,
    dagValidation,
    settings,
    updateSettings,
  } = useBayesian();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const evidenceCount = Object.keys(evidence).length;

  const currentInfo = TAB_TITLES[activeTab] || {
    title: 'Bayesian Network System',
    subtitle: 'Probabilistic Reasoning Engine',
  };

  const toggleTheme = () => {
    updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
  };

  return (
    <header className="sticky top-0 z-20 h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 md:px-6 flex items-center justify-between">
      {/* Left: Mobile trigger & Page Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="md:hidden p-2 rounded-lg text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h1 className="text-base md:text-lg font-bold text-slate-900 dark:text-white leading-tight">
            {currentInfo.title}
          </h1>
          <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400">
            {currentInfo.subtitle}
          </p>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Network Selector Dropdown */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 transition-colors shadow-sm"
          >
            <Network className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span className="max-w-[120px] sm:max-w-[160px] truncate">{activeNetwork.name}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {dropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setDropdownOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl z-50 p-2 space-y-1 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Prebuilt Example Models
                  </p>
                </div>
                <div className="max-h-72 overflow-y-auto space-y-1">
                  {PREBUILT_NETWORKS.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        loadPrebuiltNetwork(item.id);
                        setDropdownOpen(false);
                      }}
                      className={`w-full text-left p-2.5 rounded-xl transition-all flex flex-col gap-0.5 ${
                        activeNetwork.id === item.id
                          ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-semibold'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold">{item.network.name}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500">
                          {item.network.nodes.length} vars
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 dark:text-slate-500 truncate">
                        {item.category}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Evidence Status Badge with Quick Clear */}
        {evidenceCount > 0 ? (
          <div className="flex items-center gap-1.5 py-1 px-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 text-amber-700 dark:text-amber-400 text-xs font-medium">
            <Eye className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="hidden sm:inline font-semibold">
              {evidenceCount} Evidence
            </span>
            <span className="sm:hidden font-semibold">{evidenceCount}</span>
            <button
              onClick={clearEvidence}
              className="ml-1 p-0.5 rounded hover:bg-amber-200/60 dark:hover:bg-amber-800/40 transition-colors"
              title="Clear all observed evidence"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <div className="hidden lg:flex items-center gap-1.5 py-1 px-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-slate-400"></span>
            <span>No Evidence</span>
          </div>
        )}

        {/* DAG Validation Badge */}
        <div
          className={`hidden sm:flex items-center gap-1.5 py-1 px-2.5 rounded-xl text-xs font-medium ${
            dagValidation.isValid
              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50'
              : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50'
          }`}
          title={dagValidation.isValid ? 'Valid DAG structure' : dagValidation.errors.join('; ')}
        >
          {dagValidation.isValid ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Valid DAG</span>
            </>
          ) : (
            <>
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
              <span>Cycle Detected</span>
            </>
          )}
        </div>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
          title={settings.theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {settings.theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-slate-600" />
          )}
        </button>

        {/* Quick Settings Shortcut */}
        <button
          onClick={() => onTabChange('settings')}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Open Settings"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
