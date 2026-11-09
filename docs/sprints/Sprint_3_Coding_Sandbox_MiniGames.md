# NovaLMS Portal — Sprint 3 Specification
## Sprint 3: In-Browser Coding Sandbox & Mini-Games

* **Sprint Number:** 03 of 06
* **Duration:** 2 Weeks
* **Status:** Ready for Execution
* **Target Release:** NovaLMS Portal Version 1.0
* **Target Audience:** Enrolled Students, Automated Judge Engine
* **Design Identity:** Hamotech Red (`#E52320`), Dark Code Editor, Instant Test Feedback

---

## 1. Sprint Goals & Objective

Deliver an interactive, safe in-browser Python IDE with 5 progressive coding exercises per topic, automated test execution with hidden cases, and engaging micro-games to reinforce concept mastery before advancing to the next topic.

```mermaid
flowchart LR
    S07["S07 Tutorial"] --> S08["S08 5 Guided Programs (IDE)"]
    S08 --> S09["S09 Mini Coding Game"]
    S09 --> S10["S10 Topic Completion Checklist"]
    S10 --> S06["S06 Next Topic Unlocked"]
```

---

## 2. Screens Covered in Sprint 3

| Screen ID | Screen Name | Core Features | Target Users |
| :--- | :--- | :--- | :--- |
| **S08** | **Guided Coding Practice** | Five numbered exercise step tabs (`1`, `2`, `3`, `4`, `5`). Active program header (`Program 2 · Add two marks`), problem prompt ("Read two marks and print the total. Use case: student result slip"), sample input (`40 35`), sample output (`75`), collapsible hint box ("Convert input to int before adding"), Monaco code editor with starter code, output test console (Sample test: `Passed`, Hidden tests: `Run to check`), action buttons: `[Reset]`, `[Run]`, `[Submit]`. | Enrolled Students |
| **S09** | **Mini Coding Game** | Topic micro-game (`Game: Predict the output`). Attempt counter, best score (`80`), question statement ("What is printed?"), Python code block (`x = "5"\nprint(x + x)`), radio choices (`A. 10`, `B. 55`, `C. Error`), score points counter (`60 points`), `[Use hint]` button with penalty deduction, `[Replay]` button, keyboard shortcut support (press 1, 2, or 3 to answer). | Enrolled Students |
| **S10** | **Topic Completion** | Topic milestone checklist card (`Topic 1.2 completed?`). Checklist items: Read the tutorial (`Done`), 5 guided programs (`5 of 5`), Mini game (`Passed`), Topic check quiz (`Pending`). Quick reflection pills (`Need help`, `Okay`, `Confident`). Primary action: `[Go to next topic: Operators]`. | Enrolled Students |

---

## 3. Sandboxed Code Execution Architecture

```
                                  Subprocess Execution Sandbox
                                               │
   ┌───────────────────────────────────────────┴───────────────────────────────────────────┐
   ▼                                           ▼                                           ▼
1. AST / Security Sanitizer             2. Process Isolation                        3. Automated Test Judge
   • Blocks: os, subprocess, shutil,       • Isolated python.exe execution             • Feeds sample input to stdin
     socket, urllib, requests, pty           • Memory limit: 64 MB                       • Evaluates stdout vs expected
   • Blocks: eval(), exec(), open()        • Hard timeout: 3 seconds                   • Tests against hidden test cases
```

### Safety Policy:
* Infinite loops (e.g. `while True: pass`) or CPU-heavy scripts are terminated after exactly 3.0 seconds with a clean error:
  `Time Limit Exceeded: Execution took longer than 3 seconds.`
* Malicious imports trigger a friendly syntax warning without executing on the host system.

---

## 4. Backend Implementation Specification

### 4.1 Django Apps & Models
* **App:** `learning`
  * `PracticeExercise`: `topic`, `sequence_number` (1 to 5), `title`, `prompt`, `starter_code`, `sample_input`, `sample_output`, `hidden_tests` (JSON list of input/output pairs), `hint`, `difficulty`.
  * `CodeAttempt`: `student`, `exercise`, `submitted_code`, `status` (`passed`, `failed`, `error`, `timeout`), `passed_tests`, `total_tests`, `execution_output`.
  * `GameChallenge`: `topic`, `title`, `question`, `code_snippet`, `options` (JSON), `correct_answer`, `hint`, `points` (100).
  * `GameAttempt`: `student`, `game`, `selected_answer`, `is_passed`, `score`, `hints_used`.
  * `TopicProgress`: `student`, `topic`, `is_tutorial_read`, `guided_programs_done`, `is_game_passed`, `is_completed`, `reflection`.

### 4.2 REST API Endpoints

```
GET  /api/learning/topics/<id>/exercises/      -> S08: List all 5 programs with starter code & sample I/O
POST /api/learning/exercises/<id>/run/         -> S08: Run code against sample input (no grade penalty)
POST /api/learning/exercises/<id>/submit/      -> S08: Grade against sample + hidden test cases & record attempt
GET  /api/learning/topics/<id>/game/           -> S09: Fetch topic mini-game challenge
POST /api/learning/games/<id>/attempt/         -> S09: Validate answer server-side and award score points
GET  /api/learning/topics/<id>/completion/     -> S10: Fetch completion checklist status
POST /api/learning/topics/<id>/completion/     -> S10: Submit reflection & mark topic complete
```

---

## 5. Frontend Implementation Specification

### 5.1 Components Tree
```
Frontend/src/
├── pages/
│   ├── practice/
│   │   ├── GuidedCodingPractice.tsx     # S08: Split screen IDE layout
│   │   ├── ExerciseTabs.tsx             # Numbered circles 1 through 5 with active/done status
│   │   ├── ProblemStatementCard.tsx     # Title, use case, sample I/O, and hints toggle
│   │   ├── MonacoCodeEditor.tsx         # Embedded Python editor with syntax highlighting
│   │   └── OutputTestResults.tsx        # Drawer showing Sample test & Hidden tests status
│   ├── games/
│   │   ├── CodingGamesPage.tsx          # S09: Output prediction game card
│   │   └── ScoreCounter.tsx             # Animated points and hint deduction counter
│   └── lessons/
│       └── TopicCompletionPage.tsx      # S10: 4-item checklist & reflection radio group
```

### 5.2 Layout & Interactive Features
* **Screen S08 (Split Workspace):**
  * Left pane: Exercise title, prompt, sample input/output boxes, and hint drawer.
  * Right pane: Monaco editor with Python font ligatures, reset/run/submit actions, and real-time test execution feedback.
* **Screen S09 (Keyboard Accessible):**
  * Users can select choices by clicking or by pressing number keys `1`, `2`, or `3`.
* **Screen S10 (Checklist & Reflection):**
  * Auto-checks completed activities; reflection options: `[Need help]` `[Okay]` `[Confident]`.

---

## 6. QA Acceptance Scenarios & Definition of Done

* [x] **TC-01 (5 Exercises Inventory):** Topic 1.2 provides exactly 5 progressive programs with sample inputs and expected outputs.
* [x] **TC-02 (Sample Run):** Clicking `Run` executes code against sample input without affecting attempt history.
* [x] **TC-03 (Submission & Hidden Tests):** Clicking `Submit` validates against hidden tests; passing all tests increments `guided_programs_done`.
* [x] **TC-04 (Infinite Loop Safety):** Running `while True:` stops within 3 seconds with a timeout notice.
* [x] **TC-05 (Mini-Game Validation):** Submitting answer `B. 55` in Screen `S09` awards points and marks `is_game_passed = True`.
* [x] **TC-06 (Checklist Completion):** Screen `S10` activates the `Go to next topic` button once the checklist conditions are met.
