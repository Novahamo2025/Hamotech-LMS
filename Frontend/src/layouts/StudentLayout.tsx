import React, { useState } from 'react';
import { Outlet, useParams, useLocation, Navigate } from 'react-router-dom';
import { StudentNavbar } from '../components/navigation/StudentNavbar';
import { StudentSidebar } from '../components/navigation/StudentSidebar';
import { useAuth } from '../context/AuthContext';

export const StudentLayout: React.FC = () => {
  const { courseId } = useParams<{ courseId?: string }>();
  const location = useLocation();
  const { user } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Auto-redirect Administrators and Trainers to their dedicated portals if they navigate to student dashboard roots
  if (user?.role === 'lms_admin' || user?.role === 'content_admin') {
    if (
      location.pathname === '/dashboard' ||
      location.pathname === '/student/dashboard' ||
      location.pathname === '/portal/courses' ||
      location.pathname === '/courses'
    ) {
      return <Navigate to="/admin/dashboard" replace />;
    }
  }

  if (user?.role === 'trainer') {
    if (
      location.pathname === '/dashboard' ||
      location.pathname === '/student/dashboard' ||
      location.pathname === '/portal/courses' ||
      location.pathname === '/courses'
    ) {
      return <Navigate to="/trainer/dashboard" replace />;
    }
  }

  const isFullWidthDashboard =
    location.pathname.startsWith('/dashboard') ||
    location.pathname.startsWith('/student/dashboard') ||
    location.pathname.startsWith('/portal') ||
    location.pathname === '/courses' ||
    location.pathname.includes('/learn');

  if (isFullWidthDashboard) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex flex-col">
        <Outlet />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col">
      <StudentNavbar
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        isSidebarOpen={isSidebarOpen}
      />

      <div className="flex-1 flex w-full">
        <StudentSidebar
          courseId={courseId || 'crs_py_101'}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
