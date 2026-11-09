# NovaLMS Portal — Sprint 5 Specification
## Sprint 5: Live Projects, Mentor Support, Trainer & Admin Panels

* **Sprint Number:** 05 of 06
* **Duration:** 2 Weeks
* **Status:** Ready for Execution
* **Target Release:** NovaLMS Portal Version 1.0
* **Target Audience:** Enrolled Students, Mentors/Trainers, Institute Administrators
* **Design Identity:** Hamotech Red (`#E52320`), Structured Dashboards, Evaluation Rubrics

---

## 1. Sprint Goals & Objective

Deliver real-world project submissions with mentor rubric evaluation, topic video recordings in English/Telugu/Tamil, interactive doubt ticketing, full student ecosystem features (dashboard, assignments, fees, notifications), and the specialized **Trainer Panel** and **Admin Panel**.

```mermaid
flowchart TD
    subgraph StudentPortal["Student Actions"]
        S13["S13 Submit Live Project"]
        S14["S14 Watch Recording / Raise Doubt"]
        S19["S19 View Dashboard & Ring"]
        S24["S24 View Fees & Receipts"]
    end
    subgraph TrainerPanel["Trainer Actions"]
        T1["T1 Trainer Dashboard"]
        T2["T2 Rubric Evaluation (40/30/30)"]
    end
    subgraph AdminPanel["Admin Actions"]
        A1["A1 Admin KPI Dashboard"]
        A2["A2 Students Roster & Filter"]
        A3["A3 Course & Topic Builder"]
    end
    S13 --> T1 --> T2
    S14 --> T1
```

---

## 2. Screens Covered in Sprint 5

### 2.1 Student Portal Screens
| Screen ID | Screen Name | Core Features |
| :--- | :--- | :--- |
| **S13** | **Live Project Task** | Project header ("Student Result Report · Due 20 Nov"). Use case description, milestones (1: Input marks [Done], 2: Calculations [In progress], 3: Grade output [Open]), rubric breakdown (Correct output: 40, Code clarity: 30, Handles bad input: 30), GitHub link input / file upload, review status (`Not submitted` / `Pending`), `Submit work` button. |
| **S14** | **Recordings and Doubts** | Searchable module/topic recordings with language tags (English 42 min, Telugu 40 min, Tamil 41 min), "My doubts" list with statuses (`Answered`, `Open`), `[Raise ticket]` modal, `[Ask trainer]` button. |
| **S19** | **Student Dashboard** | Greeting ("Good morning, Ravi"), progress headline ("You are 62% through Module 1"), `[Resume topic 1.2]`, `[View syllabus]`, stats counter (Topics done: 4/6, Programs solved: 19/30, Streak: 7 days, Rank: #7), 62% SVG progress ring, Today's plan, Weekly activity bar chart. |
| **S20** | **Assignments** | Due this week cards (Student result report, String practice set, Loops worksheet), latest feedback card (Trainer: AR, Score: 8/10, Note: "Good logic. Add checks for marks above 100"), submit box. |
| **S21** | **Projects Overview** | Project tiers (Mini project: Billing app [Approved], Major project: Quiz app [In progress], Capstone [Locked]), review timeline (Submitted $\rightarrow$ Under review $\rightarrow$ Changes requested $\rightarrow$ Approved). |
| **S24** | **Fees and Payments** | Paid percentage ring (60%), paid amount (Rs. 15,000 / Rs. 25,000), next instalment due box (Rs. 5,000 · Due 05 Dec), `[Pay now]` button, instalment plan table (Nov Paid, Dec Due, Jan Upcoming), PDF receipt downloads. |
| **S25** | **Notifications** | Grouped alerts (Today vs Earlier) with category icons: Mock exam result ready, Project reviewed by trainer, Live class at 6:30 PM, Badge earned, Module 2 locked alert; `[Mark all read]` button. |
| **S17** | **Feedback** | 5-Star rating, clarity of explanation (Clear), difficulty rating (Just right), suggestions box, `[Send feedback]` button. |
| **S18** | **Account & Preferences** | Profile biodata, preferred explanation language (`English` / `Telugu` / `Tamil`), text size, keyboard-friendly games toggle. |

### 2.2 Trainer Panel Screens
| Screen ID | Screen Name | Core Features |
| :--- | :--- | :--- |
| **T1** | **Trainer Dashboard** | Greeting ("Welcome, Mr. Arun · 3 classes today · 12 submissions waiting"), action `[Review submissions]`, KPI counters (Batches: 4, Open doubts: 9, To evaluate: 12, Avg attendance: 86%), batch performance chart, open doubts queue. |
| **T2** | **Trainer Evaluation** | Review student submission ("Ravi Kumar · Batch Morning"). Code viewer + `[Open GitHub link]`, rubric inputs: Correct output (/40: 36), Code clarity (/30: 24), Bad input (/30: 20) $\rightarrow$ Total: 80/100, feedback textarea, `[Save grade]` button. |

### 2.3 Admin Panel Screens
| Screen ID | Screen Name | Core Features |
| :--- | :--- | :--- |
| **A1** | **Admin Dashboard** | Institute overview. Actions: `[Add student]`, `[Create batch]`. Metrics: Students [320], Active batches [12], Fees due [Rs. 4.2L], Placed [86], monthly admissions chart, recent students list. |
| **A2** | **Admin Students** | Student roster table with search bar, batch filter dropdown (`Morning`, `Evening`), `[Import Excel]`, status indicators (`Active`, `Fee due`). |
| **A3** | **Admin Course Builder** | Course structure tree editor (Course > Module > Topic), title editor, language tab checklist (English, Telugu, Tamil), 5 programs status, mini game status, recording link attachment, `[Publish]` button. |

---

## 3. Backend Implementation Specification

### 3.1 Django Apps & Models
* **App:** `projects`
  * `LiveProject`: `module`, `title`, `use_case`, `milestones` (JSON), `rubric` (JSON), `due_date_text`.
  * `ProjectSubmission`: `student`, `project`, `github_link`, `file_upload`, `submitted_code`, `status` (`pending`, `under_review`, `changes_requested`, `approved`), `score`, `rubric_scores` (JSON), `trainer_feedback`, `reviewed_by`.
* **App:** `support`
  * `VideoResource`: `module`, `topic`, `language`, `title`, `duration_text`, `video_url`.
  * `DoubtTicket`: `student`, `topic`, `question`, `code_context`, `status` (`open`, `answered`, `closed`), `trainer_reply`, `answered_by`.
  * `Notification`: `user`, `category`, `title`, `message`, `is_read`.
  * `Feedback`: `student`, `topic`, `rating`, `clarity`, `difficulty`, `suggestion`.
* **App:** `operations`
  * `FeeRecord`: `student`, `course`, `total_fee`, `paid_amount`, `next_instalment_amount`, `next_instalment_due_date`.
  * `FeeInstalment`: `fee_record`, `instalment_number`, `amount`, `due_month`, `status`, `receipt_id`.
  * `Assignment`: `student`, `title`, `due_date_text`, `status`, `score`, `trainer_feedback`.

### 3.2 REST API Endpoints

```
# Projects & Trainer
GET  /api/projects/modules/<id>/live-project/       -> S13: Project specs, milestones & rubric
POST /api/projects/live-projects/<id>/submit/      -> S13: Submit GitHub link / code
GET  /api/projects/trainer/submissions/            -> T1/T2: List submissions waiting for review
POST /api/projects/trainer/submissions/<id>/evaluate/ -> T2: Save rubric marks (40/30/30) & grade

# Support & Doubts
GET  /api/support/modules/<id>/recordings/          -> S14: Class recordings in EN/TE/TA
POST /api/support/doubts/                          -> S14: Submit student doubt ticket
GET  /api/support/trainer/doubts/                  -> T1: Trainer open doubts queue
POST /api/support/trainer/doubts/<id>/reply/       -> T1: Save trainer reply to doubt
POST /api/support/topics/<id>/feedback/            -> S17: Submit topic feedback
GET  /api/support/notifications/                   -> S25: List grouped notifications

# Operations & Dashboards
GET  /api/operations/student/dashboard/            -> S19: Dashboard stats, ring, today plan
GET  /api/operations/student/assignments/          -> S20: Assignments list & feedback
GET  /api/projects/student/overview/               -> S21: Project tiers & timeline
GET  /api/operations/student/fees/                 -> S24: Fee summary & instalment receipts
GET  /api/operations/trainer/dashboard/            -> T1: Trainer stats & batch chart
GET  /api/operations/admin/dashboard/              -> A1: Admin KPIs & admissions chart
GET  /api/operations/admin/students/               -> A2: Student management table
GET  /api/operations/admin/course-builder/         -> A3: Course structure editor
```

---

## 4. Frontend Implementation Specification

### 4.1 Component Tree & File Structure
```
Frontend/src/
├── layouts/
│   ├── TrainerLayout.tsx               # Dedicated trainer navbar and review drawer
│   └── AdminLayout.tsx                 # Admin sidebar with Institute Overview, Roster, Course Builder
├── pages/
│   ├── student/
│   │   ├── StudentDashboard.tsx        # S19: SVG progress ring, today plan, streak
│   │   ├── LiveProjectSubmission.tsx   # S13: Milestone checklist and GitHub submit
│   │   ├── ClassRecordingsPage.tsx     # S14: Video library with language badges
│   │   ├── DoubtSupportPage.tsx        # S14: Interactive doubt ticket thread
│   │   ├── AssignmentsPage.tsx         # S20: Due assignments and trainer feedback
│   │   ├── ProjectsOverviewPage.tsx    # S21: Mini/Major/Capstone tiers
│   │   ├── FeesPage.tsx                # S24: 60% paid ring and receipts table
│   │   ├── NotificationsPage.tsx       # S25: Grouped Today vs Earlier alerts
│   │   ├── CourseFeedbackPage.tsx      # S17: 5-star rating & clarity options
│   │   └── StudentProfilePage.tsx      # S18: Profile details & language switch
│   ├── trainer/
│   │   ├── TrainerDashboard.tsx        # T1: Batch metrics, doubts list
│   │   └── TrainerEvaluation.tsx       # T2: Rubric scoring sliders (40/30/30)
│   └── admin/
│       ├── AdminDashboard.tsx          # A1: Institute overview KPIs & admissions
│       ├── AdminStudentsRoster.tsx     # A2: Search, batch filters & Excel import
│       └── AdminCourseBuilder.tsx      # A3: Course > Module > Topic editor
```

---

## 5. QA Acceptance Scenarios & Definition of Done

* [x] **TC-01 (Project Submission):** Student can submit a GitHub link on Screen `S13`; status changes from `Not submitted` to `Pending`.
* [x] **TC-02 (Trainer Rubric Evaluation):** Trainer opens `T2`, inputs 36, 24, 20 marks, enters feedback, and clicks `Save grade`; score calculates to 80/100.
* [x] **TC-03 (Doubt Resolution):** Student raises doubt on `S14` $\rightarrow$ Trainer sees it in `T1` queue and replies $\rightarrow$ Student receives notification alert on `S25`.
* [x] **TC-04 (Fee Tracking):** Screen `S24` displays 60% paid, Rs. 5,000 next instalment due on 05 Dec, and generates PDF receipts.
* [x] **TC-05 (Admin Management):** Admin can filter student roster by Morning/Evening batch and view institute overview KPIs on Screen `A1`.
