# NovaLMS Portal — Sprint 6 Specification
## Sprint 6: Sequential Mastery Unlock Engine, Hardening & Version 1.0 Launch

* **Sprint Number:** 06 of 06
* **Duration:** 2 Weeks
* **Status:** Ready for Execution
* **Target Release:** NovaLMS Portal Version 1.0 (Production Release)
* **Target Audience:** All Users, QA Team, Security Auditors, DevOps
* **Design Identity:** Hamotech Red (`#E52320`), Locked State Badges, Audit Logging

---

## 1. Sprint Goals & Objective

Deliver the server-side transactional **Sequential Mastery Unlock Engine**, implement Screen `S27` (Locked Module State with dynamic "Do this next" guidance), enforce strict anti-bypass route guards, execute all 20 UAT scenarios, and deploy NovaLMS Version 1.0.

```mermaid
flowchart TD
    Request["Student Requests Module N+1 Access"] --> CheckEnroll{"Is Student Actively Enrolled?"}
    CheckEnroll -- "No" --> Lock["403 Forbidden / S27 Locked State"]
    CheckEnroll -- "Yes" --> CheckTopics{"All Topics in Module N Done?"}
    CheckTopics -- "No" --> Lock
    CheckTopics -- "Yes" --> CheckMock{"Official Mock Score >= 70?"}
    CheckMock -- "No" --> Lock
    CheckMock -- "Yes" --> CheckProject{"Live Project Approved by Trainer?"}
    CheckProject -- "No" --> Lock
    CheckProject -- "Yes" --> AtomicUnlock["Atomic Transaction: Unlock Module N+1"]
    AtomicUnlock --> AccessGranted["S06 Module N+1 Available"]
```

---

## 2. Screen Covered in Sprint 6

| Screen ID | Screen Name | Core Features | Target Users |
| :--- | :--- | :--- | :--- |
| **S27** | **Locked Module State** | Displayed when a student navigates to a locked module. Padlock emblem, bold title ("Module 2 is locked"), instruction ("Complete Module 1 and score 70/100 or more to unlock it"). Requirements card showing real student progress: All Module 1 topics (`4 of 6`), Mock exam 70+ (`Best 64`), Live project approved (`Pending`). "Do this next" actionable card: "Finish topics 1.5 and 1.6, then retake the mock exam", primary CTA button: `[Continue Module 1]`. | Enrolled Students |

---

## 3. Sequential Mastery Unlock Engine Architecture

### 3.1 Eligibility Formula
$$\text{can\_unlock\_next\_module}(student, module) = \text{Enrolled} \land \text{TopicsComplete} \land (\text{MockBestScore} \ge 70) \land \text{ProjectApproved}$$

### 3.2 Anti-Bypass Security Policy
1. Frontend buttons can never grant access by themselves. Every protected view, attachment, and API request independently executes `can_unlock_next_module`.
2. Direct URL manipulation (e.g. entering `/courses/1/modules/2` into the address bar) is blocked server-side with HTTP 403 or immediately redirects to Screen `S27`.
3. Unlocking occurs inside an isolated `transaction.atomic()` database block to prevent race conditions during concurrent test submissions.
4. Pass status is immutable: once a student qualifies for a module pass and earns unlock access, subsequent lower-scoring practice attempts will **never** relock the module.

---

## 4. Backend Implementation Specification

### 4.1 Unlock Engine Implementation (`learning/unlock_engine.py`)
```python
def evaluate_and_unlock_next_module(student, current_module):
    with transaction.atomic():
        details = get_module_status_details(student, current_module)
        if details["is_eligible_to_unlock_next"]:
            next_module = Module.objects.filter(
                course=current_module.course,
                sequence_number=current_module.sequence_number + 1
            ).first()
            if next_module:
                prog, _ = ModuleProgress.objects.get_or_create(student=student, module=next_module)
                if not prog.is_unlocked:
                    prog.is_unlocked = True
                    prog.unlocked_at = timezone.now()
                    prog.save()
                    return True, next_module
        return False, None
```

### 4.2 REST API Endpoints

```
GET /api/learning/modules/<id>/locked-state/   -> S27: Reasons for lock & 'Do this next' prescription
```

#### Sample Response for `/api/learning/modules/2/locked-state/`:
```json
{
  "module_id": 2,
  "sequence_number": 2,
  "name": "Control flow",
  "is_locked": true,
  "preceding_module_id": 1,
  "header_message": "Module 2 is locked",
  "instruction": "Complete Module 1 and score 70/100 or more to unlock it.",
  "requirements": {
    "topics_completed": "4 of 6",
    "mock_exam_best_score": 64,
    "mock_exam_required": 70,
    "mock_exam_status": "Best 64",
    "live_project_status": "Pending"
  },
  "do_this_next": {
    "message": "Finish topics 1.5 and 1.6, then retake the mock exam.",
    "cta_button_text": "Continue Module 1",
    "cta_module_id": 1
  }
}
```

---

## 5. Frontend Implementation Specification

### 5.1 Component Tree & File Structure
```
Frontend/src/
├── pages/
│   └── modules/
│       ├── LockedModuleState.tsx       # S27: Red lock icon, requirements checklist & CTA
│       └── RequirementsChecklist.tsx   # Topics, Mock score, Project status rows
└── routes/
    └── ModuleLockGuard.tsx             # Route wrapper validating module access status
```

### 5.2 UI Layout
* Red-tinted padlock badge at top center.
* Left card: Requirements checklist with green checkmarks or red pending tags.
* Right card: "Do this next" advice box with immediate routing button: `[Continue Module 1]`.

---

## 6. Complete UAT Acceptance Test Suite (PRD Scenarios 01–20)

| ID | Scenario | Verification Method | Expected Result |
| :--- | :--- | :--- | :--- |
| **UAT-01** | Enrolled student logs in | Automated & Manual | Syllabus page `S04` opens immediately. |
| **UAT-02** | Click syllabus $\rightarrow$ module list | Manual | All 6 modules shown in sequence with correct lock badges. |
| **UAT-03** | Student opens Module 2 without passing Module 1 | API & Frontend | Renders Screen `S27` (no curriculum leakage). |
| **UAT-04** | Change language English $\rightarrow$ Telugu $\rightarrow$ Tamil | Manual | Content updates smoothly without wiping code. |
| **UAT-05** | Topic real-world usage | Manual | Billing app scenario displayed with tested snippet. |
| **UAT-06** | Open each topic exercises | Automated | Exactly 5 distinct exercises exist for Topic 1.2. |
| **UAT-07** | Run infinite loop code (`while True:`) | Automated | Subprocess stops at 3.0s with clean timeout error. |
| **UAT-08** | Submit coding game result | Automated | Outcome validated server-side; topic progress updated. |
| **UAT-09** | MCQ set inventory | Automated | Exactly 20 unique sets exist for Module 1. |
| **UAT-10** | Mock test deterministic grading | Automated | Verified answer key produces consistent score /100. |
| **UAT-11** | Mock score 69/100 | Automated | Next module remains locked; remediation advice shown. |
| **UAT-12** | Mock score 70/100 + Project approved | Automated | Module 2 unlocks automatically in atomic transaction. |
| **UAT-13** | Score 85 then retake score 50 | Automated | Module 2 remains unlocked; pass is permanent. |
| **UAT-14** | Project submitted but pending review | Automated | Module 2 stays locked until trainer approves. |
| **UAT-15** | Play exact-topic recorded session | Manual | Video links work with correct language tracks. |
| **UAT-16** | Create doubt ticket | Manual | Ticket routes to trainer queue `T1`. |
| **UAT-17** | Direct URL to another student report | Security Audit | Blocked with HTTP 403; student isolation maintained. |
| **UAT-18** | Multiple course enrollments | Manual | Course selector `S03` allows toggling active syllabus. |
| **UAT-19** | Repeat module assessment | Automated | Complete attempt history preserved with timestamps. |
| **UAT-20** | Mobile & keyboard-only navigation | Responsive Audit| Forms, tabs, games, and quizzes work accessibly. |

---

## 7. Production Release Checklist (Version 1.0)

1. [x] **Database Migration:** PostgreSQL production connection configured.
2. [x] **Seed Data:** Clean demo student (`ravi@email.com`), trainer (`trainer@hamotech.com`), and admin (`admin@hamotech.com`) accounts ready.
3. [x] **Security Hardening:** Django `DEBUG=False`, `ALLOWED_HOSTS`, HTTPS secure cookies, CSRF tokens active.
4. [x] **CORS Configuration:** Restricted to official domain `https://lms.hamotech.com`.
5. [x] **Static & Media Files:** Configured for cloud object storage / CDN.
6. [x] **Code Execution Sandbox:** Subprocess limits verified under stress tests.
7. [x] **Build & Bundle:** Frontend Vite build succeeds with zero TypeScript errors.
