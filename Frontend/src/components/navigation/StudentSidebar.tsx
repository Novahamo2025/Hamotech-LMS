import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard,
  BookOpen, 
  Layers, 
  Code2, 
  Gamepad2, 
  CheckSquare, 
  Award, 
  FolderGit2, 
  Video, 
  HelpCircle, 
  TrendingUp, 
  MessageSquareHeart,
  ChevronRight
} from 'lucide-react';
import { cn } from '../../utils/cn';

interface StudentSidebarProps {
  courseId?: string;
  isOpen?: boolean;
  onClose?: () => void;
}

export const StudentSidebar: React.FC<StudentSidebarProps> = ({
  courseId = 'crs_py_101',
  isOpen = false,
  onClose,
}) => {
  const navItems = [
    {
      to: '/dashboard',
      label: 'Student Dashboard',
      icon: LayoutDashboard,
      badge: 'Portal',
    },
    {
      to: `/courses/${courseId}/modules`,
      label: 'Modules Progression',
      icon: Layers,
    },
    {
      to: `/courses/${courseId}/learn`,
      label: 'Learning Track (Course Player)',
      icon: Code2,
      badge: 'Live',
      highlight: true,
    },
    {
      to: `/courses/${courseId}/games`,
      label: 'Mini Coding Games',
      icon: Gamepad2,
    },
    {
      to: `/courses/${courseId}/assessments/mcq`,
      label: 'MCQ Practice (20 Sets)',
      icon: CheckSquare,
    },
    {
      to: `/courses/${courseId}/assessments/mock`,
      label: 'Mock Exam (70% Pass)',
      icon: Award,
    },
    {
      to: `/courses/${courseId}/projects`,
      label: 'Live Project Submission',
      icon: FolderGit2,
    },
    {
      to: `/courses/${courseId}/recordings`,
      label: 'Class Recordings',
      icon: Video,
    },
    {
      to: '/support/doubts',
      label: 'Doubts & Mentorship',
      icon: HelpCircle,
    },
    {
      to: '/progress',
      label: 'Progress & Analytics',
      icon: TrendingUp,
    },
    {
      to: '/feedback',
      label: 'Topic Feedback',
      icon: MessageSquareHeart,
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden backdrop-blur-xs"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          'fixed lg:sticky top-16 left-0 z-30 h-[calc(100vh-4rem)] w-64 bg-white border-r border-[#E5E7EB] flex flex-col justify-between py-4 transition-transform duration-200 ease-in-out shrink-0 overflow-y-auto',
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="px-3 space-y-1">
          <div className="px-3 pb-2 pt-1 text-[11px] font-bold uppercase tracking-wider text-[#737B88]">
            Learning Track
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    'group flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold transition-all duration-150',
                    isActive
                      ? 'bg-red-50 text-[#D92332] shadow-2xs font-bold'
                      : 'text-[#20242B] hover:bg-gray-50 hover:text-[#D92332]'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="flex items-center gap-2.5">
                      <Icon
                        className={cn(
                          'w-4 h-4 transition-colors',
                          isActive ? 'text-[#D92332]' : 'text-gray-500 group-hover:text-[#D92332]'
                        )}
                      />
                      <span>{item.label}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {item.badge && (
                        <span
                          className={cn(
                            'text-[10px] px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider',
                            isActive
                              ? 'bg-[#D92332] text-white'
                              : 'bg-gray-100 text-gray-600 group-hover:bg-red-100 group-hover:text-[#D92332]'
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                      <ChevronRight
                        className={cn(
                          'w-3.5 h-3.5 transition-transform duration-150',
                          isActive ? 'text-[#D92332] opacity-100 translate-x-0.5' : 'text-gray-400 opacity-0 group-hover:opacity-100'
                        )}
                      />
                    </div>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* Footer Support Card */}
        <div className="p-3 mx-3 mt-4 bg-surface-bg rounded-xl border border-gray-200">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] font-bold text-[#20242B]">Mentor Online</span>
          </div>
          <p className="text-[11px] text-[#737B88] mb-2 leading-relaxed">
            Stuck on a syntax bug or loop error? Ask your mentor directly.
          </p>
          <NavLink
            to="/support/doubts"
            className="inline-flex items-center justify-center w-full px-2.5 py-1.5 text-xs font-bold text-[#D92332] bg-white border border-red-200 rounded-lg hover:bg-red-50 transition-colors shadow-2xs"
          >
            Ask a Doubt
          </NavLink>
        </div>
      </aside>
    </>
  );
};
