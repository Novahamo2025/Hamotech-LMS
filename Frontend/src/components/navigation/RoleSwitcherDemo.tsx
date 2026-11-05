import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { UserRole } from '../../types';
import { Shield, ChevronDown, Check, UserCheck, GraduationCap, FileEdit, Settings } from 'lucide-react';
import { cn } from '../../utils/cn';

export const RoleSwitcherDemo: React.FC = () => {
  const { role, switchRoleDemo } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const roles: { role: UserRole; label: string; desc: string; icon: any; targetPath: string }[] = [
    {
      role: 'student',
      label: 'Student Portal',
      desc: 'Syllabus, 3-panel workspace, coding games, MCQs',
      icon: GraduationCap,
      targetPath: '/courses/crs_py_101/syllabus',
    },
    {
      role: 'trainer',
      label: 'Trainer / Mentor',
      desc: 'Assigned students, doubts review, project grading',
      icon: UserCheck,
      targetPath: '/trainer/dashboard',
    },
    {
      role: 'content_admin',
      label: 'Content Admin',
      desc: 'Course builder, multilingual lessons, MCQ authoring',
      icon: FileEdit,
      targetPath: '/content-admin/courses',
    },
    {
      role: 'lms_admin',
      label: 'LMS Admin',
      desc: 'Users, batches, enrollments, audit logs',
      icon: Settings,
      targetPath: '/admin/users',
    },
  ];

  const currentRoleMeta = roles.find((r) => r.role === role) || roles[0];
  const CurrentIcon = currentRoleMeta.icon;

  const handleSelectRole = (r: typeof roles[0]) => {
    switchRoleDemo(r.role);
    setIsOpen(false);
    navigate(r.targetPath);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200/80 text-xs font-semibold text-[#20242B] border border-gray-200 transition-all"
        title="Quick Role Preview Switcher"
      >
        <Shield className="w-3.5 h-3.5 text-[#D92332]" />
        <CurrentIcon className="w-3.5 h-3.5 text-gray-600 ml-0.5" />
        <span className="hidden sm:inline">{currentRoleMeta.label}</span>
        <ChevronDown className="w-3 h-3 text-gray-500" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-elevated border border-[#E5E7EB] py-2 z-50 animate-in fade-in slide-in-from-top-1">
          <div className="px-3.5 py-1.5 border-b border-gray-100 mb-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#737B88]">
              Switch Portal View (Preview Demo)
            </p>
          </div>
          {roles.map((r) => {
            const isSelected = r.role === role;
            const Icon = r.icon;
            return (
              <button
                key={r.role}
                onClick={() => handleSelectRole(r)}
                className={cn(
                  'w-full flex items-start gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-gray-50',
                  isSelected && 'bg-red-50/70 border-l-3 border-[#D92332]'
                )}
              >
                <div
                  className={cn(
                    'p-1.5 rounded-md mt-0.5',
                    isSelected ? 'bg-red-100 text-[#D92332]' : 'bg-gray-100 text-gray-600'
                  )}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className={cn('text-xs font-bold', isSelected ? 'text-[#D92332]' : 'text-[#20242B]')}>
                      {r.label}
                    </span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#D92332]" />}
                  </div>
                  <p className="text-[11px] text-[#737B88] line-clamp-1 mt-0.5">{r.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
