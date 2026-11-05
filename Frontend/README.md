# HAMOTECH LMS — Learning Management System
**HAMOTECH IT SOLUTIONS &bull; Software Training & Coaching Institute**

HAMOTECH LMS is a modern, responsive, professional Learning Management System designed to deliver an intensive, industry-grade software coaching experience inspired by high-usability platforms like NextWave LMS, with an original red-and-white visual identity.

---

## 🚀 Key Architectural Highlights

1. **Role-Based Portals**:
   - **Student Learning Portal**: Direct landing on course syllabus, 4 progressive modules, 20 MCQ practice sets, mock exams (≥ 70% passing threshold), live project submissions, topic class video recordings with regional audio, and doubt mentorship.
   - **Flagship 3-Column Topic Reader**:
     - **Left Panel**: Syllabus overview, module list, topic navigation, completion checks, recording links.
     - **Center Panel**: 10-section structured curriculum (Title, Objectives, Simple Explanation, Why It Matters, Syntax, Line-by-Line breakdown, I/O examples, Common Antipatterns, Real-World Application, 5 Practical Exercises).
     - **Right Panel**: Embedded Monaco Python Code Editor, Run button with backend sandbox execution contract, terminal stdout/stderr console, automated unit test results, hints, attempt history modal, and quick mini games.
   - **Multi-Language Switcher**: Instant switching between **English**, **Andhra Telugu (తెలుగు)**, and **Chennai Tamil (தமிழ்)** while seamlessly preserving lesson state, editor code, and exercise progress.
   - **Strict Backend-Driven Module Progression**:
     - Module states: `AVAILABLE`, `IN_PROGRESS`, `PASSED`, `LOCKED`.
     - Official qualifying gateway score: **70/100**. Module unlocks are governed strictly by the backend engine.
   - **5 Interactive Educational Mini Coding Games**:
     1. Predict the Output Challenge
     2. Arrange Loop Statements (with keyboard Up/Down accessibility)
     3. Fix Syntax Errors (Debugging syntax and comparison traps)
     4. Number Guessing Game (Binary Search $O(\log n)$ algorithmic simulation)
     5. If/Else Decision Challenge (Branching logic truth paths)
   - **Trainer / Mentor Portal**: Assigned cohort roster, doubt queues with code snippets, GitHub capstone reviews, and grading.
   - **Content Admin Portal**: Course/module/topic hierarchy builder, multilingual lesson authoring, and question bank (20 sets).
   - **LMS Administrator Portal**: User directory, role-based access control, batch schedules, quotas, and compliance audit trail.

---

## 🛠️ Technology Stack

- **Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS with custom HAMOTECH tokens (`#D92332` brand red, `#A91624` dark red, `#F7F8FA` background, `#20242B` text)
- **Code Editor**: Monaco Editor (`@monaco-editor/react`)
- **Data Visualizations**: Recharts
- **Icons**: Lucide React
- **Client Routing**: React Router DOM (v7)
- **Data Fetching & Cache**: TanStack Query (`@tanstack/react-query`) + Axios
- **Form Management & Validation**: React Hook Form + Zod
- **Animations & Celebrations**: Framer Motion + Canvas Confetti

---

## 📁 Project Directory Structure

```
src/
├── assets/                  # Brand emblems, logos, and graphics
├── components/
│   ├── common/              # Button, Card, Badge, Modal, Input, Spinner, EmptyState
│   ├── navigation/          # BrandLogo, StudentNavbar, StudentSidebar, LanguageSwitcher, RoleSwitcherDemo
│   ├── editor/              # MonacoCodeEditor, OutputConsole, TestResultsPanel, AttemptHistoryModal
│   ├── games/               # PredictOutput, ArrangeLoop, FixSyntax, NumberGuess, DecisionChallenge, MiniGamesHub
├── context/                 # AuthContext, LanguageContext, LearningContext
├── data/                    # Rich realistic mock datasets & course curriculum
├── layouts/                 # AuthLayout, StudentLayout, TrainerLayout, AdminLayout
├── pages/
│   ├── auth/                # Login, Register, ForgotPassword, ResetPassword, VerifyOtp, ProfileCompletion
│   ├── courses/             # CourseSelector, CourseSyllabusLanding
│   ├── modules/             # ModuleListing (Gateway checks), ModuleOverview
│   ├── lessons/             # TopicTutorialReader (3-Column Workspace), TopicCompletionPage
│   ├── practice/            # GuidedCodingPractice
│   ├── games/               # CodingGamesPage
│   ├── assessments/         # MCQPracticeCenter (20 sets), MCQSessionPlayer, MockExamination, AssessmentResults
│   ├── projects/            # LiveProjectSubmission
│   ├── recordings/          # ClassRecordingsPage
│   ├── support/             # DoubtSupportPage
│   ├── progress/            # ProgressReportsPage (Recharts)
│   ├── feedback/            # CourseFeedbackPage
│   ├── profile/             # StudentProfilePage
│   ├── trainer/             # TrainerDashboard, TrainerDoubtsQueue, TrainerProjectReviews, TrainerStudentsRoster
│   └── admin/               # ContentAdminCourses, ContentAdminMultilingualLessons, ContentAdminQuestionBank, LMSAdminUsers, LMSAdminBatches, LMSAdminAuditLogs
├── routes/                  # AppRoutes, ProtectedRoute (Role Guarding)
├── services/                # Axios instance & dedicated service modules for all 15 endpoints
├── types/                   # Unified TypeScript interfaces
└── utils/                   # Class merging (cn) helper
```

---

## 🚦 Application Routes Map

| Route Path | Description | Access Role |
|---|---|---|
| `/courses/:courseId/syllabus` | **Default Enrolled Student Landing Page** | Student, All |
| `/courses/:courseId/learn/:topicId` | **Flagship 3-Column Learning Workspace** | Student, All |
| `/courses/:courseId/modules` | Module Progression & Gateway Pass States | Student, All |
| `/courses/:courseId/assessments/mcq` | 20 Separate MCQ Practice Sets | Student, All |
| `/courses/:courseId/assessments/mock` | AI-Assisted Mock Examination (Timer & 70% Pass) | Student, All |
| `/courses/:courseId/projects` | Live Project Milestones & GitHub Submission | Student, All |
| `/courses/:courseId/games` | 5 Educational Mini Coding Games | Student, All |
| `/courses/:courseId/recordings` | Class Video Recordings with Language Filters | Student, All |
| `/support/doubts` | Student Doubt Support & Mentor Thread | Student, All |
| `/progress` | Academic Analytics & Weekly Hours Chart | Student, All |
| `/feedback` | Student Feedback Form | Student, All |
| `/profile` | Student Profile & Academic Details | Student, All |
| `/trainer/dashboard` | Mentor Dashboard & Cohort Stats | Trainer |
| `/trainer/doubts` | Doubts Resolution Queue | Trainer |
| `/trainer/projects` | GitHub Capstone Grading & Pass Verification | Trainer |
| `/trainer/students` | Batch Roster & Examination Records | Trainer |
| `/content-admin/courses` | Syllabus & Module Hierarchy Builder | Content Admin |
| `/content-admin/lessons` | Multilingual Lesson & Explanation Authoring | Content Admin |
| `/content-admin/questions` | 20 MCQ Sets & Exercise Bank | Content Admin |
| `/admin/users` | User Accounts & Role Permissions | LMS Admin |
| `/admin/batches` | Cohort Schedules & Enrollment Quotas | LMS Admin |
| `/admin/audit` | Compliance Audit Logs | LMS Admin |
| `/login` | Authentication with Quick Role Demo Tabs | Public |
| `/register` | 8-field Registration with Zod Validation | Public |

---

## ⚡ Setup & Development

```bash
# Install dependencies
npm install

# Start local Vite development server
npm run dev

# Run TypeScript compiler & build for production
npm run build
```

---
&copy; HAMOTECH IT SOLUTIONS &bull; HAMOTECH LMS
