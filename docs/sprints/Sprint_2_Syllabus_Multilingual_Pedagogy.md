# NovaLMS Portal — Sprint 2 Specification
## Sprint 2: Core Syllabus & Multilingual Pedagogy Workspace

* **Sprint Number:** 02 of 06
* **Duration:** 2 Weeks
* **Status:** Ready for Execution
* **Target Release:** NovaLMS Portal Version 1.0
* **Target Audience:** Enrolled Students, Curriculum Designers
* **Design Identity:** Hamotech Red (`#E52320`), Pure White (`#FFFFFF`), Clean Cards & Language Tabs

---

## 1. Sprint Goals & Objective

Deliver the syllabus-first learning journey, ordered module cards, and the flagship **3-Column Multilingual Tutorial Reader** allowing students to switch seamlessly between English, Andhra Telugu, and Chennai Tamil explanations without resetting their code or progress.

```mermaid
flowchart LR
    S04["S04 Syllabus Landing"] --> S05["S05 Module Listing"]
    S05 --> S06["S06 Module Overview"]
    S06 --> S07["S07 Multilingual Tutorial Reader"]
    subgraph S07_Workspace["S07 Pedagogical Tabs"]
        EN["English Mode"]
        TE["Andhra Telugu Mode"]
        TA["Chennai Tamil Mode"]
    end
    S07 --- S07_Workspace
```

---

## 2. Screens Covered in Sprint 2

| Screen ID | Screen Name | Core Features | Target Users |
| :--- | :--- | :--- | :--- |
| **S04** | **Course Syllabus Landing** | Post-login default view. Course objective, overall progress percentage (`18%`), ordered syllabus overview (Module 1 Basics: 6 topics, Module 2 Control flow: 7 topics, Module 3 Functions: 6 topics), `View Modules` CTA button, prerequisite banner ("Only Module 1 is open. Module 2 unlocks after you finish Module 1 and score 70/100 or more"). | Enrolled Students |
| **S05** | **Module Listing** | Ordered module cards displaying sequence number, title, topic count, completion percentage, best score, and status: `IN PROGRESS` (Module 1), `LOCKED - Needs Module 1 score 70+` (Module 2), `LOCKED` (Modules 3–6). | Enrolled Students |
| **S06** | **Module Overview** | Module 1 · Python Basics banner, prerequisite note, expected outcomes ("Store and print data, take input, do calculations, and write small programs for a student marks report"), topics checklist with statuses (`Done`, `In progress`, `Open`, `Locked`), `Prior questions`, `Ask for help`, `Start tutorial` CTA. | Enrolled Students |
| **S07** | **Topic Tutorial Reader** | Flagship learning workspace. Breadcrumb nav, topic title (`1.2 Input and output`), language switcher pills (`[English]`, `[Telugu]`, `[Tamil]`), definition & "why this matters", syntax code sample, line-by-line breakdown, real-world software use case card (Billing app: price $\rightarrow$ tax $\rightarrow$ bill), left topics sidebar, right practice preview, action bar (`Previous`, `I need help`, `Recording`, `Start 5 programs`). | Enrolled Students |

---

## 3. Multilingual Pedagogy Standards

* **Language Rules:**
  1. Python keywords, built-ins (`print()`, `input()`, `int()`, `float()`), syntax symbols, and code snippets remain in **standard English** across all modes.
  2. **Andhra Telugu:** Friendly, conversational Romanized Telugu with natural regional examples:
     > *"input() ante user type chesina value ni teesukodaniki use chestam. print() ante output screen meeda chupinchadaniki use chestam. Example: students marks list lo prati mark ni add cheyadaniki idi use avutundi."*
  3. **Chennai Tamil:** Conversational Chennai Tanglish commonly spoken in coaching institutes:
     > *"input() use panni user type panra value-va read pannalam. print() moolama result screen-la kaatalam. Example: students marks list-la irukkura marks ellam total panna idha use pannalaam."*
  4. Language switching must be purely client-side or instant via query parameter (`?lang=te`) without wiping any unsaved editor code or resetting progress checkpoints.

---

## 4. Backend Implementation Specification

### 4.1 Django Apps & Models
* **App:** `courses`
  * `Module`: `course`, `sequence_number`, `name`, `description`, `pass_mark` (70), `is_required`.
  * `Topic`: `module`, `order_number`, `name`, `summary`, `learning_outcomes`, `is_mandatory`.
  * `LocalizedLesson`: `topic`, `language_code` (`en`, `te`, `ta`), `title`, `what_and_why`, `syntax_sample`, `line_by_line_explanation`, `common_mistakes`.
  * `RealUseCase`: `topic`, `feature_name`, `project_context`, `input_description`, `business_logic`, `output_description`, `sample_code`.

### 4.2 REST API Endpoints

```
GET /api/courses/<id>/syllabus/                -> S04: Objective, progress %, modules list
GET /api/courses/modules/<id>/                 -> S06: Module overview, topic list & statuses
GET /api/courses/topics/<id>/tutorial/?lang=.. -> S07: Multilingual lesson & real use case
```

#### Sample Response for `/api/courses/topics/2/tutorial/?lang=te`:
```json
{
  "topic_id": 2,
  "module_number": 1,
  "title": "Input and output",
  "current_language": "te",
  "content": {
    "title": "Input and output",
    "what_and_why": "input() ante user type chesina value ni teesukodaniki use chestam...",
    "syntax_sample": "name = input(\"Peru emiti: \")\nprint(\"Namaskaram\", name)"
  },
  "real_use_case": {
    "feature_name": "Billing app: input item price -> add tax -> print the bill."
  }
}
```

---

## 5. Frontend Implementation Specification

### 5.1 Components Tree
```
Frontend/src/
├── pages/
│   ├── courses/
│   │   └── CourseSyllabusLanding.tsx   # S04: Progress, syllabus cards, prerequisite note
│   ├── modules/
│   │   ├── ModuleListing.tsx           # S05: Module cards with lock/progress indicators
│   │   └── ModuleOverview.tsx          # S06: Topic checklist with Done/In progress/Locked
│   └── lessons/
│       ├── TopicTutorialReader.tsx     # S07: Main 3-column learning layout
│       ├── LanguageSwitcher.tsx        # English | Telugu | Tamil tab pill component
│       ├── RealUseCaseCard.tsx         # Real-world software application container
│       └── TopicLeftNav.tsx            # Sibling topic checkmark navigator
```

### 5.2 Layout Requirements
* **Left Column (Width: 260px):** Sibling topics in Module 1 showing order numbers (`1.1`, `1.2`), names, and completion checkmarks.
* **Center Column (Fluid):** Concept explanation card, interactive language pill buttons, code syntax block with copy button, line-by-line explanation, and real-world use case box.
* **Right Column (Width: 240px):** Practice status indicator (Programs 1 to 5, Mini game status) and quick link to class recordings.
* **Bottom Action Bar:** Sticky bar with `[Previous]`, `[I need help]`, `[Recording]`, and primary `[Start 5 programs]` button in `#E52320`.

---

## 6. QA Acceptance Scenarios & Definition of Done

* [x] **TC-01 (Syllabus First):** Logging in immediately opens Screen `S04` showing current course progress and syllabus modules.
* [x] **TC-02 (Module Lock Indication):** In Screen `S05`, Module 1 is labeled `IN PROGRESS`, while Module 2 is labeled `LOCKED Needs Module 1 score 70+`.
* [x] **TC-03 (Language Switch):** In Screen `S07`, clicking `Telugu` updates the explanation text to conversational Andhra Telugu without refreshing the page.
* [x] **TC-04 (Real Use Case):** Topic 1.2 displays the Billing app scenario with real inputs, business logic, and output sample.
* [x] **TC-05 (Navigation Gate):** Clicking `Start 5 programs` smoothly navigates to Screen `S08` for the active topic.
