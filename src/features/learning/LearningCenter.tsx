import React, { useState } from 'react';
import {
  BookOpen,
  Sparkles,
  Network,
  Sigma,
  TableProperties,
  Split,
  Calculator,
  Compass,
  ArrowRight,
  CheckCircle,
} from 'lucide-react';

interface LearningModule {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  sections: {
    heading: string;
    content: string;
    formula?: string;
    example?: string;
  }[];
}

const LEARNING_MODULES: LearningModule[] = [
  {
    id: 'intro',
    title: '1. What is a Bayesian Network?',
    subtitle: 'Representation of probabilistic knowledge using Directed Acyclic Graphs',
    icon: Network,
    sections: [
      {
        heading: 'Definition & Intuition',
        content:
          'A Bayesian Network (also called a belief network or causal network) is a probabilistic graphical model that represents a set of random variables and their conditional dependencies via a Directed Acyclic Graph (DAG). Nodes represent random variables (discrete or continuous), and directed edges represent direct probabilistic or causal influences.',
        formula: 'G = (V, E) \\quad \\text{where } V \\text{ are variables and } E \\text{ are directed acyclic edges}',
        example:
          'In a medical model, the presence of Flu (parent) directly influences whether a patient exhibits Fever and Cough (children).',
      },
      {
        heading: 'Why Graphical Models?',
        content:
          'Without a graphical structure, specifying a full joint probability distribution for n binary variables requires 2^n - 1 independent numbers—an intractable exponential complexity. Bayesian Networks exploit conditional independence so that each variable only depends on its direct parents, exponentially reducing parameters and making inference feasible.',
      },
    ],
  },

  {
    id: 'bayes-theorem',
    title: "2. Bayes' Theorem & Conditional Probability",
    subtitle: 'The mathematical bedrock of belief updating under uncertainty',
    icon: Sigma,
    sections: [
      {
        heading: "Bayes' Theorem Formulation",
        content:
          "Bayes' Theorem provides the formal mechanism to invert probabilities—transitioning from prior beliefs to updated posterior beliefs once evidence is observed.",
        formula: 'P(H \\mid E) = \\frac{P(E \\mid H) \\, P(H)}{P(E)} = \\frac{P(E \\mid H) \\, P(H)}{\\sum_{h} P(E \\mid H = h) \\, P(H = h)}',
        example:
          'P(H) is the Prior probability of a hypothesis.\nP(E | H) is the Likelihood of evidence given the hypothesis.\nP(E) is the Marginal Likelihood (normalization constant).\nP(H | E) is the Posterior belief updated by observation.',
      },
      {
        heading: 'Law of Total Probability',
        content:
          'The denominator P(E) is computed by summing the joint probability across all mutually exclusive states of the hypothesis H.',
        formula: 'P(E) = \\sum_{i} P(E \\mid H_i) \\, P(H_i)',
      },
    ],
  },

  {
    id: 'cpt',
    title: '3. Conditional Probability Tables (CPTs)',
    subtitle: 'Local probability parameters and joint distribution factorization',
    icon: TableProperties,
    sections: [
      {
        heading: 'Structure of a CPT',
        content:
          'For discrete variables, each node X in the network has a Conditional Probability Table that defines P(X | Parents(X)). For every combination of parent states, the sum of probabilities over all possible states of X must strictly equal 1.0.',
        formula: '\\sum_{x \\in \\text{dom}(X)} P(X = x \\mid \\text{Parents}(X) = \\mathbf{p}) = 1.0',
      },
      {
        heading: 'The Chain Rule of Bayesian Networks',
        content:
          'The complete joint distribution of all variables factorizes cleanly into the product of each variable conditioned only on its direct parents in the DAG.',
        formula: 'P(X_1, X_2, \\dots, X_n) = \\prod_{i=1}^n P(X_i \\mid \\text{Parents}(X_i))',
        example:
          'For Wet Grass (W) influenced by Rain (R) and Sprinkler (S): P(R, S, W) = P(R) · P(S) · P(W | R, S).',
      },
    ],
  },

  {
    id: 'd-sep',
    title: '4. D-Separation & Independence Trails',
    subtitle: 'Determining conditional independence from graph topology',
    icon: Split,
    sections: [
      {
        heading: 'The Three Canonical Connections',
        content:
          'Information flow through any 3-node path falls into three fundamental structures:\n1. Causal Chain (A → B → C): Blocked when B is observed.\n2. Common Cause / Fork (A ← B → C): Blocked when B is observed.\n3. Common Effect / Collider / V-structure (A → B ← C): Active ONLY when B (or its descendant) is observed!',
        formula: '(A \\perp C \\mid B) \\text{ for chain and fork}; \\quad (A \\perp C \\mid \\emptyset) \\text{ for collider}',
      },
      {
        heading: 'Explaining Away (Intercausal Reasoning)',
        content:
          'In a collider A → C ← B, observing the common effect C activates dependence between causes A and B. If we then observe cause A, it "explains away" effect C, dropping our belief in alternate cause B.',
        example:
          'If grass is wet (C), observing it rained (A) explains away the wetness and drops the probability that the sprinkler (B) was active.',
      },
    ],
  },

  {
    id: 'inference',
    title: '5. Exact Inference & Variable Elimination',
    subtitle: 'Computing posterior queries P(Query | Evidence)',
    icon: Calculator,
    sections: [
      {
        heading: 'Inference Tasks',
        content:
          'Given evidence E = e, we want to compute the posterior distribution P(Q | E = e) for a query variable Q. Exact inference sums out all unobserved hidden variables H = V \\ (Q ∪ E).',
        formula: 'P(Q \\mid E = e) = \\alpha \\sum_{H} P(Q, H, E = e)',
      },
      {
        heading: 'The Variable Elimination Algorithm',
        content:
          'Rather than building the exponentially large full joint table, Variable Elimination operates on factors by pushing summations inward using the distributive law: A · B + A · C = A · (B + C).\nFactors are multiplied and marginalized sequentially according to an elimination order.',
      },
    ],
  },

  {
    id: 'applications',
    title: '6. Real-World Decision Support Applications',
    subtitle: 'Where probabilistic graphical models excel in industry and research',
    icon: Compass,
    sections: [
      {
        heading: 'Clinical Decision Support',
        content:
          'Medical diagnostic networks model diseases, symptom likelihoods, and risk factors. Even with missing tests or conflicting symptoms, clinicians can determine the most probable underlying condition.',
      },
      {
        heading: 'Predictive Maintenance & Robotics',
        content:
          'Industrial IoT systems connect acoustic sensors, thermal telemetry, and mechanical logs to infer impending machine failure before downtime occurs. Self-driving vehicles use Bayesian tracking to maintain belief states over surrounding vehicle trajectories under sensor noise.',
      },
    ],
  },
];

export const LearningCenter: React.FC = () => {
  const [activeModuleId, setActiveModuleId] = useState<string>('intro');

  const activeModule =
    LEARNING_MODULES.find((m) => m.id === activeModuleId) || LEARNING_MODULES[0];

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400">
              <BookOpen className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Bayesian Network Learning Center
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Interactive textbook chapters on DAGs, Bayes' rule, conditional probability tables, d-separation, and exact inference.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left: Navigation Chapter Tabs */}
        <div className="lg:col-span-1 space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
            Curriculum Chapters
          </h3>
          <div className="space-y-1.5">
            {LEARNING_MODULES.map((mod) => {
              const Icon = mod.icon;
              const isSelected = mod.id === activeModule.id;

              return (
                <button
                  key={mod.id}
                  onClick={() => setActiveModuleId(mod.id)}
                  className={`w-full p-3.5 rounded-2xl text-left transition-all border flex items-start gap-3 ${
                    isSelected
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-transparent shadow-md shadow-indigo-500/20'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      isSelected ? 'text-white' : 'text-indigo-600 dark:text-indigo-400'
                    }`}
                  />
                  <div>
                    <h4 className="font-bold text-xs">{mod.title}</h4>
                    <p
                      className={`text-[10px] mt-0.5 line-clamp-1 ${
                        isSelected ? 'text-indigo-100' : 'text-slate-400'
                      }`}
                    >
                      {mod.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Chapter Content Display */}
        <div className="lg:col-span-3 space-y-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Chapter Overview
              </span>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                {activeModule.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {activeModule.subtitle}
              </p>
            </div>

            {/* Sections */}
            <div className="space-y-6 pt-2">
              {activeModule.sections.map((sec, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-3"
                >
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                    <span>{sec.heading}</span>
                  </h4>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {sec.content}
                  </p>

                  {/* Formula Render Box */}
                  {sec.formula && (
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono text-xs text-indigo-600 dark:text-indigo-400 overflow-x-auto shadow-xs">
                      {sec.formula}
                    </div>
                  )}

                  {/* Example Box */}
                  {sec.example && (
                    <div className="p-3 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 text-indigo-950 dark:text-indigo-200 text-xs space-y-1">
                      <span className="font-bold text-[10px] uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">
                        Worked Intuition / Example:
                      </span>
                      <p className="text-[11px] leading-relaxed whitespace-pre-line">
                        {sec.example}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
