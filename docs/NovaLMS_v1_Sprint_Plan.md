# NovaLMS Portal — Version 1.0 Release Blueprint
## Complete Sprint-Wise Engineering & Delivery Plan (Backend + Frontend)

* **Product Name:** NovaLMS Portal  
* **Organization:** Hamotech IT Solutions — Software Training and Coaching Institute  
* **Release Target:** Version 1.0 (Full-Stack MVP to Production)  
* **Technology Stack:**
  * **Backend:** Python 3.12, Django 5.x, Django REST Framework, SQLite (Dev) / PostgreSQL (Prod), Subprocess Sandbox Runner
  * **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Monaco Editor, React Router 7, React Query, Lucide Icons
  * **Design System:** Hamotech Red (`#E52320`), Pure White (`#FFFFFF`), Slate Gray (`#F8FAFC`), Accessible Card & Dashboard UI
* **Core Architectural Engine:** Sequential Mastery Unlock Engine ($N+1$ unlocks only if $\text{Topics Complete} \land \text{Mock Score} \ge 70 \land \text{Project Approved}$).

---

## 1. Executive Summary & Screen Matrix

The NovaLMS Version 1.0 scope encompasses **36 complete screen designs** organized into four distinct operational portals:

```mermaid
mindmap
  root((NovaLMS v1.0))
    Public Website (W1-W4)
      W1 Website Home Page
      W2 Course Detail Page
      W3 Placements Page
      W4 Contact Page
    Student Learning Portal (S01-S27)
      Auth & Onboarding (S01, S02, S26, S03)
      Core Dashboards & Syllabus (S19, S04, S05, S06, S27)
      Multilingual Workspace (S07, S08, S09, S10)
      Assessments & Mock (S11, S12, S15)
      Projects & Doubts (S13, S14, S20, S21)
      Gamification & Student Ops (S16, S17, S18, S22, S23, S24, S25)
    Trainer Panel (T1-T2)
      T1 Trainer Dashboard
      T2 Rubric Evaluation
    Admin Panel (A1-A3)
      A1 Admin Dashboard
      A2 Student Roster
      A3 Course Builder
```

---

## 2. Sprint Schedule Overview (6-Sprint Roadmap)

| Sprint | Focus Area | Screens Covered | Backend Scope | Frontend Scope |
| :--- | :--- | :--- | :--- | :--- |
| **Sprint 1** | **Foundations, Public Web & Auth** | W1–W4, S01, S02, S26, S03 | Custom User, Auth, OTP, Courses, Batches, Enrollments | Landing page, Contact, Auth flows, Course selector |
| **Sprint 2** | **Syllabus & Multilingual Pedagogy** | S04, S05, S06, S07 | Modules, Topics, Localized Lessons (EN/TE/TA), Real Use Cases | Syllabus landing, Module index, 3-column multilingual tutorial reader |
| **Sprint 3** | **Hands-On Coding & Micro-Games** | S08, S09, S10 | Code sandbox runner, test evaluator, game engine, topic completion | Monaco editor, 5-program tab runner, predict-output game, checklist modal |
| **Sprint 4** | **MCQ Bank, Timed Mock & Remediation** | S11, S12, S15, S22, S23 | 20 MCQ sets, 25-Q timed mock engine, missed concepts analysis, certificates | MCQ practice player, timed exam with autosave palette, remediation card, leaderboard |
| **Sprint 5** | **Live Projects, Doubts, Trainer & Admin** | S13, S14, S20, S21, S24, S25, S17, S18, T1, T2, A1, A2, A3 | Live project rubrics, doubt tickets, recordings, notifications, fees, admin builder | Project submitter, doubt ticketing, recordings player, trainer review tool, admin dashboards |
| **Sprint 6** | **Mastery Unlock Engine & Launch** | S27, End-to-End Integration | Atomic unlock transaction, audit logs, security hardening, UAT 01–20 | Locked state view ("Do this next"), responsive polish, performance tuning |

---

## 3. Detailed Sprint-by-Sprint Implementation Blueprint

### Sprint 1: Foundations, Public Presence & Student Onboarding
**Primary Objective:** Deliver a high-converting public institute website, frictionless student registration with OTP email verification, and initial course enrollment.

* **Screens:**
  * `W1`: Website home page (Hero, metrics `500+`, `50+`, `90%`, `8+`, popular course cards)
  * `W2`: Course detail page (Syllabus outline, tools learned, trainer card, fee summary)
  * `W3`: Placements page (Recent offers, salary packages, hiring partners)
  * `W4`: Contact page (Enquiry form with course selection, address, map)
  * `S01`: Student registration (Name, email, mobile, college, student ID)
  * `S02`: Sign in (Email, password, rate limiting, remember me)
  * `S26`: Forgot password & 6-digit OTP verification
  * `S03`: Course selector (Enrolled courses vs Available courses)

#### Backend Deliverables:
1. `accounts` app: Custom `User` model (`email` primary key, `role`, `phone`, `college`, `student_id_code`, `preferred_language`, `streak_days`).
2. `OTPVerification` model with 15-minute expiration timestamp and retry throttling.
3. Authentication endpoints:
   * `POST /api/auth/register/`
   * `POST /api/auth/login/` (Session/JWT authentication)
   * `POST /api/auth/forgot-password/` & `POST /api/auth/verify-otp/`
   * `GET /api/auth/me/`
4. Public & course endpoints:
   * `GET /api/operations/public/website/`
   * `POST /api/operations/public/contact-enquiry/`
   * `GET /api/courses/` & `GET /api/courses/<slug>/`
   * `POST /api/courses/<id>/enroll/`
   * `GET /api/courses/enrolled/`

#### Frontend Deliverables:
1. Setup global brand layout with Hamotech Red (`#E52320`), White (`#FFFFFF`), and Inter font family.
2. Build `PublicLayout` and `AuthLayout` with responsive mobile navbars.
3. Pages implementation:
   * `HomePage.tsx` matching screen `W1` with hero badge, animated stats counters, and popular courses grid.
   * `CourseDetailPage.tsx` matching screen `W2` with 6-month outline and download brochure CTA.
   * `PlacementsPage.tsx` matching screen `W3` with recent placement pills (Infosys, TCS, Wipro).
   * `ContactPage.tsx` matching screen `W4` with interactive enquiry form and notification toasts.
   * `RegisterPage.tsx` (`S01`), `LoginPage.tsx` (`S02`), and `VerifyOtpPage.tsx` (`S26`) with 6-digit auto-advancing pin boxes.
   * `CourseSelectorPage.tsx` (`S03`) with "Enrolled" vs "Join course" states.

#### Definition of Done (DoD):
* A visitor can submit an enquiry, register an account, verify OTP, log in, and view their enrolled courses.
* Automated tests in `accounts` and `courses` pass with zero console errors.

---

### Sprint 2: Core Syllabus & Multilingual Pedagogy Workspace
**Primary Objective:** Implement syllabus-first post-login routing, ordered module cards, and the 3-column learning tutorial reader supporting English, Andhra Telugu, and Chennai Tamil.

* **Screens:**
  * `S04`: Course syllabus landing (Course objective, progress %, module overview, prerequisite banner)
  * `S05`: Module listing (Cards with completion %, score, status: Available / In Progress / Passed / Locked)
  * `S06`: Module overview (Topics list, statuses: Done / In progress / Open / Locked, expected outcomes)
  * `S07`: Topic tutorial reader (Top bar with EN/TE/TA switcher, syntax sample, line-by-line explanation, real-world use case)

#### Backend Deliverables:
1. `courses` app schema expansion:
   * `Module` model (`sequence_number`, `pass_mark`=70, `is_required`).
   * `Topic` model (`order_number`, `learning_outcomes`, `is_mandatory`).
   * `LocalizedLesson` model with composite unique key `(topic, language_code)` for `'en'`, `'te'`, `'ta'`.
   * `RealUseCase` model (`feature_name`, `project_context`, `input_description`, `business_logic`, `output_description`, `sample_code`).
2. API endpoints:
   * `GET /api/courses/<id>/syllabus/`
   * `GET /api/courses/modules/<id>/`
   * `GET /api/courses/topics/<id>/tutorial/?lang=en|te|ta`
3. Seeding scripts for Python Module 1 topics with rich pedagogical content in all three languages.

#### Frontend Deliverables:
1. Build `StudentLayout` with persistent sidebar navigation (Dashboard, Syllabus, Modules, MCQ Practice, Mock Exam, Live Project, Recordings, Reports, Account).
2. Screen `S04` (`CourseSyllabusLanding.tsx`): Progress bar, prerequisite notice ("Only Module 1 is open. Module 2 unlocks after scoring 70/100").
3. Screen `S05` (`ModuleListing.tsx`): Responsive cards for Modules 1–6 with status badges (`IN PROGRESS`, `LOCKED Needs Module 1 score 70+`).
4. Screen `S06` (`ModuleOverview.tsx`): Topic checklist with `Done`, `In progress`, `Open`, and `Locked` pill indicators.
5. Screen `S07` (`TopicTutorialReader.tsx`):
   * Header with course breadcrumb and interactive language pills: `[English]` `[Telugu]` `[Tamil]`.
   * Left navigation showing topics list and completion checkmarks.
   * Center tutorial panel with code syntax styling and line-by-line breakdown.
   * Real-world use case card (e.g., Billing app: price $\rightarrow$ tax $\rightarrow$ bill).
   * Bottom action bar: `[Previous]`, `[I need help]`, `[Recording]`, `[Start 5 programs]`.

#### Definition of Done (DoD):
* Clicking `Telugu` or `Tamil` immediately switches concept explanation without changing Python code keywords.
* Post-login routing brings enrolled students straight to the syllabus page.

---

### Sprint 3: Guided Coding Practice & Interactive Gamification
**Primary Objective:** Deliver an in-browser Python IDE running 5 progressive exercises per topic, automated test execution, and topic-specific mini-games.

* **Screens:**
  * `S08`: Guided coding practice (Numbered tabs 1–5, problem statement, sample I/O, hints, Monaco editor, Run/Submit, sample & hidden tests)
  * `S09`: Mini coding game ("Predict the output" / "Fix syntax bug", score tracking, hints, keyboard shortcuts)
  * `S10`: Topic completion (Checklist of reading, 5 programs, game, reflection prompt: Need help / Okay / Confident)

#### Backend Deliverables:
1. `learning` app schema:
   * `PracticeExercise` (`sequence_number` 1–5, `starter_code`, `sample_input`, `sample_output`, `hidden_tests` JSON).
   * `CodeAttempt` (Student, exercise, submitted code, execution output, tests passed/failed).
   * `GameChallenge` & `GameAttempt` (topic, question, code snippet, options, answer, points).
   * `TopicProgress` (Tracks reading status, 5-program count, game completion, reflection).
2. Secure Python Sandbox Engine (`learning/runner.py`):
   * Isolated subprocess runner with a hard 3-second timeout.
   * Keyword and AST sanitizer blocking unauthorized system/network libraries.
   * Stdin/stdout pipe capturing for input-dependent programs.
3. API endpoints:
   * `GET /api/learning/topics/<id>/exercises/`
   * `POST /api/learning/exercises/<id>/run/`
   * `POST /api/learning/exercises/<id>/submit/`
   * `GET /api/learning/topics/<id>/game/`
   * `POST /api/learning/games/<id>/attempt/`
   * `GET /api/learning/topics/<id>/completion/` & `POST .../completion/`

#### Frontend Deliverables:
1. Screen `S08` (`GuidedCodingPractice.tsx`):
   * Integrated `@monaco-editor/react` with Python syntax highlighting.
   * 1 to 5 numbered circular step buttons.
   * Test runner results drawer: Sample test case (Passed/Failed) + Hidden test status.
   * Action buttons: `[Reset]`, `[Run]` (runs sample test), `[Submit]` (runs full test suite).
2. Screen `S09` (`CodingGamesPage.tsx`):
   * "Predict the output" interactive challenge card.
   * Score counter, hint drawer with penalty deduction, keyboard shortcuts (press 1, 2, 3 to answer).
3. Screen `S10` (`TopicCompletionPage.tsx`):
   * Checklist: Read tutorial [Done], 5 guided programs [5 of 5], Mini game [Passed], Topic check quiz [Pending].
   * Quick reflection radio pills (`Need help`, `Okay`, `Confident`).
   * CTA: `[Go to next topic: Operators]`.

#### Definition of Done (DoD):
* A student can write code, run it against sample input, submit it to pass all hidden tests, play the game, and complete the topic checklist.
* Infinite loops (e.g. `while True: pass`) terminate cleanly after 3 seconds with a timeout error.

---

### Sprint 4: MCQ Practice Center, Timed Mock Exam & Remediation Engine
**Primary Objective:** Implement the 20-set MCQ drill center, the official 25-question timed mock exam with autosave, and the remediation engine for $<70$ scores.

* **Screens:**
  * `S11`: MCQ practice center (20 sets per module, status: Done 90%, Retry 55%, New; attempt history, "View mistakes")
  * `S12`: AI-assisted mock exam (25-question timed paper, countdown timer `34:20`, question palette 1–25, Mark for review, Next, Submit)
  * `S15`: Result and remediation (Score e.g. 64/100, pass mark 70, next module locked banner, missed concepts list, "Do this next" actions)
  * `S22`: Batch leaderboard (Podium for 1st Priya, 2nd Karthik, 3rd Divya, student position #4)
  * `S23`: Certificates (Earned certificate preview with Hamotech logo, Download PDF, Share on LinkedIn)

#### Backend Deliverables:
1. `assessments` app schema:
   * `MCQSet` (Module, set_number 1–20, title).
   * `Question` (Set, topic, question text, options JSON, correct key, detailed explanation).
   * `PracticeAttempt` (Student, score %, correct count, answers JSON).
   * `MockExam` & `MockAttempt` (Timed exam configuration, score /100, is_official, missed concepts analysis).
2. Remediation logic:
   * Automatic clustering of wrong answers by topic (e.g., *Type conversion: 3 wrong*, *Operators: 2 wrong*).
   * Generation of remediation paths (recommended video, MCQ sets, and exercises).
3. API endpoints:
   * `GET /api/assessments/modules/<id>/mcq-sets/`
   * `GET /api/assessments/mcq-sets/<id>/questions/`
   * `POST /api/assessments/mcq-sets/<id>/submit/`
   * `GET /api/assessments/modules/<id>/mock-exam/`
   * `POST /api/assessments/mock-exams/<id>/submit/`
   * `GET /api/assessments/modules/<id>/result/`
   * `GET /api/operations/student/leaderboard/`
   * `GET /api/operations/student/certificates/`

#### Frontend Deliverables:
1. Screen `S11` (`MCQPracticeCenter.tsx`): Grid of 20 set cards with status pills (`Done 90%`, `Retry 55%`, `New`), best score card, attempts counter, and review modal.
2. Screen `S12` (`MockExamination.tsx`):
   * Timed header with countdown clock (`34:20`).
   * Question palette on the right showing answered, left, and marked for review.
   * Auto-save mechanism every 10 seconds.
3. Screen `S15` (`AssessmentResultsPage.tsx`):
   * Big score card (`64 / 100`, "Next module still locked").
   * Missed concepts summary.
   * "Do this next" recommendation card with direct links.
   * `[Retake mock exam]` button.
4. Screen `S22` (`LeaderboardPage.tsx`): Podium UI with avatar initials and batch ranking table.
5. Screen `S23` (`CertificatesPage.tsx`): Branded SVG/Canvas certificate preview with download PDF and LinkedIn sharing actions.

#### Definition of Done (DoD):
* Completing the mock exam with $<70$ displays Screen `S15` with the exact score deficit and remediation steps.
* Completing with $\ge 70$ marks the mock exam requirement as satisfied.

---

### Sprint 5: Live Projects, Mentor Support, Trainer & Admin Panels
**Primary Objective:** Deliver student project submission, multilingual class recordings, doubt ticketing, trainer evaluation portal, and institute administration.

* **Screens:**
  * `S13`: Live project task (Use case, milestones 1–3, rubric breakdown /40, /30, /30, GitHub/file submission)
  * `S14`: Recordings and doubts (Module/topic videos with language tags, "My doubts" ticket list, "Raise ticket")
  * `S19`: Student dashboard (Greeting, progress ring, today schedule, streak 7 days, rank #7, weekly chart)
  * `S20`: Assignments (Due this week, submitted, graded with trainer feedback)
  * `S21`: Projects overview (Mini project, Major project, Capstone, review timeline: Submitted $\rightarrow$ Under review $\rightarrow$ Approved)
  * `S24`: Fees and payments (Fee summary, paid 60%, instalment plan, PDF receipts)
  * `S25`: Notifications (Grouped alerts: Today and Earlier)
  * `S17`: Feedback (Rating 1–5 stars, clarity, difficulty, suggestions)
  * `S18`: Account and notifications (Profile, language preference EN/TE/TA, text size)
  * `T1`: Trainer dashboard (Classes today, pending reviews [12], open doubts [9], avg attendance [86%])
  * `T2`: Trainer evaluation (Rubric scoring: Correct output /40, Code clarity /30, Bad input /30, feedback box, save grade)
  * `A1`: Admin dashboard (Students [320], Active batches [12], Fees due [Rs. 4.2L], Placed [86], admissions chart)
  * `A2`: Admin students (Search, filter by batch, import Excel, student status)
  * `A3`: Admin course builder (Course > Module > Topic editor, publish status)

#### Backend Deliverables:
1. `projects` & `support` apps schema:
   * `LiveProject` & `ProjectSubmission` models with rubric scores JSON.
   * `VideoResource` model (module, topic, language, duration, video URL).
   * `DoubtTicket` model (topic, question, code context, trainer reply, status).
   * `FeeRecord`, `FeeInstalment`, `Notification`, and `Feedback` models.
2. Trainer & Admin API endpoints:
   * `GET /api/projects/modules/<id>/live-project/` & `POST .../submit/`
   * `GET /api/projects/trainer/submissions/`
   * `POST /api/projects/trainer/submissions/<id>/evaluate/`
   * `GET /api/support/modules/<id>/recordings/`
   * `POST /api/support/doubts/` & `POST /api/support/trainer/doubts/<id>/reply/`
   * `GET /api/operations/student/dashboard/`
   * `GET /api/operations/trainer/dashboard/`
   * `GET /api/operations/admin/dashboard/`
   * `GET /api/operations/admin/students/`
   * `GET /api/operations/admin/course-builder/`

#### Frontend Deliverables:
1. Build `TrainerLayout` and `AdminLayout` with role-based routing guards.
2. Screen `S13` (`LiveProjectSubmission.tsx`): Milestone checklist and GitHub repo input.
3. Screen `T2` (`TrainerEvaluation.tsx`): Rubric input sliders/fields with real-time score sum and feedback textarea.
4. Screen `S14` (`ClassRecordingsPage.tsx` & `DoubtSupportPage.tsx`): Video card listing with language badges and doubt ticket composer.
5. Screen `S19` (`StudentDashboard.tsx`): SVG progress ring, quick resume button, and weekly activity bar chart.
6. Screens `A1`, `A2`, `A3`: Admin dashboards with KPI counters, search filters, and course builder outline.

#### Definition of Done (DoD):
* A student submits a project GitHub link $\rightarrow$ Trainer opens `T2`, enters rubric marks ($36 + 24 + 20 = 80/100$), saves grade $\rightarrow$ Student immediately sees updated status and feedback on `S13` and `S21`.

---

### Sprint 6: Mastery Unlock Engine, Hardening, UAT & Release 1.0
**Primary Objective:** Connect all criteria into the atomic sequential unlock engine, implement Screen `S27`, execute all 20 UAT scenarios, and finalize the production deployment.

* **Screens:**
  * `S27`: Locked module state ("Module 2 is locked. Complete Module 1 and score 70/100 or more to unlock it. Requirements: All Module 1 topics 4/6, Mock exam 70+ [Best 64], Live project approved [Pending]. Do this next: Finish topics 1.5 and 1.6, then retake the mock exam. [Continue Module 1]")
  * Polish across all 36 screens for mobile, tablet, and desktop responsiveness.

#### Backend Deliverables:
1. Complete transactional unlock engine (`learning/unlock_engine.py`):
   ```python
   can_unlock_next_module(student, module) = (
       is_enrolled(student, course) and
       all_required_topics_completed(student, module) and
       official_best_score(student, module) >= 70 and
       project_policy_satisfied(student, module)
   )
   ```
2. Atomic module unlock trigger upon passing mock exam submission or project approval.
3. Database index optimization on enrollment, topic progress, and attempt tables.
4. Production settings configuration (PostgreSQL settings, environment variables, security headers, rate limiting).

#### Frontend Deliverables:
1. Screen `S27` (`LockedModuleState.tsx`):
   * Locked padlock graphic with red accent.
   * Dynamic requirements checklist displaying real student metrics.
   * Primary action button routing back to the unfinished topic or retake mock.
2. Route guard enforcement: Prevent any direct URL navigation to locked modules (e.g. attempting to open `/courses/python/learn/topic-7` directly redirects to `S27`).
3. Cross-browser and responsive audit across mobile, tablet, and desktop.
4. Performance optimization (lazy loading routes, Monaco editor code-splitting).

#### Definition of Done (DoD) & Acceptance Test Verification:
All 20 UAT test scenarios from PRD Section 14 pass:
* `UAT-01`: Enrolled student logs in $\rightarrow$ Syllabus opens immediately.
* `UAT-03`: Student opens Module 2 without passing Module 1 $\rightarrow$ Controlled locked view `S27` (no content leakage).
* `UAT-04`: Change language English $\rightarrow$ Telugu $\rightarrow$ Tamil $\rightarrow$ Localized content loads without resetting exercise state.
* `UAT-07`: Infinite loop execution $\rightarrow$ Terminated safely within 3 seconds.
* `UAT-11`: Mock exam score 69/100 $\rightarrow$ Next module remains locked, remediation recommendations displayed.
* `UAT-12`: Mock exam score 70/100 + project approved $\rightarrow$ Module 2 unlocks automatically in an atomic transaction.
* `UAT-13`: Score 85 then retake score 50 $\rightarrow$ Previously earned pass and unlock remain intact.

---

## 4. Work Breakdown Structure (Backend vs. Frontend Summary)

```
                            NovaLMS v1.0 Deliverables
                                        │
           ┌────────────────────────────┴────────────────────────────┐
           ▼                                                         ▼
    Backend Engineering                                     Frontend Engineering
  • Custom Auth & RBAC (3 Roles)                          • 36 Pixel-Perfect Screens
  • Course & Multilingual Pedagogy                        • Red & White Design System
  • Subprocess Sandbox Code Runner                        • Monaco Code Editor Integration
  • 20 MCQ Sets & Timed Mock Engine                       • Multilingual Tab Switcher
  • Milestone Project & Rubric Evaluator                  • Responsive Dashboards & Charts
  • Atomic Sequential Unlock Engine                       • Student, Trainer & Admin Layouts
  • Automated Test Suite (100% Core Passing)              • Route Guards & State Persistence
```

---

## 5. Team Roles & Responsibility Matrix (RACI)

| Milestone Activity | Backend Engineer | Frontend Engineer | UI/UX Lead | QA Engineer | Product Owner |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Auth & Onboarding (W1-W4, S01-S03, S26)** | **R** | **R** | A | C | I |
| **Multilingual Workspace (S04-S07)** | **R** | **R** | A | C | C |
| **Coding Sandbox & Games (S08-S10)** | **R** | **R** | C | A | C |
| **Assessments & Remediation (S11-S12, S15)** | **R** | **R** | C | A | C |
| **Projects & Trainer Panel (S13, T1-T2)** | **R** | **R** | C | C | A |
| **Sequential Unlock Engine (S27)** | **R** | **R** | C | **A** | **A** |

*Legend: **R** = Responsible, **A** = Accountable, **C** = Consulted, **I** = Informed*

---

## 6. Definition of Done for Version 1.0 Release

1. **Functional Integrity:** All 36 screens from the design specification are operational, navigable, and bound to real backend APIs.
2. **Mastery Rule Enforcement:** Direct URL bypass of locked modules is impossible; the server enforces lock validation on every endpoint.
3. **Pedagogical Parity:** Multilingual switching operates smoothly across English, Andhra Telugu, and Chennai Tamil.
4. **Code Safety:** In-browser Python exercises execute within an isolated sandbox with memory and time caps.
5. **Quality Assurance:** All 20 UAT acceptance test scenarios execute successfully with zero critical or high-severity defects.
6. **Documentation & Deployment:** Clean Git history, environment configuration, database seed scripts, and deployment instructions in `README.md`.
