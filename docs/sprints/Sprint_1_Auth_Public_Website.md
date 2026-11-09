# NovaLMS Portal — Sprint 1 Specification
## Sprint 1: Foundations, Public Website & Student Onboarding

* **Sprint Number:** 01 of 06
* **Duration:** 2 Weeks
* **Status:** In Progress / Foundations Complete
* **Target Release:** NovaLMS Portal Version 1.0
* **Target Audience:** Public Visitors, Prospective Students, Enrolled Learners
* **Design Identity:** Hamotech Red (`#E52320`), Pure White (`#FFFFFF`), Slate Gray (`#F8FAFC`)

---

## 1. Sprint Goals & Objective

Deliver the entire public-facing presence of **Hamotech IT Solutions** along with end-to-end authentication, secure password recovery using 6-digit OTPs, and the student course selector.

```mermaid
flowchart LR
    Visitor --> W1["W1 Home Page"]
    W1 --> W2["W2 Course Detail"]
    W1 --> W3["W3 Placements"]
    W1 --> W4["W4 Contact Page"]
    W1 --> S01["S01 Register"]
    S01 --> S26["S26 OTP Verify"]
    S26 --> S02["S02 Sign In"]
    S02 --> S03["S03 Course Selector"]
```

---

## 2. Screens Covered in Sprint 1

| Screen ID | Screen Name | Core Features | Target Users |
| :--- | :--- | :--- | :--- |
| **W1** | **Website Home Page** | Hero section ("Learn. Build. Get hired."), stats pills (`500+` students, `50+` partners, `90%` placement rate, `8+` years experience), Popular courses cards (`Full Stack`, `Python`, `Java`, `Testing`), CTA buttons (`Explore courses`, `Book free demo`, `Login`, `Enroll now`). | Public Visitors |
| **W2** | **Course Detail Page** | Full Stack / Python detail, 6-month duration, syllabus overview, tools learned (`Python`, `Django`, `HTML`, `CSS`, `JavaScript`, `Git`, `MySQL`), course fee summary with EMI notice, `Download brochure` CTA. | Prospective Students |
| **W3** | **Placements Page** | Placement rate metric (`90%`), highest package (`Rs. 12 LPA`), companies visited (`50+`), recently placed alumni cards (Ravi Kumar - Infosys, Priya S - TCS, Karthik M - Wipro), hiring partner logos. | Prospective Students |
| **W4** | **Contact Page** | Enquiry form (Name, mobile, course interested), office address, phone, email, and embedded map placeholder. | Prospective Students |
| **S01** | **Student Registration** | Full name, college, email, mobile (`+91`), student ID (optional/configurable), password, terms & privacy agreement, `Register and verify email` CTA. | New Students |
| **S02** | **Sign In / Recovery** | Email, password, remember me checkbox, `Forgot password?` link, rate-limiting lockout warning, sign-in CTA. | Registered Users |
| **S26** | **Forgot Password & OTP** | 6-digit OTP code entry inputs, auto-advancing focus, 15-minute expiration countdown, `Resend code in 00:28` timer, verify CTA. | Users Recovering Access |
| **S03** | **Course Selector** | Enrolled courses card with active batch timing ("Python Programming - Morning · Starts 10 Nov"), `Open syllabus` CTA, available courses ("Java Programming - Evening · Starts 25 Nov") with `Join course` CTA. | Enrolled Students |

---

## 3. Backend Implementation Specification

### 3.1 Django Apps & Models
* **App:** `accounts`
  * `User`: Custom user with `email` as `USERNAME_FIELD`, `full_name`, `role` (`STUDENT`, `TRAINER`, `ADMIN`), `phone`, `college`, `student_id_code`, `preferred_language` (`en`, `te`, `ta`), `streak_days`, `batch_rank`.
  * `OTPVerification`: `email`, `otp_code` (6 digits), `created_at`, `expires_at`, `is_verified`.
* **App:** `courses`
  * `Course`: `title`, `slug`, `description`, `duration_text`, `category`, `tools_learned` (JSON), `fee_amount`, `pass_score_default` (70), `icon_letter`, `is_popular`.
  * `Batch`: `course`, `name` ("Morning", "Evening"), `timing` ("Starts 10 Nov · 09:00 AM"), `trainer`.
  * `CourseEnrollment`: `student`, `course`, `batch`, `status` (`active`, `completed`, `dropped`).
* **App:** `operations`
  * `PlacementRecord`: `student_name`, `company`, `lpa_package`, `role`, `avatar_initials`.

### 3.2 REST API Endpoints

```
POST /api/auth/register/              -> Create student account
POST /api/auth/login/                 -> Authenticate session / token
POST /api/auth/logout/                -> Terminate session
POST /api/auth/forgot-password/       -> Generate & send 6-digit OTP
POST /api/auth/verify-otp/            -> Validate OTP and set new password
GET  /api/auth/me/                    -> Fetch current user profile & streak
GET  /api/operations/public/website/  -> Get W1 stats, popular courses & W3 placements
POST /api/operations/public/contact-enquiry/ -> Submit W4 enquiry form
GET  /api/courses/                    -> List published courses
GET  /api/courses/<slug>/             -> Get W2 course syllabus & tools details
GET  /api/courses/enrolled/           -> Get S03 enrolled vs available courses
POST /api/courses/<id>/enroll/        -> Join course & batch (auto-unlocks Module 1)
```

---

## 4. Frontend Implementation Specification

### 4.1 Component Tree & File Structure
```
Frontend/src/
├── layouts/
│   ├── PublicLayout.tsx              # Top navigation bar with logo, links, Login & Enroll buttons
│   └── AuthLayout.tsx                # Centered auth card with Hamotech red emblem
├── pages/
│   ├── public/
│   │   ├── HomePage.tsx              # W1: Hero, trust metrics, popular courses
│   │   ├── CourseDetailPage.tsx      # W2: Syllabus, tools list, trainer info, fee
│   │   ├── PlacementsPage.tsx        # W3: Packages, placed alumni, hiring partners
│   │   └── ContactPage.tsx           # W4: Enquiry form with interactive validation
│   ├── auth/
│   │   ├── RegisterPage.tsx          # S01: Registration with college & student ID
│   │   ├── LoginPage.tsx             # S02: Sign in with remember me & rate notice
│   │   └── VerifyOtpPage.tsx         # S26: 6-digit OTP input with countdown timer
│   └── courses/
│       └── CourseSelector.tsx        # S03: Enrolled cards and joinable batches
```

### 4.2 Key UI Features & Styling
* **Brand Red:** `#E52320` primary button fills, logo accents, and stat pill highlights.
* **OTP Input:** 6 individual inputs handling keyboard backspace, arrow navigation, and clipboard paste.
* **Responsive Cards:** Mobile-first layout wrapping seamlessly from single-column mobile to 4-column desktop grids.

---

## 5. QA Acceptance Scenarios & Definition of Done

* [x] **TC-01 (Public Home):** Visiting `/` or `/home` renders the hero, trust statistics (`500+`, `50+`, `90%`, `8+`), and 4 popular courses.
* [x] **TC-02 (Course Detail):** Clicking "View details" opens `/courses/python-programming` with complete syllabus topics and tools learned.
* [x] **TC-03 (Registration):** New student can register with name, email, mobile, college, and password; account is saved with role `STUDENT`.
* [x] **TC-04 (Password Recovery):** Requesting OTP sends a 6-digit code with a 15-minute expiry; entering the correct OTP allows setting a new password.
* [x] **TC-05 (Course Selector):** After login, student with an enrollment sees active batch details and can click `Open syllabus`.
