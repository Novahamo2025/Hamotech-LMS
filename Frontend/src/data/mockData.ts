import { 
  Course, 
  Module, 
  TopicTutorial, 
  MCQSet, 
  MCQQuestion, 
  ProjectDetails, 
  VideoRecording, 
  DoubtItem, 
  ProgressReport, 
  NotificationItem,
  User
} from '../types';

export const MOCK_CURRENT_USER: User = {
  id: 'usr_std_101',
  fullName: 'Arun Kumar',
  email: 'arun.kumar@student.hamotech.com',
  mobile: '+91 98765 43210',
  college: 'JNTU College of Engineering, Hyderabad',
  studentId: 'HT-PY-2026-089',
  role: 'student',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
  enrolledCourseId: 'crs_py_101',
  batchId: 'BATCH_2026_A1',
  currentModuleId: 'mod_02',
  profileCompleted: true,
  createdAt: '2026-09-01T08:00:00Z',
};

export const MOCK_TRAINER_USER: User = {
  id: 'usr_trn_201',
  fullName: 'Dr. Suresh Varma',
  email: 'suresh.varma@hamotech.com',
  mobile: '+91 98480 12345',
  college: 'HAMOTECH IT Solutions Senior Faculty',
  studentId: 'HT-FAC-012',
  role: 'trainer',
  avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
  profileCompleted: true,
  createdAt: '2026-01-10T08:00:00Z',
};

export const MOCK_CONTENT_ADMIN_USER: User = {
  id: 'usr_adm_301',
  fullName: 'Priya Narayanan',
  email: 'priya.n@hamotech.com',
  mobile: '+91 94440 98765',
  college: 'HAMOTECH Curriculum Directorate',
  role: 'content_admin',
  avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80',
  profileCompleted: true,
  createdAt: '2026-01-15T08:00:00Z',
};

export const MOCK_LMS_ADMIN_USER: User = {
  id: 'usr_lms_401',
  fullName: 'Rajesh Sharma',
  email: 'admin@hamotech.com',
  mobile: '+91 98110 54321',
  college: 'HAMOTECH Operations',
  role: 'lms_admin',
  avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=250&q=80',
  profileCompleted: true,
  createdAt: '2026-01-01T08:00:00Z',
};

export const MOCK_COURSES: Course[] = [
  {
    id: 'crs_py_101',
    code: 'HT-FS-PY',
    title: 'Full Stack Python & Enterprise AI Engineering',
    description: 'Master complete Python programming from fundamentals to microservices, FastAPI, asynchronous programming, databases, and LLM applications with industry projects.',
    thumbnail: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=600&q=80',
    level: 'Beginner',
    duration: '16 Weeks',
    totalModules: 4,
    totalTopics: 32,
    enrolledCount: 420,
    rating: 4.9,
    isEnrolled: true,
  },
  {
    id: 'crs_java_201',
    code: 'HT-FS-JAVA',
    title: 'Enterprise Java, Spring Boot & Cloud Microservices',
    description: 'Comprehensive enterprise backend engineering with Java 21, Spring Boot 3, Hibernate, Kafka, Docker and AWS cloud deployment.',
    thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80',
    level: 'Intermediate',
    duration: '20 Weeks',
    totalModules: 5,
    totalTopics: 40,
    enrolledCount: 380,
    rating: 4.8,
    isEnrolled: false,
  },
  {
    id: 'crs_react_301',
    code: 'HT-FE-REACT',
    title: 'Modern Frontend Architecture with React, TypeScript & Next.js',
    description: 'Production-grade single page applications, state machines, component design systems, Tailwind CSS, TanStack Query and SSR.',
    thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=600&q=80',
    level: 'Intermediate',
    duration: '12 Weeks',
    totalModules: 4,
    totalTopics: 28,
    enrolledCount: 295,
    rating: 4.95,
    isEnrolled: false,
  }
];

export const MOCK_MODULES: Module[] = [
  {
    id: 'mod_01',
    courseId: 'crs_py_101',
    order: 1,
    title: 'Module 1: Python Fundamentals & Data Structures',
    description: 'Variables, memory models, operators, lists, tuples, dictionaries, sets and core data handling in Python.',
    state: 'PASSED',
    completionPercentage: 100,
    totalTopics: 8,
    completedTopics: 8,
    assessmentScore: 88,
    projectStatus: 'APPROVED',
    unlockRequirements: {
      previousModulePassed: true,
      minAssessmentScore: 70,
      projectsCompleted: true,
      description: 'Orientation prerequisite verified upon batch enrollment.',
    },
    topics: [
      { id: 'top_01', moduleId: 'mod_01', order: 1, title: 'Introduction to Python & Setup', durationMinutes: 25, isCompleted: true, hasPractice: true, hasGame: true },
      { id: 'top_02', moduleId: 'mod_01', order: 2, title: 'Variables and Dynamic Typing', durationMinutes: 30, isCompleted: true, hasPractice: true, hasGame: true },
      { id: 'top_03', moduleId: 'mod_01', order: 3, title: 'Primitive Data Types & Type Casting', durationMinutes: 35, isCompleted: true, hasPractice: true, hasGame: false },
      { id: 'top_04', moduleId: 'mod_01', order: 4, title: 'Python Lists and Mutability', durationMinutes: 45, isCompleted: true, hasPractice: true, hasGame: true },
      { id: 'top_05', moduleId: 'mod_01', order: 5, title: 'Tuples and Immutability Safeguards', durationMinutes: 30, isCompleted: true, hasPractice: true, hasGame: false },
      { id: 'top_06', moduleId: 'mod_01', order: 6, title: 'Dictionaries & Key-Value Hashing', durationMinutes: 40, isCompleted: true, hasPractice: true, hasGame: true },
      { id: 'top_07', moduleId: 'mod_01', order: 7, title: 'Sets & Venn Operations', durationMinutes: 30, isCompleted: true, hasPractice: true, hasGame: false },
      { id: 'top_08', moduleId: 'mod_01', order: 8, title: 'String Manipulation & Slicing', durationMinutes: 45, isCompleted: true, hasPractice: true, hasGame: true },
    ]
  },
  {
    id: 'mod_02',
    courseId: 'crs_py_101',
    order: 2,
    title: 'Module 2: Control Flow, Iterations & Functions',
    description: 'Conditional statements, while and for loops, loop control (break/continue/pass), nested loops, and modular function architecture.',
    state: 'IN_PROGRESS',
    completionPercentage: 62,
    totalTopics: 8,
    completedTopics: 5,
    assessmentScore: 78,
    projectStatus: 'UNDER_REVIEW',
    unlockRequirements: {
      previousModulePassed: true,
      minAssessmentScore: 70,
      projectsCompleted: true,
      description: 'Requires completion of Module 1 with minimum 70/100 assessment score.',
    },
    topics: [
      { id: 'top_09', moduleId: 'mod_02', order: 1, title: 'Conditional Branching: if, elif, else', durationMinutes: 35, isCompleted: true, hasPractice: true, hasGame: true },
      { id: 'top_10', moduleId: 'mod_02', order: 2, title: 'While Loops and Sentinel Conditions', durationMinutes: 40, isCompleted: true, hasPractice: true, hasGame: true },
      { id: 'top_11', moduleId: 'mod_02', order: 3, title: 'For Loops, Range & Iterables', durationMinutes: 45, isCompleted: true, hasPractice: true, hasGame: true, recordingUrl: 'https://sample-videos.com/video321/mp4/720/big_buck_bunny_720p_1mb.mp4' },
      { id: 'top_12', moduleId: 'mod_02', order: 4, title: 'Break, Continue and Else in Loops', durationMinutes: 35, isCompleted: true, hasPractice: true, hasGame: true },
      { id: 'top_13', moduleId: 'mod_02', order: 5, title: 'Nested Loops & 2D Pattern Generation', durationMinutes: 50, isCompleted: true, hasPractice: true, hasGame: true },
      { id: 'top_14', moduleId: 'mod_02', order: 6, title: 'Defining Functions & Scope (LEGB)', durationMinutes: 45, isCompleted: false, hasPractice: true, hasGame: true },
      { id: 'top_15', moduleId: 'mod_02', order: 7, title: '*args, **kwargs and Default Arguments', durationMinutes: 40, isCompleted: false, hasPractice: true, hasGame: false },
      { id: 'top_16', moduleId: 'mod_02', order: 8, title: 'Lambda Expressions & Higher-Order Functions', durationMinutes: 50, isCompleted: false, hasPractice: true, hasGame: true },
    ]
  },
  {
    id: 'mod_03',
    courseId: 'crs_py_101',
    order: 3,
    title: 'Module 3: Object-Oriented Programming & File I/O',
    description: 'Classes, objects, inheritance, polymorphism, encapsulation, magic dunder methods, exception handling, and file streaming.',
    state: 'AVAILABLE',
    completionPercentage: 0,
    totalTopics: 8,
    completedTopics: 0,
    assessmentScore: 0,
    projectStatus: 'NOT_STARTED',
    unlockRequirements: {
      previousModulePassed: true,
      minAssessmentScore: 70,
      projectsCompleted: true,
      description: 'Requires completion of Module 2 with minimum 70/100 assessment score.',
    },
    topics: [
      { id: 'top_17', moduleId: 'mod_03', order: 1, title: 'OOP Foundations: Classes and __init__', durationMinutes: 40, isCompleted: false, hasPractice: true, hasGame: true },
      { id: 'top_18', moduleId: 'mod_03', order: 2, title: 'Instance vs Class Variables', durationMinutes: 35, isCompleted: false, hasPractice: true, hasGame: false },
      { id: 'top_19', moduleId: 'mod_03', order: 3, title: 'Inheritance & Method Overriding', durationMinutes: 45, isCompleted: false, hasPractice: true, hasGame: true },
      { id: 'top_20', moduleId: 'mod_03', order: 4, title: 'Multiple Inheritance & MRO', durationMinutes: 40, isCompleted: false, hasPractice: true, hasGame: false },
      { id: 'top_21', moduleId: 'mod_03', order: 5, title: 'Encapsulation, Getters & @property', durationMinutes: 40, isCompleted: false, hasPractice: true, hasGame: true },
      { id: 'top_22', moduleId: 'mod_03', order: 6, title: 'Polymorphism & Abstract Base Classes', durationMinutes: 45, isCompleted: false, hasPractice: true, hasGame: false },
      { id: 'top_23', moduleId: 'mod_03', order: 7, title: 'Exception Handling: try, except, finally', durationMinutes: 35, isCompleted: false, hasPractice: true, hasGame: true },
      { id: 'top_24', moduleId: 'mod_03', order: 8, title: 'File Handling: Context Managers (with)', durationMinutes: 45, isCompleted: false, hasPractice: true, hasGame: true },
    ]
  },
  {
    id: 'mod_04',
    courseId: 'crs_py_101',
    order: 4,
    title: 'Module 4: Web Frameworks, APIs & Real-world Deployment',
    description: 'FastAPI, Pydantic schemas, SQLAlchemy ORM, JWT authentication, asynchronous tasks, Docker containers, and live deployment.',
    state: 'LOCKED',
    completionPercentage: 0,
    totalTopics: 8,
    completedTopics: 0,
    assessmentScore: 0,
    projectStatus: 'NOT_STARTED',
    unlockRequirements: {
      previousModulePassed: false,
      minAssessmentScore: 70,
      projectsCompleted: false,
      description: 'Eligibility locked by backend. Complete Module 3 assessment with >= 70% and submit Module 3 live project.',
    },
    topics: [
      { id: 'top_25', moduleId: 'mod_04', order: 1, title: 'Intro to Web APIs & REST Standards', durationMinutes: 40, isCompleted: false, hasPractice: true, hasGame: false },
      { id: 'top_26', moduleId: 'mod_04', order: 2, title: 'FastAPI Architecture & Route Handlers', durationMinutes: 50, isCompleted: false, hasPractice: true, hasGame: true },
      { id: 'top_27', moduleId: 'mod_04', order: 3, title: 'Request Validation with Pydantic', durationMinutes: 45, isCompleted: false, hasPractice: true, hasGame: true },
      { id: 'top_28', moduleId: 'mod_04', order: 4, title: 'Database Integration with SQLAlchemy ORM', durationMinutes: 60, isCompleted: false, hasPractice: true, hasGame: false },
      { id: 'top_29', moduleId: 'mod_04', order: 5, title: 'Authentication & Security with JWT', durationMinutes: 55, isCompleted: false, hasPractice: true, hasGame: true },
      { id: 'top_30', moduleId: 'mod_04', order: 6, title: 'Asynchronous Programming with Async/Await', durationMinutes: 50, isCompleted: false, hasPractice: true, hasGame: true },
      { id: 'top_31', moduleId: 'mod_04', order: 7, title: 'Containerizing Python Apps with Docker', durationMinutes: 45, isCompleted: false, hasPractice: true, hasGame: false },
      { id: 'top_32', moduleId: 'mod_04', order: 8, title: 'Capstone Project Review & Graduation', durationMinutes: 90, isCompleted: false, hasPractice: true, hasGame: false },
    ]
  }
];

// Rich Multi-Language Tutorial for Topic 11: For Loops, Range & Iterables
export const MOCK_TOPIC_TUTORIAL: Record<string, TopicTutorial> = {
  'top_11': {
    id: 'top_11',
    moduleId: 'mod_02',
    moduleTitle: 'Module 2: Control Flow, Iterations & Functions',
    order: 3,
    language: 'en',
    recordingUrl: 'https://sample-videos.com/video321/mp4/720/big_buck_bunny_720p_1mb.mp4',
    nextTopicId: 'top_12',
    prevTopicId: 'top_10',
    defaultCode: `# Python For Loop Demonstration
# Calculate the running total of item prices and apply student discount

prices = [120, 450, 300, 890, 240]
total = 0

print("Processing item checkout cart:")
for index, price in enumerate(prices, start=1):
    discounted = price * 0.90  # 10% student discount
    total += discounted
    print(f"Item #{index}: Original ₹{price} -> Discounted ₹{discounted:.2f}")

print("-" * 35)
print(f"Final Cart Total Payable: ₹{total:.2f}")
`,
    content: {
      title: 'For Loops, Range() and Iterables in Python',
      learningObjectives: [
        'Understand how Python handles sequence iteration using the iterator protocol.',
        'Master the range(start, stop, step) generator function.',
        'Iterate across strings, lists, dictionaries, and tuple unpackings with enumerate().',
        'Analyze computational complexity and avoid off-by-one boundary bugs.',
        'Solve 5 industry-grade practical exercises with automated test cases.'
      ],
      simpleExplanation: 'In Python, a for loop is an iterator-based loop that steps through items of any sequence (such as a list, string, or range) one by one. Unlike traditional C or Java index-increment loops, Python extracts each item directly into a target variable, making your code readable and free of index out-of-bounds crashes.',
      whyThisMatters: 'Almost every enterprise application processes collections of records: payroll batches, database query results, sensor streams, or API response lists. Writing clean, expressive loops is the bedrock of performant software development.',
      syntaxExplanation: `for variable in iterable:
    # Executed once for every item in iterable
    statements_to_execute
else:
    # Optional: runs when loop finishes normally (without a break)`,
      lineByLineExplanation: [
        { line: 1, code: 'prices = [120, 450, 300, 890, 240]', explanation: 'Initializes a Python list containing integers representing shopping cart prices.' },
        { line: 2, code: 'total = 0', explanation: 'Declares an accumulator variable initialized to zero before the iteration begins.' },
        { line: 4, code: 'for index, price in enumerate(prices, start=1):', explanation: 'Uses the built-in enumerate() function to simultaneously unpack the 1-based index and current element.' },
        { line: 5, code: '    discounted = price * 0.90', explanation: 'Applies a 10% discount multiplier inside the loop body with standard 4-space indentation.' },
        { line: 6, code: '    total += discounted', explanation: 'Accumulates the discounted price into the running total accumulator.' },
        { line: 7, code: '    print(f"Item #{index}: Original ₹{price} -> Discounted ₹{discounted:.2f}")', explanation: 'Formats output using Python 3 f-strings with precision specifier .2f.' },
        { line: 9, code: 'print("-" * 35)', explanation: 'Python string repetition operator creates a clean separator line.' },
        { line: 10, code: 'print(f"Final Cart Total Payable: ₹{total:.2f}")', explanation: 'Outputs the aggregated result after loop completion.' }
      ],
      inputOutputExamples: [
        {
          input: 'range(1, 6)',
          output: '1, 2, 3, 4, 5',
          note: 'The stop parameter (6) is non-inclusive.'
        },
        {
          input: 'range(10, 0, -2)',
          output: '10, 8, 6, 4, 2',
          note: 'Negative step enables reverse iteration without slicing memory duplication.'
        },
        {
          input: "['HT-A', 'HT-B', 'HT-C'] with enumerate()",
          output: '(0, HT-A), (1, HT-B), (2, HT-C)',
          note: 'Yields tuple of (index, value) cleanly.'
        }
      ],
      commonMistakes: [
        {
          mistake: 'Modifying a list while actively iterating over it.',
          fix: 'Iterate over a shallow copy like for item in my_list[:]: or use a list comprehension.',
          why: 'Altering list length shifts indices, causing elements to be skipped silently.'
        },
        {
          mistake: 'Assuming range(1, 10) includes the number 10.',
          fix: 'Always provide upper_bound + 1, e.g., range(1, 11).',
          why: 'Python uses zero-indexed half-open intervals [start, stop).'
        },
        {
          mistake: 'Using range(len(items)) when only the items are needed.',
          fix: 'Directly write for item in items: or use enumerate(items) if indices are needed.',
          why: 'Idiomatic Python avoids manual subscript indexing which reduces performance and clarity.'
        }
      ],
      realWorldApplication: 'HAMOTECH LMS uses for loop iteration when streaming live attendance logs, checking batch student quiz attempts, calculating weighted CGPA aggregates, and processing automated email dispatch queues in distributed worker pools.'
    },
    exercises: [
      {
        id: 'ex_1',
        title: 'Exercise 1: Even Numbers Accumulator',
        difficulty: 'Easy',
        description: 'Write a function sum_even_numbers(n) that accepts a positive integer n and returns the sum of all even numbers between 1 and n inclusive using a for loop.',
        starterCode: `def sum_even_numbers(n: int) -> int:
    total = 0
    # Write your for loop here
    
    return total

# Test your code
print(sum_even_numbers(10)) # Expected: 30 (2 + 4 + 6 + 8 + 10)
`,
        solutionCode: `def sum_even_numbers(n: int) -> int:
    total = 0
    for i in range(2, n + 1, 2):
        total += i
    return total`,
        hints: [
          'Use the step parameter in range(): range(2, n + 1, 2).',
          'Ensure the stop condition includes n by passing n + 1.'
        ],
        testCases: [
          { input: 'sum_even_numbers(10)', expectedOutput: '30' },
          { input: 'sum_even_numbers(6)', expectedOutput: '12' },
          { input: 'sum_even_numbers(1)', expectedOutput: '0' },
          { input: 'sum_even_numbers(20)', expectedOutput: '110', isHidden: true }
        ],
        isCompleted: true
      },
      {
        id: 'ex_2',
        title: 'Exercise 2: Vowel Counter in Strings',
        difficulty: 'Easy',
        description: 'Iterate through a given text string and count the total occurrences of vowels (a, e, i, o, u, case-insensitive).',
        starterCode: `def count_vowels(text: str) -> int:
    vowels = "aeiou"
    count = 0
    # Complete the loop
    
    return count

print(count_vowels("Hamotech IT Solutions")) # Expected: 7
`,
        hints: [
          'Convert the string to lowercase using text.lower() before or during comparison.',
          'Use the in operator: if char in vowels:'
        ],
        testCases: [
          { input: 'count_vowels("Hamotech IT Solutions")', expectedOutput: '7' },
          { input: 'count_vowels("Python")', expectedOutput: '1' },
          { input: 'count_vowels("Rhythm")', expectedOutput: '0' }
        ],
        isCompleted: true
      },
      {
        id: 'ex_3',
        title: 'Exercise 3: Student Grade Classifier Batcher',
        difficulty: 'Medium',
        description: 'Given a list of student marks [85, 92, 45, 68, 74], return a dictionary with counts of Distinction (>=80), First Class (60-79), and Remedial (<60).',
        starterCode: `def classify_grades(marks: list[int]) -> dict:
    summary = {"Distinction": 0, "First Class": 0, "Remedial": 0}
    # Loop through marks and populate summary
    
    return summary

print(classify_grades([85, 92, 45, 68, 74]))
`,
        hints: [
          'Use if-elif-else statements inside the for mark in marks loop.',
          'Increment dictionary values directly with summary["Distinction"] += 1'
        ],
        testCases: [
          { input: 'classify_grades([85, 92, 45, 68, 74])', expectedOutput: "{'Distinction': 2, 'First Class': 2, 'Remedial': 1}" },
          { input: 'classify_grades([50, 40, 30])', expectedOutput: "{'Distinction': 0, 'First Class': 0, 'Remedial': 3}" }
        ],
        isCompleted: false
      },
      {
        id: 'ex_4',
        title: 'Exercise 4: Fibonacci Sequence Generator',
        difficulty: 'Medium',
        description: 'Generate the first n terms of the Fibonacci sequence [0, 1, 1, 2, 3, 5...] using an iterative loop.',
        starterCode: `def generate_fibonacci(n: int) -> list[int]:
    if n <= 0:
        return []
    if n == 1:
        return [0]
    fib = [0, 1]
    # Complete iteration for remaining items
    
    return fib

print(generate_fibonacci(6)) # [0, 1, 1, 2, 3, 5]
`,
        hints: [
          'Loop from range(2, n).',
          'Next term is fib[-1] + fib[-2].'
        ],
        testCases: [
          { input: 'generate_fibonacci(6)', expectedOutput: '[0, 1, 1, 2, 3, 5]' },
          { input: 'generate_fibonacci(2)', expectedOutput: '[0, 1]' },
          { input: 'generate_fibonacci(1)', expectedOutput: '[0]' }
        ],
        isCompleted: false
      },
      {
        id: 'ex_5',
        title: 'Exercise 5: Matrix Transpose Without External Libraries',
        difficulty: 'Hard',
        description: 'Given a 2D matrix (list of lists), write a nested for loop to compute and return its transposed matrix.',
        starterCode: `def transpose_matrix(matrix: list[list[int]]) -> list[list[int]]:
    # Write nested loops to build transposed matrix
    rows = len(matrix)
    cols = len(matrix[0])
    transposed = []
    
    return transposed

print(transpose_matrix([[1, 2, 3], [4, 5, 6]])) # [[1, 4], [2, 5], [3, 6]]
`,
        hints: [
          'Iterate column index c from 0 to cols, then row index r from 0 to rows.',
          'Construct a new row list for each column and append to transposed.'
        ],
        testCases: [
          { input: 'transpose_matrix([[1, 2, 3], [4, 5, 6]])', expectedOutput: '[[1, 4], [2, 5], [3, 6]]' },
          { input: 'transpose_matrix([[7, 8], [9, 10]])', expectedOutput: '[[7, 9], [8, 10]]' }
        ],
        isCompleted: false
      }
    ]
  }
};

// Regional Language localizations for Topic 11
export const MOCK_TOPIC_LOCALIZATIONS: Record<string, Record<string, Partial<TopicTutorial['content']>>> = {
  'top_11': {
    'te': {
      title: 'పైథాన్ లో ఫర్ లూప్స్, రేంజ్() మరియు ఇటరేబుల్స్ (For Loops & Range in Telugu)',
      simpleExplanation: 'పైథాన్ లో for loop అనేది ఏదైనా డేటా సీక్వెన్స్ (లిస్ట్, టపుల్, స్ట్రింగ్ లేదా రేంజ్) లోని ప్రతీ ఎలిమెంట్ ని ఒక్కొక్కటిగా ప్రాసెస్ చేయడానికి ఉపయోగపడుతుంది. C లేదా Java భాషల్లో లాగా ఇండెక్స్ కౌంటర్ ని మాన్యువల్ గా పెంచాల్సిన అవసరం లేకుండా, పైథాన్ ఆటోమేటిక్ గా ఎలిమెంట్లను మనకు అందిస్తుంది.',
      whyThisMatters: 'సాఫ్ట్‌వేర్ డెవలప్‌మెంట్‌లో వేల కొద్దీ రికార్డులు లేదా యూజర్ డేటాను క్రమపద్ధతిలో ప్రాసెస్ చేయడానికి లూప్స్ అత్యంత ముఖ్యమైన సాధనం. HAMOTECH కోచింగ్ లో రియల్ టైమ్ ప్రోగ్రామింగ్ ప్రాక్టీస్ కోసం దీన్ని నేర్చుకోవడం కీలకం.',
      realWorldApplication: 'HAMOTECH LMS లో విద్యార్థుల హాజరు రికార్డులను చెక్ చేయడానికి, ఆటోమేటిక్ మార్కుల సగటును లెక్కించడానికి ఫర్ లూప్స్ ఉపయోగించబడతాయి.'
    },
    'ta': {
      title: 'பைத்தானில் For Loops, Range() மற்றும் Iterables (For Loops in Tamil)',
      simpleExplanation: 'பைத்தானில் for loop என்பது பட்டியல்கள் (Lists), எழுத்துசரங்கள் (Strings) அல்லது range போன்ற வரிசைகளில் உள்ள ஒவ்வொரு உறுப்பையும் வரிசையாக அணுக பயன்படும் எளிய முறையாகும். C அல்லது Java போன்று மாறிகளை நாம் தானாக அதிகரிக்க வேண்டியதில்லை.',
      whyThisMatters: 'மென்பொருள் நிறுவனங்களில் ஆயிரக்கணக்கான தரவுகளை வரிசையாக அலசி முடிவுகளை உருவாக்க லூப்கள் இன்றியமையாதவை. HAMOTECH நிறுவனத்தின் பயிற்சியில் உண்மையான தொழில்முறை பயன்பாடுகளை உருவாக்க இது அடித்தளமாகும்.',
      realWorldApplication: 'மாணவர்களின் தேர்வுக் குறியீடுகளை சரிபார்க்கவும், தானியங்கி மதிப்பீட்டு அறிக்கைகளைத் தொகுக்கவும் பயன்பாடுகளில் For Loops உபயோகிக்கப்படுகிறது.'
    }
  }
};

// 20 Separate MCQ Practice Sets for Module 2 (Requirement 10)
export const MOCK_MCQ_SETS: MCQSet[] = Array.from({ length: 20 }, (_, i) => {
  const setNumber = i + 1;
  const isCompleted = setNumber <= 6;
  const difficulties: ('Easy' | 'Medium' | 'Hard')[] = ['Easy', 'Easy', 'Medium', 'Medium', 'Hard'];
  const difficulty = difficulties[i % 5];
  
  return {
    id: `mcq_set_${setNumber}`,
    moduleId: 'mod_02',
    setNumber,
    title: `Practice Set ${setNumber}: ${
      setNumber <= 4 ? 'Loop Fundamentals & Range()' :
      setNumber <= 8 ? 'Break, Continue & Pass Semantics' :
      setNumber <= 12 ? 'Nested Loops & Complex Iterators' :
      setNumber <= 16 ? 'Function Scope, LEGB & Closures' :
      'Advanced Itertools & Generators'
    }`,
    questionCount: 10,
    difficulty,
    isCompleted,
    bestScore: isCompleted ? Math.floor(75 + (i * 4) % 25) : undefined,
    maxScore: 100,
    totalAttempts: isCompleted ? (i % 3) + 1 : 0,
    lastAttemptDate: isCompleted ? `2026-10-${10 + i}T14:30:00Z` : undefined,
  };
});

// Questions for MCQ Practice Set 1
export const MOCK_MCQ_QUESTIONS: MCQQuestion[] = [
  {
    id: 'q1',
    question: 'What is the output of the following Python code snippet?',
    codeSnippet: `for i in range(1, 5, 2):
    print(i, end=" ")`,
    options: [
      { id: 'opt_a', text: '1 2 3 4 5' },
      { id: 'opt_b', text: '1 3' },
      { id: 'opt_c', text: '1 3 5' },
      { id: 'opt_d', text: '2 4' }
    ],
    correctOptionId: 'opt_b',
    explanation: 'range(start, stop, step) starts at 1, increments by 2 (1 + 2 = 3), and stops before reaching 5. Thus it outputs "1 3 ".',
    difficulty: 'Easy'
  },
  {
    id: 'q2',
    question: 'What will be printed when executing this loop with an else clause?',
    codeSnippet: `for x in range(3):
    if x == 1:
        pass
    print(x, end="")
else:
    print("Done")`,
    options: [
      { id: 'opt_a', text: '012Done' },
      { id: 'opt_b', text: '02Done' },
      { id: 'opt_c', text: '012' },
      { id: 'opt_d', text: 'SyntaxError' }
    ],
    correctOptionId: 'opt_a',
    explanation: 'The "pass" keyword does not break or skip iteration (unlike continue); the else clause executes after the loop completes without break.',
    difficulty: 'Medium'
  },
  {
    id: 'q3',
    question: 'Which built-in function returns both the counter index and the iterable element simultaneously?',
    options: [
      { id: 'opt_a', text: 'zip()' },
      { id: 'opt_b', text: 'enumerate()' },
      { id: 'opt_c', text: 'counter()' },
      { id: 'opt_d', text: 'iter()' }
    ],
    correctOptionId: 'opt_b',
    explanation: 'enumerate(iterable, start=0) yields (index, value) tuples during iteration.',
    difficulty: 'Easy'
  },
  {
    id: 'q4',
    question: 'What happens when modifying a dictionary size during active iteration in Python 3?',
    codeSnippet: `d = {'a': 1, 'b': 2}
for k in d:
    if k == 'a':
        del d['b']`,
    options: [
      { id: 'opt_a', text: 'Silently succeeds and skips key "b"' },
      { id: 'opt_b', text: 'Raises RuntimeError: dictionary changed size during iteration' },
      { id: 'opt_c', text: 'Returns None' },
      { id: 'opt_d', text: 'Infinite loop' }
    ],
    correctOptionId: 'opt_b',
    explanation: 'Python dictionary views raise RuntimeError if keys are inserted or deleted during active iteration.',
    difficulty: 'Hard'
  },
  {
    id: 'q5',
    question: 'What is the evaluation result of list(range(5, 2, -1))?',
    options: [
      { id: 'opt_a', text: '[5, 4, 3, 2]' },
      { id: 'opt_b', text: '[5, 4, 3]' },
      { id: 'opt_c', text: '[]' },
      { id: 'opt_d', text: '[5, 3]' }
    ],
    correctOptionId: 'opt_b',
    explanation: 'With negative step -1, it starts at 5 and steps down until 3, stopping before the end bound 2.',
    difficulty: 'Easy'
  }
];

// Live Project Data
export const MOCK_PROJECT_DETAILS: ProjectDetails = {
  id: 'prj_mod_02',
  moduleId: 'mod_02',
  title: 'Real-time Retail Inventory & Sales Analytics CLI',
  description: 'Design and build an industrial-strength command-line inventory tracker capable of processing sales logs, calculating tax tiers, warning on stock depletion, and persisting structured audit logs.',
  problemStatement: 'Retail warehouse clerks need a resilient, interactive CLI application to log sales transactions, restock items, apply discount promotional codes, and generate end-of-shift revenue summaries without crashing on unexpected terminal inputs.',
  deliverables: [
    'A modular Python application with separated business logic (inventory.py, analytics.py, cli.py).',
    'Demonstration of nested loops, dictionary state persistence, and robust exception handling.',
    'Automated unit tests with 80%+ branch coverage.',
    'Comprehensive README.md with setup instructions and architectural diagram.'
  ],
  expectedOutput: 'Clean terminal dashboard displaying stock levels, sales breakdown, profit margins, and CSV export capabilities.',
  milestones: [
    { id: 'm1', title: 'Milestone 1: Data Model & Initial Catalog Setup', description: 'Create item dictionaries with SKU, name, price, and quantity.', isCompleted: true },
    { id: 'm2', title: 'Milestone 2: Interactive Menu & Input Validation', description: 'Implement while loop menu with robust try-except bounds checking.', isCompleted: true },
    { id: 'm3', title: 'Milestone 3: Transaction Processing & Tax Engine', description: 'Calculate GST/VAT percentages and discount codes.', isCompleted: true },
    { id: 'm4', title: 'Milestone 4: Shift Summary & CSV Audit Export', description: 'Aggregate daily stats and write transactions to report.csv.', isCompleted: false },
  ],
  status: 'UNDER_REVIEW',
  submission: {
    githubUrl: 'https://github.com/arunkumar-hamotech/retail-inventory-cli',
    liveUrl: 'https://inventory-cli-demo.hamotech.dev',
    fileName: 'hamotech_retail_inventory_v1.2.zip',
    submittedAt: '2026-11-03T18:40:00Z',
    trainerFeedback: 'Great modular structure and clean use of helper functions! For Milestone 4, make sure the CSV export handles commas inside item descriptions using the csv module.',
    trainerScore: 85
  }
};

// Video Recordings with Multi-Language Filters
export const MOCK_RECORDINGS: VideoRecording[] = [
  {
    id: 'rec_01',
    topicId: 'top_11',
    topicTitle: 'For Loops, Range & Iterables Deep Dive',
    moduleTitle: 'Module 2: Control Flow & Iterations',
    trainerName: 'Dr. Suresh Varma',
    trainerDesignation: 'Principal Trainer & Former Lead Architect',
    duration: '48m 20s',
    language: 'en',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80',
    recordedDate: '2026-10-24T10:00:00Z'
  },
  {
    id: 'rec_02',
    topicId: 'top_11',
    topicTitle: 'ఆంధ్ర తెలుగు సెషన్: పైథాన్ లూప్స్ & రేంజ్ వివరణ',
    moduleTitle: 'Module 2: Control Flow & Iterations',
    trainerName: 'Kalyan Chakravarthy',
    trainerDesignation: 'Senior Python Faculty (HAMOTECH Hyderabad)',
    duration: '52m 15s',
    language: 'te',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=80',
    recordedDate: '2026-10-25T11:30:00Z'
  },
  {
    id: 'rec_03',
    topicId: 'top_11',
    topicTitle: 'தமிழ் விளக்கம்: Python சுழல்கள் (Loops & Enumerate in Tamil)',
    moduleTitle: 'Module 2: Control Flow & Iterations',
    trainerName: 'Anitha Sundaram',
    trainerDesignation: 'Technical Trainer (HAMOTECH Chennai)',
    duration: '44m 10s',
    language: 'ta',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=600&q=80',
    recordedDate: '2026-10-26T15:00:00Z'
  },
  {
    id: 'rec_04',
    topicId: 'top_13',
    topicTitle: 'Nested Loops & Algorithmic Pattern Design',
    moduleTitle: 'Module 2: Control Flow & Iterations',
    trainerName: 'Dr. Suresh Varma',
    trainerDesignation: 'Principal Trainer',
    duration: '56m 40s',
    language: 'en',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=600&q=80',
    recordedDate: '2026-10-28T09:30:00Z'
  }
];

// Doubt Support Threads
export const MOCK_DOUBTS: DoubtItem[] = [
  {
    id: 'dbt_101',
    studentId: 'usr_std_101',
    studentName: 'Arun Kumar',
    topicId: 'top_11',
    topicTitle: 'For Loops, Range & Iterables',
    question: 'Why does range(5, 0, -1) terminate at 1 and not include 0? How to include zero without negative checks?',
    codeSnippet: `for i in range(5, 0, -1):
    print(i) # Prints 5, 4, 3, 2, 1 but misses 0!`,
    status: 'RESOLVED',
    createdAt: '2026-11-01T14:20:00Z',
    replies: [
      {
        id: 'rep_1',
        authorName: 'Dr. Suresh Varma',
        authorRole: 'trainer',
        message: 'Hi Arun! In Python, the stop boundary in range() is strictly exclusive. Since you want to include 0, you must set the stop value to -1, like: range(5, -1, -1). That will include 0.',
        createdAt: '2026-11-01T15:10:00Z'
      },
      {
        id: 'rep_2',
        authorName: 'Arun Kumar',
        authorRole: 'student',
        message: 'Understood sir! Tested and it works as expected. Thank you!',
        createdAt: '2026-11-01T16:05:00Z'
      }
    ]
  },
  {
    id: 'dbt_102',
    studentId: 'usr_std_101',
    studentName: 'Arun Kumar',
    topicId: 'top_14',
    topicTitle: 'Defining Functions & Scope (LEGB)',
    question: 'Getting UnboundLocalError when trying to modify a global counter inside my helper function. How should global keyword be scoped?',
    codeSnippet: `call_count = 0

def increment():
    call_count += 1 # UnboundLocalError: local variable referenced before assignment
    return call_count`,
    status: 'OPEN',
    createdAt: '2026-11-04T11:00:00Z',
    replies: [
      {
        id: 'rep_3',
        authorName: 'Dr. Suresh Varma',
        authorRole: 'trainer',
        message: 'When Python encounters an assignment in function scope, it treats call_count as local by default. Add "global call_count" on the first line inside increment(), or better yet, pass it as a parameter.',
        createdAt: '2026-11-04T12:30:00Z'
      }
    ]
  }
];

// Student Analytics & Progress Report
export const MOCK_PROGRESS_REPORT: ProgressReport = {
  overallPercentage: 68,
  totalTopics: 32,
  completedTopics: 13,
  programsCompleted: 42,
  gameScoreSum: 485,
  mcqSetsCompleted: 6,
  mockExamScore: 84,
  projectStatus: 'UNDER_REVIEW',
  weeklyActivity: [
    { day: 'Mon', hours: 2.5, exercises: 6 },
    { day: 'Tue', hours: 3.2, exercises: 8 },
    { day: 'Wed', hours: 4.0, exercises: 10 },
    { day: 'Thu', hours: 1.8, exercises: 4 },
    { day: 'Fri', hours: 3.5, exercises: 9 },
    { day: 'Sat', hours: 5.0, exercises: 12 },
    { day: 'Sun', hours: 2.0, exercises: 5 },
  ],
  modulePerformance: [
    { module: 'Module 1: Fundamentals', score: 88, target: 70 },
    { module: 'Module 2: Control Flow', score: 78, target: 70 },
    { module: 'Module 3: OOP & Files', score: 0, target: 70 },
    { module: 'Module 4: Web & APIs', score: 0, target: 70 },
  ]
};

export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif_1',
    title: 'Trainer Feedback Received',
    message: 'Dr. Suresh Varma reviewed your Module 2 project submission with score 85/100.',
    type: 'success',
    timestamp: '2 hours ago',
    read: false,
    link: '/courses/crs_py_101/projects'
  },
  {
    id: 'notif_2',
    title: 'Mock Exam Schedule Reminder',
    message: 'Module 2 Qualifying Assessment is scheduled for this Friday. Pass score is 70/100.',
    type: 'info',
    timestamp: '1 day ago',
    read: false,
    link: '/courses/crs_py_101/assessments/mock'
  },
  {
    id: 'notif_3',
    title: 'Doubt Response Received',
    message: 'Trainer replied to your question on "Defining Functions & Scope (LEGB)".',
    type: 'info',
    timestamp: '2 days ago',
    read: true,
    link: '/support/doubts'
  }
];
