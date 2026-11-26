import { QuizQuestion } from '../types/bayesian';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // BEGINNER QUESTIONS
  {
    id: 'b1',
    difficulty: 'beginner',
    question: 'What is a Directed Acyclic Graph (DAG) in the context of Bayesian Networks?',
    options: [
      'A network where edges have directions and there are no closed cycles or loops',
      'An undirected graph where nodes represent probabilistic weights',
      'A cyclic network that allows infinite feedback loops between variables',
      'A linear list of variables ordered strictly chronologically',
    ],
    correctIndex: 0,
    explanation:
      'A Bayesian network structure is formally defined as a Directed Acyclic Graph (DAG), meaning edges have an arrow pointing from parent to child, and starting from any node and following arrows will never loop back to the same node.',
    formula: 'G = (V, E) \\text{ such that } \\forall v \\in V, v \\notin \\text{Descendants}(v)',
  },
  {
    id: 'b2',
    difficulty: 'beginner',
    question: 'What does a Conditional Probability Table (CPT) specify for a node X?',
    options: [
      'The prior probability P(X) only, ignoring parents',
      'The conditional distribution P(X | Parents(X)) for every combination of parent states',
      'The joint probability of all variables in the universe',
      'The distance between X and its leaf descendants',
    ],
    correctIndex: 1,
    explanation:
      'In a discrete Bayesian network, each node X has a CPT specifying P(X | Parents(X)) for every combination of values assigned to its immediate parent variables. For each parent condition, the probabilities over states of X must sum to 1.0.',
    formula: '\\sum_{x \\in \\text{States}(X)} P(X = x \\mid \\text{Parents}(X) = \\mathbf{p}) = 1.0',
  },
  {
    id: 'b3',
    difficulty: 'beginner',
    question: 'According to Bayes\' Theorem, how is posterior probability P(A | B) computed?',
    options: [
      'P(A | B) = P(A) + P(B)',
      'P(A | B) = [P(B | A) · P(A)] / P(B)',
      'P(A | B) = P(B | A) / P(A)',
      'P(A | B) = P(A) · P(B)',
    ],
    correctIndex: 1,
    explanation:
      'Bayes\' Theorem states: Posterior P(A | B) equals [Likelihood P(B | A) × Prior P(A)] divided by the Marginal Evidence P(B).',
    formula: 'P(A \\mid B) = \\frac{P(B \\mid A) \\, P(A)}{P(B)}',
  },
  {
    id: 'b4',
    difficulty: 'beginner',
    question: 'What is a "Root Node" in a Bayesian network?',
    options: [
      'A node with no children',
      'A node with no parents, whose CPT contains unconditional prior probabilities P(X)',
      'A node with more than 5 parents',
      'A node that has an observed evidence state',
    ],
    correctIndex: 1,
    explanation:
      'A root node in a DAG has in-degree 0 (no parent nodes). Its CPT therefore specifies the unconditional prior distribution P(X) without conditioning.',
    formula: '\\text{Parents}(X) = \\emptyset \\implies \\text{CPT}(X) = P(X)',
  },

  // INTERMEDIATE QUESTIONS
  {
    id: 'i1',
    difficulty: 'intermediate',
    question: 'In the collider structure (V-structure) A → C ← B, are A and B independent when C is unobserved?',
    options: [
      'No, they are always dependent',
      'Yes, A and B are marginally independent when neither C nor any descendant of C is conditioned upon',
      'Yes, but only if A and B have identical CPT distributions',
      'No, because colliders always induce dependency',
    ],
    correctIndex: 1,
    explanation:
      'In a collider (common effect) A → C ← B, the path between A and B is blocked when C (and all of C\'s descendants) are unobserved. Thus, A and B are marginally independent: (A ⊥ B | ∅). Observing C or its descendant activates the path.',
    formula: '(A \\perp B \\mid \\emptyset) \\text{ in } A \\to C \\leftarrow B',
  },
  {
    id: 'i2',
    difficulty: 'intermediate',
    question: 'What phenomenon occurs when observing a common effect C in A → C ← B increases certainty of A and subsequently lowers the probability of B?',
    options: [
      'Markov property collapse',
      'Explaining away (intercausal reasoning)',
      'Topological inversion',
      'Prior decay',
    ],
    correctIndex: 1,
    explanation:
      'This is known as "explaining away" or intercausal reasoning. For example, if wet grass can be caused by Rain or Sprinkler, observing that it rained "explains away" the wet grass, reducing the probability that the sprinkler was on.',
    formula: 'P(B = 1 \\mid C = 1, A = 1) < P(B = 1 \\mid C = 1)',
  },
  {
    id: 'i3',
    difficulty: 'intermediate',
    question: 'How does a Bayesian Network factorize the full joint probability P(X1, X2, ..., Xn)?',
    options: [
      'Sum of all individual marginals',
      'Product of each variable conditioned on all its preceding variables in topological order',
      'Product of each variable conditioned only on its direct parents: ∏ P(Xi | Parents(Xi))',
      'Matrix determinant of the adjacency matrix',
    ],
    correctIndex: 2,
    explanation:
      'By applying the chain rule of probability combined with the conditional independence assumptions encoded in the DAG, the joint distribution factorizes cleanly as the product of P(Xi | Parents(Xi)) for all i.',
    formula: 'P(X_1, X_2, \\dots, X_n) = \\prod_{i=1}^n P(X_i \\mid \\text{Parents}(X_i))',
  },
  {
    id: 'i4',
    difficulty: 'intermediate',
    question: 'What nodes constitute the Markov Blanket of a node X in a Bayesian Network?',
    options: [
      'Only the immediate parents and children of X',
      'All ancestors and descendants of X',
      'Parents of X, Children of X, and other Parents of X\'s Children (Co-parents)',
      'Only nodes that have observed evidence',
    ],
    correctIndex: 2,
    explanation:
      'The Markov Blanket of X consists of its parents, its children, and all co-parents (other parents of its children). Conditioned on its Markov Blanket, node X is conditionally independent of all other nodes in the network.',
    formula: '\\text{MB}(X) = \\text{Parents}(X) \\cup \\text{Children}(X) \\cup \\text{CoParents}(X)',
  },

  // ADVANCED QUESTIONS
  {
    id: 'a1',
    difficulty: 'advanced',
    question: 'In the Variable Elimination algorithm, what operation is performed when a variable Z is summed out from a factor ψ(X, Y, Z)?',
    options: [
      'Division by the determinant of ψ',
      'Marginalization: τ(X, Y) = ∑_z ψ(X, Y, Z = z)',
      'Multiplication by the prior P(Z)',
      'Pointwise exponentiation',
    ],
    correctIndex: 1,
    explanation:
      'Summing out a variable Z (marginalization) creates a new factor without Z by summing the values across all possible states z of Z for each combination of the remaining variables.',
    formula: '\\tau(X, Y) = \\sum_{z \\in \\text{dom}(Z)} \\psi(X, Y, Z = z)',
  },
  {
    id: 'a2',
    difficulty: 'advanced',
    question: 'Given the causal chain A → B → C, which of the following conditional independence statements holds?',
    options: [
      '(A ⊥ C | ∅) (A and C are marginally independent)',
      '(A ⊥ C | B) (A and C are conditionally independent given B)',
      'A and C can never be independent under any condition',
      '(A ⊥ B | C)',
    ],
    correctIndex: 1,
    explanation:
      'In a causal chain A → B → C, node B acts as an intermediary. When B is observed, the trail between A and C is blocked: (A ⊥ C | B). Without observing B, knowledge of A transmits belief through B to C.',
    formula: 'P(C \\mid B, A) = P(C \\mid B) \\iff (A \\perp C \\mid B)',
  },
  {
    id: 'a3',
    difficulty: 'advanced',
    question: 'What determines the computational complexity of exact inference using Variable Elimination?',
    options: [
      'The number of leaf nodes in the DAG',
      'The induced tree-width (size of the largest factor created during elimination)',
      'The alphabetical order of variable names',
      'The ratio of root nodes to intermediate nodes',
    ],
    correctIndex: 1,
    explanation:
      'The time and space complexity of variable elimination is exponential in the size of the largest factor generated, which corresponds to the tree-width of the induced graph under the chosen elimination ordering.',
    formula: 'O(n \\cdot d^{w^* + 1}) \\text{ where } w^* \\text{ is the induced tree-width and } d \\text{ is domain size}',
  },
];
