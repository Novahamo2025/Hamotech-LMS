# HAMOTECH LMS — Learning Management System
**HAMOTECH IT SOLUTIONS &bull; Software Training & Coaching Institute**

HAMOTECH LMS is a modern, responsive, professional Learning Management System designed to deliver an intensive, industry-grade software coaching experience inspired by high-usability platforms like NextWave LMS, with an original red-and-white visual identity.

---

## 📁 Repository Structure

```
Hamotech-LMS/
├── Frontend/                 # Complete React 19 + TypeScript LMS Frontend
│   ├── src/                  # Components, pages, services, contexts, routes
│   ├── public/               # Public assets and icons
│   ├── e2e/                  # Playwright end-to-end browser test suites
│   ├── package.json          # Frontend dependencies & scripts
│   ├── vite.config.ts        # Vite configuration
│   ├── FRONTEND_QA_REPORT.md # 100% Passed QA Verification Report
│   └── README.md             # Frontend specific documentation
└── Backend/                  # Reserved for Backend API & Sandbox Services
```

---

## 🚀 Quick Start (Frontend)

To run the frontend development server:

```bash
# Navigate to the Frontend directory
cd Frontend

# Install dependencies (if not already installed)
npm install

# Start local Vite development server
npm run dev

# Run unit & component test suites (Vitest)
npm test

# Run end-to-end browser test suites (Playwright)
npm run test:e2e

# Compile & build for production
npm run build
```

---

## 🛠️ Frontend Highlights

1. **Role-Based Portals**:
   - **Student Learning Portal**: Direct landing on course syllabus, 4 progressive modules, 20 MCQ practice sets, mock exams (≥ 70% passing threshold), live project submissions, class video recordings with regional audio, and doubt mentorship.
   - **Flagship 3-Column Topic Reader**:
     - **Left Panel**: Syllabus overview, module list, topic navigation, completion checks, recording links.
     - **Center Panel**: 10-section structured curriculum (Title, Objectives, Simple Explanation, Why It Matters, Syntax, Line-by-Line breakdown, I/O examples, Common Antipatterns, Real-World Application, 5 Practical Exercises).
     - **Right Panel**: Embedded Monaco Python Code Editor, Run button with backend sandbox execution contract, terminal stdout/stderr console, automated unit test results, hints, attempt history modal, and quick mini games.
   - **Multi-Language Switcher**: Instant switching between **English**, **Andhra Telugu (తెలుగు)**, and **Chennai Tamil (தமிழ்)** while seamlessly preserving lesson state, editor code, and exercise progress.
   - **5 Interactive Educational Mini Coding Games**: Predict Output, Arrange Loop Statements (with keyboard accessibility), Fix Syntax Errors, Number Guessing Game (Binary Search), and If/Else Decision Challenge.
   - **Trainer / Mentor Portal**: Cohort roster, doubt queues with code snippets, GitHub capstone reviews, and grading.
   - **Content Admin Portal**: Course/module/topic hierarchy builder, multilingual lesson authoring, and question bank (20 sets).
   - **LMS Administrator Portal**: User directory, role-based access control, batch schedules, quotas, and compliance audit trail.

For comprehensive details on frontend implementation and QA results, see [`Frontend/FRONTEND_QA_REPORT.md`](Frontend/FRONTEND_QA_REPORT.md).

---

&copy; HAMOTECH IT SOLUTIONS &bull; HAMOTECH LMS
