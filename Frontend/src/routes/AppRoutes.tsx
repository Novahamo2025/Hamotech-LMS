import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout';
import { AuthLayout } from '../layouts/AuthLayout';
import { StudentLayout } from '../layouts/StudentLayout';
import { TrainerLayout } from '../layouts/TrainerLayout';
import { AdminLayout } from '../layouts/AdminLayout';
import { ProtectedRoute } from './ProtectedRoute';

// Public Pages (Screens W1 - W4)
import { HomePage } from '../pages/public/HomePage';
import { CourseDetailPage } from '../pages/public/CourseDetailPage';
import { PlacementsPage } from '../pages/public/PlacementsPage';
import { AboutPage } from '../pages/public/AboutPage';
import { ContactPage } from '../pages/public/ContactPage';

// Auth Pages (Screens S01, S02, S26)
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '../pages/auth/ResetPasswordPage';
import { VerifyOtpPage } from '../pages/auth/VerifyOtpPage';
import { ProfileCompletionPage } from '../pages/auth/ProfileCompletionPage';

// Student Pages (Screens S03 - S27)
import { StudentDashboard } from '../pages/dashboard/StudentDashboard';
import { CourseSelector } from '../pages/courses/CourseSelector';
import { ModuleListing } from '../pages/modules/ModuleListing';
import { ModuleOverview } from '../pages/modules/ModuleOverview';
import { TopicTutorialReader } from '../pages/lessons/TopicTutorialReader';
import { GuidedCodingPractice } from '../pages/practice/GuidedCodingPractice';
import { CodingGamesPage } from '../pages/games/CodingGamesPage';
import { TopicCompletionPage } from '../pages/lessons/TopicCompletionPage';
import { MCQPracticeCenter } from '../pages/assessments/MCQPracticeCenter';
import { MCQSessionPlayer } from '../pages/assessments/MCQSessionPlayer';
import { MockExamination } from '../pages/assessments/MockExamination';
import { AssessmentResultsPage } from '../pages/assessments/AssessmentResultsPage';
import { LiveProjectSubmission } from '../pages/projects/LiveProjectSubmission';
import { ClassRecordingsPage } from '../pages/recordings/ClassRecordingsPage';
import { DoubtSupportPage } from '../pages/support/DoubtSupportPage';
import { ProgressReportsPage } from '../pages/progress/ProgressReportsPage';
import { CourseFeedbackPage } from '../pages/feedback/CourseFeedbackPage';
import { StudentProfilePage } from '../pages/profile/StudentProfilePage';

// Trainer Pages (Screens T1 - T2)
import { TrainerDashboard } from '../pages/trainer/TrainerDashboard';
import { InstructorContentStudio } from '../pages/trainer/InstructorContentStudio';
import { TrainerDoubtsQueue } from '../pages/trainer/TrainerDoubtsQueue';
import { TrainerProjectReviews } from '../pages/trainer/TrainerProjectReviews';
import { TrainerStudentsRoster } from '../pages/trainer/TrainerStudentsRoster';

// Hamotech LMS Super Admin Dashboard
import { AdminDashboard } from '../pages/admin/AdminDashboard';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Website Routes (Screens W1 - W4) */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/courses/:courseSlug" element={<CourseDetailPage />} />
        <Route path="/placements" element={<PlacementsPage />} />
        <Route path="/success-stories" element={<PlacementsPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
      </Route>

      {/* Auth Public Routes (Screens S01, S02, S26) */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/verify-otp" element={<VerifyOtpPage />} />
        <Route path="/profile-completion" element={<ProfileCompletionPage />} />
      </Route>

      {/* Student Learning Portal (GeeksforGeeks / W3Schools Dashboard) */}
      <Route element={<StudentLayout />}>
        <Route path="/dashboard" element={<StudentDashboard />} />
        <Route path="/student/dashboard" element={<StudentDashboard />} />
        <Route path="/portal/courses" element={<StudentDashboard />} />
        <Route path="/courses" element={<StudentDashboard />} />
        <Route path="/courses/:courseId/learn" element={<StudentDashboard />} />
        <Route path="/courses/:courseId/learn/:topicId" element={<StudentDashboard />} />
      </Route>

      {/* Student Protected Assessment & Profile Pages (Screens S04 - S27) */}
      <Route element={<ProtectedRoute allowedRoles={['student', 'trainer', 'content_admin', 'lms_admin']} />}>
        <Route element={<StudentLayout />}>
          <Route path="/courses/:courseId/syllabus" element={<Navigate to="/dashboard" replace />} />
          <Route path="/courses/:courseId/modules" element={<ModuleListing />} />
          <Route path="/courses/:courseId/modules/:moduleId" element={<ModuleOverview />} />

          <Route path="/courses/:courseId/practice/:exerciseId" element={<GuidedCodingPractice />} />
          <Route path="/courses/:courseId/games" element={<CodingGamesPage />} />
          <Route path="/courses/:courseId/topic-completed/:topicId" element={<TopicCompletionPage />} />
          <Route path="/courses/:courseId/assessments/mcq" element={<MCQPracticeCenter />} />
          <Route path="/courses/:courseId/assessments/mcq/:setId" element={<MCQSessionPlayer />} />
          <Route path="/courses/:courseId/assessments/mock" element={<MockExamination />} />
          <Route path="/courses/:courseId/assessments/results" element={<AssessmentResultsPage />} />
          <Route path="/courses/:courseId/projects" element={<LiveProjectSubmission />} />
          <Route path="/courses/:courseId/recordings" element={<ClassRecordingsPage />} />
          <Route path="/support/doubts" element={<DoubtSupportPage />} />
          <Route path="/progress" element={<ProgressReportsPage />} />
          <Route path="/feedback" element={<CourseFeedbackPage />} />
          <Route path="/profile" element={<StudentProfilePage />} />
        </Route>
      </Route>

      {/* Trainer Portal (Screens T1 - T2) */}
      <Route element={<ProtectedRoute allowedRoles={['trainer', 'lms_admin']} />}>
        <Route element={<TrainerLayout />}>
          <Route path="/trainer/dashboard" element={<TrainerDashboard />} />
          <Route path="/trainer/studio" element={<InstructorContentStudio />} />
          <Route path="/trainer/courses/:courseId/studio" element={<InstructorContentStudio />} />
          <Route path="/trainer/doubts" element={<TrainerDoubtsQueue />} />
          <Route path="/trainer/projects" element={<TrainerProjectReviews />} />
          <Route path="/trainer/students" element={<TrainerStudentsRoster />} />
        </Route>
      </Route>

      {/* Hamotech LMS Super Admin Dashboard */}
      <Route element={<ProtectedRoute allowedRoles={['lms_admin', 'content_admin']} />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboard initialTab="overview" />} />
          <Route path="/admin/dashboard" element={<AdminDashboard initialTab="overview" />} />
          <Route path="/admin/courses" element={<AdminDashboard initialTab="courses" />} />
          <Route path="/admin/students" element={<AdminDashboard initialTab="students" />} />
          <Route path="/admin/enrollments" element={<AdminDashboard initialTab="enrollments" />} />
          <Route path="/admin/enquiries" element={<AdminDashboard initialTab="enquiries" />} />
          <Route path="/admin/trainers" element={<AdminDashboard initialTab="trainers" />} />
          <Route path="/admin/batches" element={<AdminDashboard initialTab="batches" />} />
          <Route path="/admin/events" element={<AdminDashboard initialTab="events" />} />
          <Route path="/admin/site-cms" element={<AdminDashboard initialTab="site-cms" />} />
        </Route>
      </Route>

      {/* 404 Catch-All */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
