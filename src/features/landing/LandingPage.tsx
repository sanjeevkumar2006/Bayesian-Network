import React, { useState } from 'react';
import {
  Network,
  Sparkles,
  ArrowRight,
  Calculator,
  TableProperties,
  Eye,
  GitCompare,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Activity,
  CloudRain,
  ShieldCheck,
  GraduationCap,
  Layers,
} from 'lucide-react';
import { PREBUILT_NETWORKS } from '../../data/prebuiltNetworks';

interface LandingPageProps {
  onGetStarted: () => void;
  onExploreExamples: () => void;
  onOpenLearning: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onGetStarted,
  onExploreExamples,
  onOpenLearning,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const faqs = [
    {
      q: 'What makes a Bayesian Network different from traditional machine learning black-box models?',
      a: 'Bayesian Networks are fully interpretable probabilistic graphical models. Unlike deep neural networks that output unexplainable predictions, a Bayesian Network explicitly encodes causal relationships and conditional independencies. You can inspect every conditional probability table, perform bidirectional inference (diagnostic and predictive reasoning), and explain exactly why beliefs changed when evidence was observed.',
    },
    {
      q: 'Does this platform perform real mathematical probability calculations or are results simulated?',
      a: 'This application implements a genuinely functional, independent exact Bayesian inference engine using Variable Elimination and joint factorization. All probabilities, marginals, and posteriors are calculated dynamically from your actual graph topology and CPT inputs—with zero hardcoded or fake answers.',
    },
    {
      q: 'What is "explaining away" in Bayesian reasoning?',
      a: 'Explaining away (intercausal reasoning) occurs in a collider structure (common effect) A → C ← B. When the common effect C is observed, causes A and B become conditionally dependent. If we then learn that cause A is true, it provides a sufficient explanation for C, which drastically reduces our probability belief in alternative cause B.',
    },
    {
      q: 'Can I create networks with more than two parents per node?',
      a: 'Yes! The network builder and CPT editor fully support multi-parent nodes. The CPT table automatically generates the complete Cartesian product of all parent states with full probability row validation and normalization tools.',
    },
    {
      q: 'How does DAG validation prevent cycles?',
      a: 'Every time a directed dependency edge is created, our validation engine checks topological reachability using depth-first search and Kahn’s algorithm. If adding an edge would create a cycle or self-loop, the connection is safely blocked with a clear explanatory alert.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white flex flex-col">
      {/* Top Navigation */}
      <nav className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-40 px-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
            <Network className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-base bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Bayesian-Network
            </span>
            <span className="hidden sm:inline-block text-[10px] ml-2 px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400 font-semibold uppercase tracking-wider">
              Probabilistic AI
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenLearning}
            className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600 transition-colors px-3 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Learning Center
          </button>
          <button
            onClick={onGetStarted}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-500/20 transition-all flex items-center gap-1.5"
          >
            <span>Launch App</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative px-6 py-16 sm:py-24 max-w-6xl mx-auto text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-900/60 text-indigo-700 dark:text-indigo-300 text-xs font-semibold animate-in fade-in duration-300">
          <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          <span>Interactive Probabilistic Reasoning & Decision Support System</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-tight">
          Understand Uncertainty.{' '}
          <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Discover Probabilities.
          </span>
        </h1>

        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Create, visualize, and experiment with Bayesian Networks. Condition observed evidence and watch beliefs propagate mathematically in real-time with genuine exact Bayesian inference.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
          <button
            onClick={onGetStarted}
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold text-sm shadow-xl shadow-indigo-500/25 transition-all flex items-center gap-2 group"
          >
            <span>Get Started</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            onClick={onExploreExamples}
            className="px-6 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-sm shadow-xs transition-all flex items-center gap-2"
          >
            <span>Explore Prebuilt Examples</span>
          </button>
        </div>

        {/* Mini Preview Graphic */}
        <div className="pt-10 max-w-4xl mx-auto">
          <div className="p-4 sm:p-6 rounded-3xl bg-gradient-to-b from-white to-slate-50 dark:from-slate-900 dark:to-slate-950 border border-slate-200 dark:border-slate-800 shadow-2xl">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
              <div className="p-4 rounded-2xl bg-blue-50/50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900">
                <span className="text-[10px] font-bold uppercase text-blue-600 dark:text-blue-400">
                  Root Cause
                </span>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white mt-1">
                  Cloudy / Rain
                </h4>
                <div className="mt-2 space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>Rain = Yes</span>
                    <span className="font-bold font-mono">20.0%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-blue-200 dark:bg-blue-900 overflow-hidden">
                    <div className="w-1/5 h-full bg-blue-600 rounded-full" />
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900">
                <span className="text-[10px] font-bold uppercase text-purple-600 dark:text-purple-400">
                  Alternative Cause
                </span>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white mt-1">
                  Sprinkler On
                </h4>
                <div className="mt-2 space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>Sprinkler = On</span>
                    <span className="font-bold font-mono">30.0%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-purple-200 dark:bg-purple-900 overflow-hidden">
                    <div className="w-[30%] h-full bg-purple-600 rounded-full" />
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase text-amber-600 dark:text-amber-400">
                    Observed Evidence
                  </span>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-200 dark:bg-amber-900 text-amber-800 dark:text-amber-200">
                    Active
                  </span>
                </div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white mt-1">
                  Wet Grass = Yes
                </h4>
                <p className="text-[11px] text-amber-800/80 dark:text-amber-300/80 mt-1">
                  Belief in Rain surges from 20% to 44.2% via Bayes' rule!
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Platform Features Grid */}
      <section className="px-6 py-16 max-w-6xl mx-auto space-y-10">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Platform Capabilities
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Engineered for Education, Research & Decision Support
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Network className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Visual Directed Acyclic Graph Editor
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Drag-and-drop nodes, connect directed causal edges, auto-layout graphs with Dagre, and rely on real-time cycle prevention to ensure valid DAG topologies.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Calculator className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Exact Variable Elimination Engine
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Real mathematical calculation engine computing exact marginals, conditionals, and joint probabilities—with zero hardcoded mock values.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <TableProperties className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Multi-Parent CPT Editor
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Full Cartesian product tables for complex multi-parent dependencies with row-sum validation, auto-normalize, and uniform presets.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Eye className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Live Evidence Propagation
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Observe evidence across any number of nodes and immediately watch beliefs update downstream and upstream across the network.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <GitCompare className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Scenario Simulator
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Save snapshots of different evidence hypotheses and compare posterior probability beliefs side-by-side.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Educational Trace & Practice
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Step-by-step mathematical derivations with Bayes' rule expansions, textbook chapters, and multi-tier interactive quizzes.
            </p>
          </div>
        </div>
      </section>

      {/* How Bayesian Networks Work */}
      <section className="px-6 py-16 bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Foundational Principles
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              How Bayesian Networks Model Probabilistic Truth
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-2">
              <span className="w-8 h-8 rounded-full bg-blue-600 text-white font-bold text-sm flex items-center justify-center">
                1
              </span>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                DAG Architecture
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Represents random variables as vertices and direct causal dependencies as directed arrows without closed cycles.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-2">
              <span className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold text-sm flex items-center justify-center">
                2
              </span>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                Conditional Tables (CPT)
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Stores local probability parameters P(X | Parents(X)). Exploits independence to save exponential parameters.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-2">
              <span className="w-8 h-8 rounded-full bg-purple-600 text-white font-bold text-sm flex items-center justify-center">
                3
              </span>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                Joint Factorization
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Full joint distribution factors as the product of each variable given its parents: ∏ P(Xi | Parents(Xi)).
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-2">
              <span className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold text-sm flex items-center justify-center">
                4
              </span>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                Evidence Propagation
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Conditioning on observed facts calculates normalized posterior beliefs P(Query | Evidence) across the graph.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Real-World Applications */}
      <section className="px-6 py-16 max-w-6xl mx-auto space-y-10">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Practical Applications
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Where Bayesian Networks Drive Decisions
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
            <Activity className="w-6 h-6 text-rose-500" />
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">
              Medical Diagnostics
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Evaluating disease likelihoods under partial lab results and non-specific symptoms.
            </p>
          </div>

          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
            <Cpu className="w-6 h-6 text-indigo-500" />
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">
              Predictive Maintenance
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Connecting sensor temperature, vibration, and hours to prevent factory machinery failures.
            </p>
          </div>

          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
            <CloudRain className="w-6 h-6 text-blue-500" />
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">
              Meteorology & Climate
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Modeling complex atmospheric interactions between pressure, humidity, and precipitation.
            </p>
          </div>

          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
            <ShieldCheck className="w-6 h-6 text-emerald-500" />
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">
              Autonomous Robotics
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Sensor fusion and real-time state estimation under uncertainty and lidar noise.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="px-6 py-16 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Got Questions?
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full p-4 text-left font-bold text-xs sm:text-sm text-slate-900 dark:text-white bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between gap-3"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="p-4 text-xs text-slate-600 dark:text-slate-400 leading-relaxed bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-8 px-6 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 space-y-2">
        <div className="flex items-center justify-center gap-2">
          <Network className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span className="font-bold text-slate-700 dark:text-slate-300">
            Bayesian-Network
          </span>
          <span>•</span>
          <span>Understand Uncertainty. Discover Probabilities.</span>
        </div>
        <p className="text-[11px] text-slate-400">
          Educational Probabilistic Reasoning & Decision Support System • Built with React, TypeScript & React Flow
        </p>
      </footer>
    </div>
  );
};
