// ==========================================
// HAMOTECH LMS - Core Type Definitions
// ==========================================

export type UserRole = 'student' | 'trainer' | 'content_admin' | 'lms_admin';

export type LanguageCode = 'en' | 'te' | 'ta' | 'ms';

export interface User {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  gender?: string;
  educationLevel?: string;
  college: string;
  studentId?: string;
  role: UserRole;
  avatarUrl?: string;
  enrolledCourseId?: string;
  batchId?: string;
  currentModuleId?: string;
  profileCompleted: boolean;
  createdAt: string;
  streakDays?: number;
  batchRank?: number;
}

export type ModuleState = 'AVAILABLE' | 'IN_PROGRESS' | 'PASSED' | 'LOCKED';

export interface Course {
  id: string;
  code: string;
  title: string;
  description: string;
  thumbnail: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  duration_text?: string;
  category?: string;
  trainer_name?: string;
  trainer_experience?: string;
  assigned_instructor?: {
    id?: number | null;
    name: string;
    email: string;
    phone?: string;
    specialization?: string;
  };
  totalModules: number;
  totalTopics: number;
  enrolledCount: number;
  rating: number;
  isEnrolled?: boolean;
}

export interface ModuleUnlockRequirement {
  previousModulePassed: boolean;
  minAssessmentScore: number; // 70/100
  projectsCompleted: boolean;
  description: string;
}

export interface Module {
  id: string;
  module_id?: number;
  courseId: string;
  order: number;
  title: string;
  localized_names?: Partial<Record<LanguageCode, string>>;
  description: string;
  state: ModuleState;
  completionPercentage: number;
  totalTopics: number;
  completedTopics: number;
  assessmentScore?: number;
  quizQuestionsCount?: number;
  quizBestScore?: number | null;
  projectStatus: 'NOT_STARTED' | 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'CHANGES_REQUESTED';
  unlockRequirements: ModuleUnlockRequirement;
  topics: TopicMeta[];
}

export interface TopicMeta {
  id: string;
  topic_id?: number;
  moduleId: string;
  order: number;
  title: string;
  lesson_title?: string;
  localized_titles?: Partial<Record<LanguageCode, string>>;
  durationMinutes: number;
  isCompleted: boolean;
  hasPractice: boolean;
  hasGame: boolean;
  recordingUrl?: string;
}

export interface LocalizedContent {
  title: string;
  learningObjectives: string[];
  simpleExplanation: string;
  whyThisMatters: string;
  syntaxExplanation: string;
  lineByLineExplanation: { line: number; code: string; explanation: string }[];
  inputOutputExamples: { input: string; output: string; note: string }[];
  commonMistakes: { mistake: string; fix: string; why: string }[];
  realWorldApplication: string;
}

export interface PracticalExercise {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  description: string;
  starterCode: string;
  solutionCode?: string;
  hints: string[];
  testCases: { input: string; expectedOutput: string; isHidden?: boolean }[];
  isCompleted: boolean;
}

export interface TopicTutorial {
  id: string;
  moduleId: string;
  moduleTitle: string;
  order: number;
  language: LanguageCode;
  content: LocalizedContent;
  defaultCode: string;
  exercises: PracticalExercise[];
  recordingUrl: string;
  nextTopicId?: string;
  prevTopicId?: string;
}

export interface ExecutionResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  executionTimeMs: number;
  testsPassed: number;
  totalTests: number;
  testDetails: {
    passed: boolean;
    input: string;
    expected: string;
    actual: string;
    error?: string;
  }[];
}

export interface CodeAttempt {
  id: string;
  timestamp: string;
  code: string;
  status: 'passed' | 'failed' | 'error';
  executionTime: number;
}

// Assessments
export interface MCQOption {
  id: string;
  text: string;
}

export interface MCQQuestion {
  id: string;
  question: string;
  codeSnippet?: string;
  options: MCQOption[];
  correctOptionId: string;
  explanation: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export interface MCQSet {
  id: string;
  moduleId: string;
  setNumber: number; // 1 to 20
  title: string;
  questionCount: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  isCompleted: boolean;
  bestScore?: number;
  maxScore: number;
  totalAttempts: number;
  lastAttemptDate?: string;
}

export interface MockExam {
  id: string;
  moduleId: string;
  title: string;
  durationMinutes: number;
  passPercentage: number; // 70%
  totalQuestions: number;
  instructions: string[];
}

export interface MockExamResult {
  examId: string;
  score: number; // out of 100
  passed: boolean;
  timeSpentSeconds: number;
  submittedAt: string;
  breakdown: {
    correct: number;
    incorrect: number;
    unattempted: number;
  };
  remediationSuggestions: string[];
}

// Mini Coding Games
export type GameType = 
  | 'predict_output' 
  | 'arrange_loops' 
  | 'fix_syntax' 
  | 'number_guessing' 
  | 'decision_challenge';

export interface GameScore {
  gameType: GameType;
  score: number;
  maxScore: number;
  completedAt: string;
}

// Live Project
export interface ProjectMilestone {
  id: string;
  title: string;
  description: string;
  isCompleted: boolean;
}

export interface ProjectDetails {
  id: string;
  moduleId: string;
  title: string;
  description: string;
  problemStatement: string;
  deliverables: string[];
  expectedOutput: string;
  milestones: ProjectMilestone[];
  status: 'NOT_STARTED' | 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'CHANGES_REQUESTED';
  submission?: {
    githubUrl: string;
    liveUrl?: string;
    fileName?: string;
    submittedAt: string;
    trainerFeedback?: string;
    trainerScore?: number;
  };
}

// Recordings & Doubts
export interface VideoRecording {
  id: string;
  topicId: string;
  topicTitle: string;
  moduleTitle: string;
  trainerName: string;
  trainerDesignation: string;
  duration: string;
  language: LanguageCode;
  videoUrl: string;
  thumbnail: string;
  recordedDate: string;
}

export interface DoubtItem {
  id: string;
  studentId: string;
  studentName: string;
  topicId: string;
  topicTitle: string;
  question: string;
  codeSnippet?: string;
  status: 'OPEN' | 'RESOLVED';
  createdAt: string;
  replies: {
    id: string;
    authorName: string;
    authorRole: UserRole;
    message: string;
    createdAt: string;
  }[];
}

// Progress Reports
export interface ProgressReport {
  overallPercentage: number;
  totalTopics: number;
  completedTopics: number;
  programsCompleted: number; // out of 5 per topic
  gameScoreSum: number;
  mcqSetsCompleted: number; // out of 20
  mockExamScore: number;
  projectStatus: string;
  weeklyActivity: { day: string; hours: number; exercises: number }[];
  modulePerformance: { module: string; score: number; target: number }[];
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'alert';
  timestamp: string;
  read: boolean;
  link?: string;
}
