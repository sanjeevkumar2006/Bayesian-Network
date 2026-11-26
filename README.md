# Bayesian-Network – Interactive Probabilistic Reasoning & Decision Support System

> **"Understand Uncertainty. Discover Probabilities."**

A complete, modern, colourful, and responsive web application designed for students, researchers, and engineers to create, visualize, and experiment with **Bayesian Networks**.

Unlike static mock dashboards, this platform features an independent, mathematically verified **Exact Bayesian Inference Engine** using **Variable Elimination**, factor operations, and joint distribution factorization—computing real probabilities, evidence propagation, and belief updates dynamically.

---

## 🌟 Key Features

### 1. Interactive Directed Acyclic Graph (DAG) Builder
- Built with **React Flow (`@xyflow/react`)**.
- Colourful custom Bayesian nodes with real-time probability distribution progress bars.
- Real-time **DAG validation**: prevents self-loops, duplicate edges, and circular dependencies via topological reachability.
- **Auto Layout** powered by `dagre` for one-click hierarchical graph arrangement.
- Node properties editor to define arbitrary discrete states (e.g. `[Yes, No]`, `[High, Med, Low]`).

### 2. Multi-Parent Conditional Probability Table (CPT) Editor
- Automatically generates the full Cartesian product matrix for multi-parent nodes.
- Live probability validation ensuring each distribution strictly sums to $1.0$.
- One-click helpers: **Normalize All Rows**, **Normalize Row**, and **Reset Uniform**.

### 3. Exact Bayesian Inference Engine (`lib/probability/`)
- Pure mathematical engine completely decoupled from UI components.
- **Variable Elimination** exact inference algorithm:
  - Multidimensional factor representation.
  - Pointwise factor multiplication.
  - Factor restriction (evidence conditioning).
  - Variable marginalization (summing out hidden variables).
  - Normalization factor $\alpha$.
- Full joint probability calculator: $P(X_1, \dots, X_n) = \prod_{i=1}^n P(X_i \mid \text{Parents}(X_i))$.

### 4. Step-by-Step Probability Explanation (Learning Mode)
- Breaks down any query $P(\text{Query} \mid \text{Evidence})$ into 4 structured educational steps:
  1. Variable identification & query formalization.
  2. Bayesian Network chain rule factorization.
  3. Evidence conditioning and summing out hidden variables.
  4. Final normalized posterior evaluation with prior comparison.
- Natural-language explanation of belief shifts and explaining away.

### 5. Evidence Observation Panel
- Add, update, or remove hard evidence states on any variable.
- Instant belief propagation across the entire graph.
- Delta comparisons displaying percentage-point shifts ($+/-$) from prior to posterior.
- Visual highlighting of observed nodes and affected downstream descendants.

### 6. Probability Visualization & Analysis
- Interactive charts powered by **Recharts**:
  - Prior vs. Posterior comparative bar charts.
  - State breakdown donut/pie charts.
  - Network-wide multi-variable distribution shifts.

### 7. Scenario Simulator
- Save hypotheses as distinct snapshots.
- Side-by-side comparative table evaluating up to 3 scenarios simultaneously.

### 8. Network Graph Analysis & Independence Tester
- Structural graph metrics (nodes, edges, roots, intermediates, leaves).
- Topological sort ordering.
- Markov Blanket calculator: $\text{MB}(X) = \text{Parents}(X) \cup \text{Children}(X) \cup \text{Co-Parents}(X)$.
- **D-Separation Tester**: checks $(A \perp B \mid Z)$ with active vs. blocked path explanations.

### 9. Learning Center & Interactive Quiz
- Structured curriculum on DAGs, Bayes' Theorem, CPTs, D-Separation, and Variable Elimination.
- Interactive quizzes categorized into **Beginner**, **Intermediate**, and **Advanced** tiers with instant feedback and mathematical explanations.

### 10. Reports & Import/Export
- Export/Import full network specifications in JSON format with **Zod** schema validation.
- Export probability distributions in CSV.
- Formatted printable / downloadable Diagnostic Probability Summary Report.

---

## 📚 6 Prebuilt Network Examples

1. **Rain & Wet Grass** (Rain, Sprinkler, Wet Grass) — Demonstrates explaining away and colliders.
2. **Medical Diagnosis (Educational Simulation)** (Disease, Fever, Cough) — Diagnostic reasoning with fictional probabilities.
3. **Student Performance Prediction** (Study Hours, Attendance, Preparation, Exam Result) — Multi-layer DAG.
4. **Weather Prediction System** (Cloudy, Humidity, Rain) — Atmospheric interactions.
5. **Machine Failure Prediction** (Temperature, Vibration, Machine Failure) — Industrial predictive maintenance.
6. **The Monty Hall Problem** (Car Location, Player Guess, Host Opens) — Counter-intuitive 3-door probability paradox.

---

## 🛠️ Tech Stack

- **Framework:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS v4 + Lucide React Icons
- **Graph Editor:** `@xyflow/react` + `dagre`
- **Charts:** `recharts`
- **Validation:** `zod`
- **Unit Testing:** `vitest`

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- npm or pnpm

### Installation

```bash
# Clone the repository
git clone https://github.com/sanjeevkumar2006/Bayesian-Network.git
cd Bayesian-Network

# Install dependencies
npm install

# Start the development server
npm run dev
```

### Running Unit Tests

```bash
npx vitest run
```

### Building for Production

```bash
npm run build
npm run preview
```

---

## 📄 License
MIT License. Created for educational and decision-support purposes.
