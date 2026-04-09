import { InternalCourse } from './types';

export const TARGET_COURSES: Record<string, InternalCourse> = {
  'cs101': { 
    id: 'cs101', 
    code: 'CS101', 
    title: 'Introduction to Programming', 
    credits: 3,
    clos: [
      'Write basic programs in a high-level language',
      'Understand control structures and data types',
      'Implement simple algorithms'
    ],
    topics: [
      'Variables & Data Types',
      'Control Flow (If/Else, Loops)',
      'Functions & Scope'
    ]
  },
  'cs102': { 
    id: 'cs102', 
    code: 'CS102', 
    title: 'Data Structures', 
    credits: 3,
    clos: [
      'Implement basic data structures',
      'Understand memory management',
      'Analyze space and time complexity'
    ],
    topics: [
      'Arrays & Linked Lists',
      'Stacks & Queues',
      'Trees & Graphs'
    ]
  },
  'cs103': { 
    id: 'cs103', 
    code: 'CS103', 
    title: 'Algorithms', 
    credits: 3,
    clos: [
      'Apply sorting and searching algorithms',
      'Understand dynamic programming',
      'Analyze algorithm efficiency'
    ],
    topics: [
      'Sorting Algorithms',
      'Searching Algorithms',
      'Big O Notation'
    ]
  },
  'cs104': { 
    id: 'cs104', 
    code: 'CS104', 
    title: 'Database Systems', 
    credits: 3,
    clos: [
      'Design relational schemas',
      'Write SQL queries',
      'Understand normalization'
    ],
    topics: [
      'Relational Algebra',
      'SQL',
      'Normalization'
    ]
  },
  'cs201': { 
    id: 'cs201', 
    code: 'CS201', 
    title: 'Fundamentals of Software Engineering', 
    credits: 3,
    clos: [
      'Apply software engineering principles to complex problems',
      'Design software architectures using standard patterns',
      'Demonstrate proficiency in software testing methodologies'
    ],
    topics: [
      'Software Development Life Cycle (SDLC)',
      'Requirements Engineering',
      'Architectural Design',
      'Software Testing & Quality Assurance'
    ]
  },
  'math200': { 
    id: 'math200', 
    code: 'MATH200', 
    title: 'Discrete Structures', 
    credits: 4,
    clos: [
      'Analyze discrete mathematical structures',
      'Apply logic and proof techniques',
      'Solve problems using graph theory and combinatorics'
    ],
    topics: [
      'Set Theory',
      'Propositional & Predicate Logic',
      'Graph Theory',
      'Recursion & Induction'
    ]
  },
  'db301': { 
    id: 'db301', 
    code: 'DB301', 
    title: 'Database Systems', 
    credits: 3,
    clos: [
      'Design relational database schemas',
      'Write complex SQL queries',
      'Understand database normalization and indexing'
    ],
    topics: [
      'Relational Model',
      'Entity-Relationship (ER) Modeling',
      'SQL (DDL, DML)',
      'Normalization (1NF, 2NF, 3NF)'
    ]
  },
};
