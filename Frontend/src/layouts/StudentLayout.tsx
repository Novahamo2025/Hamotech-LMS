import React, { useState } from 'react';
import { Outlet, useParams } from 'react-router-dom';
import { StudentNavbar } from '../components/navigation/StudentNavbar';
import { StudentSidebar } from '../components/navigation/StudentSidebar';

export const StudentLayout: React.FC = () => {
  const { courseId } = useParams<{ courseId?: string }>();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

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
