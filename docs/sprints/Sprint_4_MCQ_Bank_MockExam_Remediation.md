# NovaLMS Portal — Sprint 4 Specification
## Sprint 4: MCQ Practice Center, Timed Mock Exam & Remediation Engine

* **Sprint Number:** 04 of 06
* **Duration:** 2 Weeks
* **Status:** Ready for Execution
* **Target Release:** NovaLMS Portal Version 1.0
* **Target Audience:** Enrolled Students, Assessment Engine
* **Design Identity:** Hamotech Red (`#E52320`), Clear Results & Remediation Cards

---

## 1. Sprint Goals & Objective

Deliver the 20-set MCQ drill center per module, the 25-question timed mock exam with autosave and question palette, the score remediation engine ($<70$ deficit analysis), batch leaderboard, and verified certificates of completion.

```mermaid
flowchart TD
    S10["S10 Topic Done"] --> S11["S11 20 MCQ Practice Sets"]
    S11 --> S12["S12 Timed Mock Exam (25 Qs)"]
    S12 --> Check{"Mock Score >= 70?"}
    Check -- "No (< 70)" --> S15["S15 Result & Remediation Card"]
    S15 --> S11
    Check -- "Yes (>= 70)" --> Pass["Mastery Threshold Met"]
    Pass --> S22["S22 Leaderboard"]
    Pass --> S23["S23 Module Certificate"]
```

---

## 2. Screens Covered in Sprint 4

| Screen ID | Screen Name | Core Features | Target Users |
| :--- | :--- | :--- | :--- |
| **S11** | **MCQ Practice Center** | 20 authored sets per module. Category filter tabs (`All sets`, `Variables`, `Input/output`, `Operators`). Grid of 20 set cards displaying Set Number, status (`Done 90%`, `Done 70%`, `Retry 55%`, `New`). Best score card (`90%`), total attempts (`7`), review mistakes button (`View mistakes`). | Enrolled Students |
| **S12** | **AI-Assisted Mock Exam** | Module 1 mock exam paper. 25 questions, timed countdown clock (`Time left 34:20`), question header ("Question 7 of 25 · Autosaved"), question statement ("Which statement converts text to a whole number?"), options (`str("5")`, `int("5")`, `float(5)`), right question palette (1 to 25 grid showing answered vs left), actions: `[Previous]`, `[Mark for review]`, `[Next]`, `[Submit]`. | Enrolled Students |
| **S15** | **Result and Remediation** | Module 1 result summary. Big score display (`64 / 100`), pass mark requirement (`Pass mark 70`), status label ("Next module still locked"), missed concepts card (Type conversion: 3 wrong, Operators: 2 wrong), "Do this next" actionable steps ("Watch recording: Type conversion", "Retry MCQ sets 4 and 5", "Redo programs 3 and 4"), primary action button `[Retake mock exam]`. | Enrolled Students |
| **S22** | **Leaderboard** | Batch ranking this month. Top three podium visual with avatar initials and points: 1st Priya S (2,450 pts), 2nd Karthik M (2,310 pts), 3rd Divya N (2,200 pts). Full rankings table highlighting current student (Ravi Kumar (you) - #4, 1,980 pts). | Enrolled Students |
| **S23** | **Certificates** | Certificate preview canvas with Hamotech IT Solutions emblem, student name (Ravi Kumar), completion details ("Python Programming - Module 1"), unique ID (`HAMO-PY-2026-098`), action buttons: `[Download PDF]`, `[Share on LinkedIn]`, right sidebar showing Earned vs Locked certificates. | Enrolled Students |

---

## 3. Assessment & Remediation Rules

* **20 Practice Sets vs. Official Mock Exam:**
  * The 20 MCQ sets are strictly formative drills allowing unlimited retries and full attempt history.
  * The **Official Mock Exam** is the single qualifying gate that determines whether the student meets the $\ge 70/100$ threshold required to unlock the next module.
* **Remediation Clustering ($<70$):**
  * When a student scores $<70$ (e.g. 64/100):
    1. The system groups wrong responses by topic.
    2. It calculates the exact score deficit ($70 - 64 = 6$ marks short).
    3. It builds a personalized revision prescription pointing to specific class recordings, practice sets, and coding exercises.

---

## 4. Backend Implementation Specification

### 4.1 Django Apps & Models
* **App:** `assessments`
  * `MCQSet`: `module`, `set_number` (1 to 20), `title`.
  * `Question`: `mcq_set`, `topic`, `question_text`, `code_snippet`, `options` (JSON), `correct_index`, `explanation`, `difficulty`.
  * `PracticeAttempt`: `student`, `mcq_set`, `score` (percentage), `total_questions`, `correct_count`, `answers_data` (JSON).
  * `MockExam`: `module`, `title`, `total_questions` (25), `duration_minutes` (45), `pass_score` (70), `is_active`.
  * `MockAttempt`: `student`, `mock_exam`, `score` (/100), `is_passed`, `is_official`, `missed_concepts` (JSON), `time_spent_seconds`.
* **App:** `operations`
  * `Certificate`: `student`, `course`, `module`, `title`, `certificate_id`, `status` (`earned`, `locked`), `issued_at`.

### 4.2 REST API Endpoints

```
GET  /api/assessments/modules/<id>/mcq-sets/    -> S11: List 20 sets with attempt status
GET  /api/assessments/mcq-sets/<id>/questions/  -> S11: Fetch questions for chosen set
POST /api/assessments/mcq-sets/<id>/submit/     -> S11: Grade set and return mistake review
GET  /api/assessments/modules/<id>/mock-exam/   -> S12: 25-Question timed exam paper
POST /api/assessments/mock-exams/<id>/submit/   -> S12: Grade mock exam & trigger unlock engine
GET  /api/assessments/modules/<id>/result/      -> S15: Score, missed concepts & remediation
GET  /api/operations/student/leaderboard/       -> S22: Batch ranking & podium
GET  /api/operations/student/certificates/      -> S23: Earned & upcoming certificates
```

---

## 5. Frontend Implementation Specification

### 5.1 Components Tree
```
Frontend/src/
├── pages/
│   ├── assessments/
│   │   ├── MCQPracticeCenter.tsx       # S11: 20-card grid with filter pills
│   │   ├── MCQSessionPlayer.tsx        # S11: Practice session quiz modal
│   │   ├── MockExamination.tsx         # S12: Fullscreen timed exam workspace
│   │   │   ├── ExamTimerHeader.tsx     # Countdown clock (34:20) and autosave label
│   │   │   └── QuestionPalette.tsx     # 1 to 25 question navigation grid
│   │   └── AssessmentResultsPage.tsx   # S15: Result card, missed concepts & remediation
│   ├── operations/
│   │   ├── LeaderboardPage.tsx         # S22: Top 3 podium & ranking list
│   │   └── CertificatesPage.tsx        # S23: Certificate preview canvas & actions
```

### 5.2 Interactive Behaviors
* **Screen S12 Autosave:** The component maintains state locally and automatically syncs draft answers with the server every 10 seconds.
* **Question Palette:** Palette buttons change dynamically:
  * Gray: Unanswered
  * Red outline / Red filled: Answered
  * Yellow tag: Marked for review
* **Screen S15 Remediation Links:** Direct deep links to relevant recordings and exercises for instant revision.

---

## 6. QA Acceptance Scenarios & Definition of Done

* [x] **TC-01 (20 Sets Inventory):** Screen `S11` renders exactly 20 distinct set cards for Module 1.
* [x] **TC-02 (Timed Exam):** Screen `S12` starts the 45-minute countdown clock and autosaves candidate answers.
* [x] **TC-03 (Score 64 Result):** Scoring 64/100 renders Screen `S15` with "Next module still locked", listing Type conversion (3 wrong) and Operators (2 wrong).
* [x] **TC-04 (Score 75 Result):** Scoring 75/100 records `is_passed = True` and prepares Module 2 for sequential unlocking.
* [x] **TC-05 (Leaderboard Podium):** Screen `S22` renders Priya, Karthik, and Divya on the podium and highlights Ravi Kumar at rank #4.
* [x] **TC-06 (Certificate Download):** Screen `S23` renders the Certificate of Completion with unique ID `HAMO-PY-2026-098`.
