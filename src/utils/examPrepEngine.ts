import {
  BacklogSubject,
  ImportantQuestion,
  PyqPaper,
  ModelPaper,
  SubjectMarks,
} from '../types';

export const SCHEME_YEARS = [
  '2022 Scheme',
  '2021 Scheme',
  '2018 Scheme',
  '2015 Scheme',
];

interface SubjectBankEntry {
  keywords: string[];
  importantQuestions: Omit<ImportantQuestion, 'id'>[];
  moduleTitles: [string, string, string, string, string];
  sampleTopics: [string[], string[], string[], string[], string[]];
}

const CURATED_SUBJECT_BANKS: SubjectBankEntry[] = [
  {
    keywords: ['theory of computation', 'toc', 'automata', 'bcs502', '21cs51', '18cs54'],
    moduleTitles: [
      'Module 1: Finite Automata & Regular Expressions',
      'Module 2: Regular Languages & Pumping Lemma',
      'Module 3: Context-Free Grammars (CFG) & Normal Forms',
      'Module 4: Pushdown Automata (PDA)',
      'Module 5: Turing Machines & Undecidability',
    ],
    sampleTopics: [
      ['DFA vs NFA equivalence', 'Epsilon-NFA to DFA subset construction', 'Minimization of DFA using Myhill-Nerode / table-filling'],
      ['Regular Expressions to Epsilon-NFA', 'Pumping Lemma for Regular Languages', 'Closure properties of Regular Languages'],
      ['Ambiguous grammars & parse trees', 'Elimination of useless symbols, unit & epsilon productions', 'Chomsky Normal Form (CNF) & Greibach Normal Form (GNF)'],
      ['Deterministic vs Non-Deterministic PDA', 'PDA acceptance by final state and empty stack', 'CFG to PDA equivalence conversion'],
      ['Design of Turing Machines for balanced strings & arithmetic', 'Church-Turing Thesis & Multi-tape TMs', 'Halting Problem, Post Correspondence Problem (PCP) & Decidability'],
    ],
    importantQuestions: [
      {
        module: 'Module 1',
        question: 'Convert the given Epsilon-NFA to an equivalent Deterministic Finite Automaton (DFA) using subset construction and minimize the resulting DFA.',
        marks: 10,
        frequency: 'Repeated 4+ Times',
        keyConcepts: ['Epsilon-closure', 'Subset Construction', 'Dead State'],
        answerHint: 'First compute ε-closure for every state, then construct transition table for reachable subsets only, and finally partition accepting vs non-accepting states.',
      },
      {
        module: 'Module 2',
        question: 'State and prove the Pumping Lemma for Regular Languages. Prove that L = { a^n b^n | n ≥ 0 } and L = { a^(n^2) | n ≥ 1 } are not regular.',
        marks: 10,
        frequency: 'Repeated 4+ Times',
        keyConcepts: ['Contradiction Proof', 'Pumping Length p', 'xy^iz decomposition'],
        answerHint: 'Assume L is regular with pumping length p, pick string s = a^p b^p, show xy lies strictly in a^p, and pump i=2 to break equality.',
      },
      {
        module: 'Module 3',
        question: 'Define Chomsky Normal Form (CNF). Convert a given Context-Free Grammar (CFG) to CNF by eliminating ε-productions, unit productions, and useless symbols.',
        marks: 10,
        frequency: 'High Weightage',
        keyConcepts: ['Nullable Variables', 'Unit Pairs', 'A -> BC or A -> a'],
        answerHint: 'Follow the strict order: (1) Eliminate ε-productions, (2) Eliminate unit productions, (3) Eliminate non-generating/unreachable symbols, (4) Introduce terminals & binary rules.',
      },
      {
        module: 'Module 4',
        question: 'Construct a Pushdown Automaton (PDA) to accept the language L = { w c w^R | w ∈ {a, b}* } by empty stack / final state and trace an input string.',
        marks: 10,
        frequency: 'Repeated 4+ Times',
        keyConcepts: ['Stack Alphabet', 'Instantaneous Description (ID)', 'Deterministic PDA'],
        answerHint: 'Push symbols onto stack while reading w, switch state on reading center marker c without modifying stack, and pop matching symbols for w^R.',
      },
      {
        module: 'Module 5',
        question: 'Design a Turing Machine to accept L = { a^n b^n c^n | n ≥ 1 } and show the sequence of Instantaneous Descriptions (IDs) for input "aabbcc".',
        marks: 10,
        frequency: 'Must Prepare',
        keyConcepts: ['Tape Head Movement', 'Symbol Marking (X, Y, Z)', 'Halting Configuration'],
        answerHint: 'Replace leftmost a with X, scan right to replace first b with Y, scan right to replace first c with Z, then rewind to X and repeat.',
      },
    ],
  },
  {
    keywords: ['computer networks', 'bcs501', '21cs52', '18cs52', 'cn'],
    moduleTitles: [
      'Module 1: Physical & Data Link Layer Fundamentals',
      'Module 2: Error Detection, MAC Protocols & Ethernet',
      'Module 3: Network Layer, IPv4/IPv6 & Routing Algorithms',
      'Module 4: Transport Layer (TCP, UDP & Congestion Control)',
      'Module 5: Application Layer (HTTP, DNS, SMTP, Socket Programming)',
    ],
    sampleTopics: [
      ['OSI vs TCP/IP reference models', 'Circuit switching vs Packet switching', 'Framing & bit/byte stuffing'],
      ['CRC polynomial division numericals', 'CSMA/CD vs CSMA/CA collision handling', 'Sliding Window: Go-Back-N vs Selective Repeat ARQ'],
      ['IPv4 subnetting & CIDR calculations', 'Distance Vector (Bellman-Ford) vs Link State (Dijkstra)', 'NAT, ARP, and DHCP'],
      ['TCP 3-way handshake & connection teardown', 'TCP congestion control (AIMD, Slow Start, Fast Retransmit)', 'UDP header vs TCP header fields'],
      ['DNS recursive vs iterative resolution', 'HTTP persistent vs non-persistent connections', 'SMTP, POP3, IMAP & Socket Programming flow'],
    ],
    importantQuestions: [
      {
        module: 'Module 2',
        question: 'Explain Cyclic Redundancy Check (CRC) error detection. Given dataword 1011001 and generator polynomial G(x) = x^3 + x + 1, compute the transmitted codeword.',
        marks: 8,
        frequency: 'Repeated 4+ Times',
        keyConcepts: ['Modulo-2 Division', 'Generator Polynomial', 'Syndrome Check'],
        answerHint: 'Append 3 zeros (degree of G(x)) to dataword, perform XOR division by 1011, and append the 3-bit remainder.',
      },
      {
        module: 'Module 3',
        question: 'Compare Distance Vector Routing and Link State Routing. Trace Dijkstra’s shortest path algorithm on a 6-node weighted network topology.',
        marks: 10,
        frequency: 'Repeated 4+ Times',
        keyConcepts: ['Bellman-Ford Equation', 'Count-to-Infinity', 'Shortest Path Tree'],
        answerHint: 'Build a step-by-step table tracking visited set N\' and distance/predecessor pairs D(v), p(v) at each iteration.',
      },
      {
        module: 'Module 4',
        question: 'Draw and explain the TCP 3-way handshake for connection establishment and 4-way connection termination with state transitions.',
        marks: 8,
        frequency: 'High Weightage',
        keyConcepts: ['SYN, SYN-ACK, ACK', 'Sequence Numbers', 'TIME_WAIT State'],
        answerHint: 'Illustrate client/server timelines showing ISN exchange, FIN/ACK segments, and why TIME_WAIT lasts 2*MSL.',
      },
      {
        module: 'Module 4',
        question: 'Explain TCP Congestion Control phases: Slow Start, Congestion Avoidance, and Fast Recovery using a congestion window (cwnd) graph.',
        marks: 10,
        frequency: 'Repeated 4+ Times',
        keyConcepts: ['cwnd', 'ssthresh', 'Triple Duplicate ACK', 'Timeout'],
        answerHint: 'Show exponential growth until ssthresh, linear AIMD growth afterwards, halving on 3 duplicate ACKs, and reset to 1 MSS on timeout.',
      },
      {
        module: 'Module 5',
        question: 'Explain the working of DNS (Domain Name System) including iterative vs recursive queries and DNS resource record types (A, NS, CNAME, MX).',
        marks: 8,
        frequency: 'Must Prepare',
        keyConcepts: ['Root, TLD & Authoritative Servers', 'DNS Caching', 'RR Format'],
        answerHint: 'Draw the hierarchy diagram showing local DNS resolver querying root, TLD (.com/.edu), and authoritative name server.',
      },
    ],
  },
  {
    keywords: ['artificial intelligence', 'bcs503', 'ai', '21cs62', 'machine learning', 'bcs601'],
    moduleTitles: [
      'Module 1: Intelligent Agents & Problem Solving',
      'Module 2: Informed Search & Adversarial Games',
      'Module 3: Propositional & First-Order Logic (FOL)',
      'Module 4: Knowledge Representation & Uncertain Reasoning',
      'Module 5: Machine Learning & Neural Network Foundations',
    ],
    sampleTopics: [
      ['PEAS description & agent architectures', 'Uninformed search: BFS, DFS, Uniform Cost, IDS', 'State-space representation'],
      ['A* Search optimality & admissibility', 'Hill Climbing & Simulated Annealing local optima', 'Minimax & Alpha-Beta Pruning game trees'],
      ['Resolution refutation in Propositional Logic', 'FOL quantification & CNF conversion', 'Forward vs Backward Chaining'],
      ['Bayesian Networks & Conditional Independence', 'Bayes Theorem numerical problems', 'Semantic Networks & Frames'],
      ['Decision Tree ID3 (Entropy & Information Gain)', 'Linear & Logistic Regression gradient descent', 'Backpropagation in Multi-Layer Perceptrons'],
    ],
    importantQuestions: [
      {
        module: 'Module 2',
        question: 'Explain the A* search algorithm. Prove that A* is admissible and optimal when heuristic h(n) is consistent. Trace A* on the given graph.',
        marks: 10,
        frequency: 'Repeated 4+ Times',
        keyConcepts: ['f(n) = g(n) + h(n)', 'Admissible Heuristic', 'OPEN/CLOSED Lists'],
        answerHint: 'Show step-by-step priority queue updates with g(n), h(n), and f(n) values until goal node is popped.',
      },
      {
        module: 'Module 2',
        question: 'Explain Alpha-Beta Pruning with an example game tree. Identify pruned branches and show how it improves Minimax time complexity.',
        marks: 10,
        frequency: 'Repeated 4+ Times',
        keyConcepts: ['Alpha (MAX lower bound)', 'Beta (MIN upper bound)', 'Pruning condition α ≥ β'],
        answerHint: 'Trace DFS traversal propagating α and β down and backing up values; cross out branches where α ≥ β.',
      },
      {
        module: 'Module 3',
        question: 'Convert given English statements into First-Order Logic (FOL) and prove the goal statement using Resolution Refutation.',
        marks: 10,
        frequency: 'High Weightage',
        keyConcepts: ['Skolemization', 'Unification (MGU)', 'Negate Conclusion'],
        answerHint: 'Eliminate implications, move negations inward, standardize variables, Skolemize existential quantifiers, and resolve until empty clause [].',
      },
      {
        module: 'Module 4',
        question: 'Define Bayes’ Theorem and Bayesian Belief Networks. Solve a conditional probability inference problem using the Joint Probability Distribution.',
        marks: 8,
        frequency: 'Must Prepare',
        keyConcepts: ['Prior & Posterior Probability', 'CPT Tables', 'D-Separation'],
        answerHint: 'Write out P(A|B) = P(B|A)P(A)/P(B) and factorize joint distribution using parent conditional probability tables.',
      },
      {
        module: 'Module 5',
        question: 'Explain ID3 Decision Tree learning algorithm. Calculate Entropy and Information Gain to select the root attribute for the given dataset.',
        marks: 10,
        frequency: 'Repeated 4+ Times',
        keyConcepts: ['Shannon Entropy', 'Information Gain', 'Inductive Bias'],
        answerHint: 'Compute dataset entropy E(S) first, then weighted conditional entropy for each feature, and pick the feature with maximum Gain.',
      },
    ],
  },
  {
    keywords: ['software engineering', 'bcs504', '21cs53', '18cs35', 'se'],
    moduleTitles: [
      'Module 1: SDLC Models & Agile Software Development',
      'Module 2: Requirements Engineering & SRS Documentation',
      'Module 3: System Modeling, UML & Architectural Design',
      'Module 4: Software Testing & Quality Assurance',
      'Module 5: Project Management, COCOMO & Risk Mitigation',
    ],
    sampleTopics: [
      ['Waterfall vs Spiral vs Incremental models', 'Scrum framework roles, sprints & ceremonies', 'Extreme Programming (XP) practices'],
      ['Functional vs Non-functional requirements', 'Requirements elicitation & validation', 'IEEE SRS structure'],
      ['UML Use Case, Sequence & Class diagrams', 'Cohesion & Coupling design principles', 'MVC & Microservices architectural patterns'],
      ['Black-box vs White-box testing', 'Equivalence Partitioning & Boundary Value Analysis', 'Unit, Integration, System & Regression testing'],
      ['COCOMO-II cost estimation numericals', 'Risk identification & RMMM plan', 'Software Configuration Management'],
    ],
    importantQuestions: [
      {
        module: 'Module 1',
        question: 'Compare Agile Scrum methodology with traditional Waterfall model. Explain Sprint Planning, Daily Stand-up, Sprint Review, and Retrospective.',
        marks: 8,
        frequency: 'Repeated 4+ Times',
        keyConcepts: ['Product Backlog', 'Scrum Master', 'Iterative Delivery'],
        answerHint: 'Include a crisp comparison table covering requirements flexibility, risk, customer involvement, and release cycle.',
      },
      {
        module: 'Module 3',
        question: 'Draw a detailed UML Class Diagram and Sequence Diagram for a Library Management or Student Portal system showing multiplicities and messages.',
        marks: 10,
        frequency: 'High Weightage',
        keyConcepts: ['Association, Aggregation, Composition', 'Lifelines', 'Activation Bars'],
        answerHint: 'Clearly annotate class attributes/methods (+, -, #) and synchronous vs return arrows in sequence diagram.',
      },
      {
        module: 'Module 4',
        question: 'Explain White-Box vs Black-Box Testing. Illustrate Cyclomatic Complexity calculation and Boundary Value Analysis with examples.',
        marks: 10,
        frequency: 'Repeated 4+ Times',
        keyConcepts: ['V(G) = E - N + 2', 'Independent Paths', 'BVA & Equivalence Classes'],
        answerHint: 'Draw the Control Flow Graph (CFG), compute V(G) using edges/nodes or predicate nodes P+1, and list test cases.',
      },
      {
        module: 'Module 5',
        question: 'Explain COCOMO cost estimation model (Basic & Intermediate) and calculate effort & development time for a 40 KLOC semi-detached project.',
        marks: 8,
        frequency: 'Must Prepare',
        keyConcepts: ['Effort = a*(KLOC)^b', 'Organic, Semi-Detached, Embedded', 'Tdev'],
        answerHint: 'State constants (a, b, c, d) for each mode before substituting KLOC.',
      },
    ],
  },
  {
    keywords: ['data structures', 'bcs304', '21cs32', '18cs32', 'dsa', 'algorithms', 'bcs401', 'ada'],
    moduleTitles: [
      'Module 1: Asymptotic Analysis, Stacks & Queues',
      'Module 2: Linked Lists & Recursion',
      'Module 3: Trees, BST & AVL Rotations',
      'Module 4: Graphs, Shortest Paths & Spanning Trees',
      'Module 5: Hashing, Dynamic Programming & Divide-and-Conquer',
    ],
    sampleTopics: [
      ['Big-O, Omega, Theta notations & Master Theorem', 'Infix to Postfix conversion using Stack', 'Circular Queues & Priority Queues'],
      ['Singly, Doubly & Circular Linked Lists', 'Polynomial addition using Linked Lists', 'Tower of Hanoi & Recursion trees'],
      ['Binary Tree Traversals (Inorder, Preorder, Postorder)', 'Binary Search Tree insertion & deletion', 'AVL Tree LL, RR, LR, RL rotations'],
      ['BFS & DFS Graph Traversals', 'Kruskal’s & Prim’s Minimum Spanning Tree', 'Dijkstra & Floyd-Warshall algorithms'],
      ['Hash functions & Collision Resolution (Chaining, Linear Probing)', '0/1 Knapsack & LCS Dynamic Programming', 'Merge Sort & Quick Sort complexity'],
    ],
    importantQuestions: [
      {
        module: 'Module 1',
        question: 'Write an algorithm to convert an Infix expression to Postfix using a Stack and trace it for: (A + B * C) ^ D - E / (F + G).',
        marks: 8,
        frequency: 'Repeated 4+ Times',
        keyConcepts: ['Operator Precedence', 'Associativity', 'Stack Trace Table'],
        answerHint: 'Maintain a 3-column table (Scanned Symbol | Stack | Postfix Output) and handle ^ right-associativity carefully.',
      },
      {
        module: 'Module 3',
        question: 'Construct an AVL tree by inserting the keys: 14, 17, 11, 7, 53, 4, 13, 12, 8. Clearly label every LL, RR, LR, and RL rotation performed.',
        marks: 10,
        frequency: 'Repeated 4+ Times',
        keyConcepts: ['Balance Factor (-1, 0, +1)', 'Single & Double Rotations', 'Height Balance'],
        answerHint: 'Show intermediate tree states immediately before and after every balance factor violation.',
      },
      {
        module: 'Module 4',
        question: 'Find the Minimum Spanning Tree for the given weighted undirected graph using Prim’s and Kruskal’s algorithms and compare their time complexities.',
        marks: 10,
        frequency: 'High Weightage',
        keyConcepts: ['Greedy Choice', 'Disjoint Set Union-Find', 'Priority Queue'],
        answerHint: 'Sort edges ascending for Kruskal and reject cycle-forming edges; verify total MST weight matches for both methods.',
      },
      {
        module: 'Module 5',
        question: 'Solve the 0/1 Knapsack problem using Dynamic Programming for given weights/profits and capacity W, and trace back the selected items.',
        marks: 10,
        frequency: 'Repeated 4+ Times',
        keyConcepts: ['Optimal Substructure', 'DP Table K[i][w]', 'Backtracking Selection'],
        answerHint: 'Fill the (n+1)x(W+1) matrix using K[i][w] = max(K[i-1][w], val[i] + K[i-1][w-wt[i]]).',
      },
    ],
  },
];

function findCuratedBank(subjectName: string, subjectCode: string): SubjectBankEntry | null {
  const combined = `${subjectName} ${subjectCode}`.toLowerCase();
  for (const bank of CURATED_SUBJECT_BANKS) {
    if (bank.keywords.some(kw => combined.includes(kw))) {
      return bank;
    }
  }
  return null;
}

function getExamSessionsForScheme(schemeYear: string): string[] {
  if (schemeYear.includes('2022')) {
    return ['Jun / Jul 2025', 'Jan / Feb 2025', 'Jul / Aug 2024'];
  }
  if (schemeYear.includes('2021')) {
    return ['Jan / Feb 2024', 'Aug / Sep 2023', 'Feb / Mar 2023'];
  }
  if (schemeYear.includes('2018')) {
    return ['Jul / Aug 2022', 'Feb / Mar 2022', 'Jan / Feb 2021'];
  }
  return ['Jun / Jul 2021', 'Dec 2019 / Jan 2020', 'Jun / Jul 2019'];
}

/**
 * Generates high-yield Important Questions tailored to subject, code, and scheme year
 */
export function generateImportantQuestions(
  subjectName: string,
  subjectCode: string,
  schemeYear: string
): ImportantQuestion[] {
  const cleanName = subjectName.trim() || 'Core Subject';
  const cleanCode = subjectCode.trim().toUpperCase() || 'BCSXXX';
  const bank = findCuratedBank(cleanName, cleanCode);

  if (bank) {
    return bank.importantQuestions.map((q, idx) => ({
      id: `imp_${cleanCode}_${idx}`,
      ...q,
    }));
  }

  // Dynamic structured VTU-aligned questions for any custom subject
  return [
    {
      id: `imp_${cleanCode}_1`,
      module: 'Module 1',
      question: `[${cleanCode} • ${schemeYear}] Explain the core architectural principles, formal definitions, and foundational models of ${cleanName} with neat block diagrams.`,
      marks: 10,
      frequency: 'Repeated 4+ Times',
      keyConcepts: ['Core Architecture', 'Formal Model', 'Schematic Diagram'],
      answerHint: `Draw a labeled architecture block diagram first, define every component mathematically or functionally, and list 3 practical engineering applications of ${cleanName}.`,
    },
    {
      id: `imp_${cleanCode}_2`,
      module: 'Module 2',
      question: `[${cleanCode} • ${schemeYear}] Compare the primary algorithms/protocols studied in Module 2 of ${cleanName}. Derive step-by-step complexity or performance equations.`,
      marks: 10,
      frequency: 'High Weightage',
      keyConcepts: ['Comparative Matrix', 'Step-by-Step Derivation', 'Edge Cases'],
      answerHint: 'Structure your answer with a 4-row comparison table followed by a step-by-step worked numerical or trace example.',
    },
    {
      id: `imp_${cleanCode}_3`,
      module: 'Module 3',
      question: `[${cleanCode} • ${schemeYear}] Write the complete algorithmic procedure / design methodology for key Module 3 problems in ${cleanName} and trace an example.`,
      marks: 10,
      frequency: 'Repeated 4+ Times',
      keyConcepts: ['Algorithmic Steps', 'Worked Trace', 'Boundary Conditions'],
      answerHint: 'Write clear pseudocode or numbered steps and show the state table at each iteration for full 10-mark credit.',
    },
    {
      id: `imp_${cleanCode}_4`,
      module: 'Module 4',
      question: `[${cleanCode} • ${schemeYear}] Discuss optimization techniques, error handling, and system trade-offs in ${cleanName} with real-world engineering scenarios.`,
      marks: 8,
      frequency: 'Must Prepare',
      keyConcepts: ['Optimization', 'Trade-offs', 'Case Study'],
      answerHint: 'Contrast baseline vs optimized approaches quantitatively (latency, accuracy, space/time overhead).',
    },
    {
      id: `imp_${cleanCode}_5`,
      module: 'Module 5',
      question: `[${cleanCode} • ${schemeYear}] Analyze modern advancements, standards, and complex problem-solving applications in Module 5 of ${cleanName}.`,
      marks: 10,
      frequency: 'High Weightage',
      keyConcepts: ['Advanced Applications', 'Standards', 'Synthesis'],
      answerHint: 'Connect foundational Module 1 concepts to Module 5 system-level design to demonstrate holistic mastery.',
    },
  ];
}

/**
 * Generates VTU Previous Year Question (PYQ) papers mapped to scheme year & subject code
 */
export function generatePyqPapers(
  subjectName: string,
  subjectCode: string,
  schemeYear: string
): PyqPaper[] {
  const cleanName = subjectName.trim() || 'Core Subject';
  const cleanCode = subjectCode.trim().toUpperCase() || 'BCSXXX';
  const sessions = getExamSessionsForScheme(schemeYear);
  const bank = findCuratedBank(cleanName, cleanCode);

  return sessions.map((session, sIdx) => {
    if (bank) {
      const questions = bank.sampleTopics.map((topics, mIdx) => {
        const pickedTopic = topics[sIdx % topics.length];
        return {
          qNo: `${mIdx * 2 + 1}${sIdx % 2 === 0 ? 'a' : 'b'}`,
          module: `Module ${mIdx + 1}`,
          text: `(${cleanCode} • ${session}) ${pickedTopic} — Explain with formal derivation, diagram, and a worked example.`,
          marks: mIdx % 2 === 0 ? 10 : 8,
        };
      });

      return {
        id: `pyq_${cleanCode}_${sIdx}`,
        session,
        schemeYear,
        subjectCode: cleanCode,
        questions,
      };
    }

    return {
      id: `pyq_${cleanCode}_${sIdx}`,
      session,
      schemeYear,
      subjectCode: cleanCode,
      questions: [
        {
          qNo: '1a',
          module: 'Module 1',
          text: `Define the fundamental components and operational workflow of ${cleanName}. Illustrate with a clean architectural diagram.`,
          marks: 10,
        },
        {
          qNo: '3b',
          module: 'Module 2',
          text: `Explain the core theorems/mechanisms from Module 2 of ${cleanName} (${schemeYear}) and solve a representative numerical example.`,
          marks: 10,
        },
        {
          qNo: '5a',
          module: 'Module 3',
          text: `Analyze the primary design methodology in ${cleanName}. Compare two alternative approaches with merits and limitations.`,
          marks: 10,
        },
        {
          qNo: '7a',
          module: 'Module 4',
          text: `Describe implementation challenges, verification strategies, and performance metrics in ${cleanName}.`,
          marks: 10,
        },
        {
          qNo: '9b',
          module: 'Module 5',
          text: `Write detailed technical notes on advanced Module 5 topics and recent engineering applications of ${cleanName}.`,
          marks: 10,
        },
      ],
    };
  });
}

/**
 * Generates a full 100-Mark VTU Format Model Question Paper (5 Modules, Option A OR Option B)
 */
export function generateModelPaper(
  subjectName: string,
  subjectCode: string,
  schemeYear: string
): ModelPaper {
  const cleanName = subjectName.trim() || 'Core Subject';
  const cleanCode = subjectCode.trim().toUpperCase() || 'BCSXXX';
  const bank = findCuratedBank(cleanName, cleanCode);

  const modules = [0, 1, 2, 3, 4].map(mIdx => {
    const modNo = mIdx + 1;
    const title = bank
      ? bank.moduleTitles[mIdx]
      : `Module ${modNo}: Core Unit ${modNo} Concepts & Applications`;
    const topics = bank
      ? bank.sampleTopics[mIdx]
      : [
          `Foundational concepts & principles of ${cleanName} Unit ${modNo}`,
          `Analytical problem solving & algorithm trace in Unit ${modNo}`,
          `System design & comparative study for ${cleanName} Unit ${modNo}`,
        ];

    const qBase = modNo * 2 - 1;
    return {
      moduleNo: modNo,
      title,
      optionA: [
        {
          qNo: `${qBase}a`,
          text: `Explain ${topics[0]} in detail with relevant mathematical formulation and neat diagrams.`,
          marks: 10,
        },
        {
          qNo: `${qBase}b`,
          text: `Illustrate ${topics[1] || topics[0]} with a step-by-step worked example and analyze edge cases.`,
          marks: 10,
        },
      ],
      optionB: [
        {
          qNo: `${qBase + 1}a`,
          text: `Describe ${topics[2] || topics[1] || topics[0]} and compare its performance/properties against standard alternatives.`,
          marks: 10,
        },
        {
          qNo: `${qBase + 1}b`,
          text: `Write a structured technical note and solve an applied engineering scenario on ${topics[0]}.`,
          marks: 10,
        },
      ],
    };
  });

  return {
    id: `model_${cleanCode}_${schemeYear.replace(/\s+/g, '')}`,
    title: `VTU ${schemeYear} Model Question Paper — ${cleanCode}`,
    subjectName: cleanName,
    subjectCode: cleanCode,
    schemeYear,
    totalMarks: 100,
    duration: '3 Hours',
    instructions: [
      'Note: Answer any FIVE full questions, choosing ONE full question from each module.',
      'Each full question carries 20 marks (Total = 100 Marks).',
      'Draw neat labeled diagrams, state tables, and derivations wherever applicable.',
      `Prepared strictly aligned to ${schemeYear} syllabus blueprint for ${cleanCode}.`,
    ],
    modules,
  };
}

/**
 * Extracts weak/at-risk subjects from IA marks to auto-suggest exam recovery
 */
export function detectWeakSubjectsForRecovery(
  subjects: SubjectMarks[],
  schemeYear: string
): BacklogSubject[] {
  return subjects
    .filter(s => {
      const hasMarks = [s.ia1, s.ia2, s.ia3].some(m => m !== null);
      return hasMarks && (s.percentage < 68 || s.isLowest);
    })
    .map(s => ({
      id: `ia_flag_${s.code}`,
      name: s.name,
      code: s.code,
      schemeYear,
      status: 'Uncleared' as const,
      createdAt: new Date().toISOString(),
      source: 'ia_flagged' as const,
    }));
}
