import React, { useState } from 'react';
import { BrandLogo } from './BrandLogo';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useAuth } from '../../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Bell, 
  BookOpen, 
  LogOut, 
  User as UserIcon, 
  HelpCircle, 
  Sparkles,
  Menu,
  X,
  Shield
} from 'lucide-react';
import { MOCK_NOTIFICATIONS } from '../../data/mockData';

interface StudentNavbarProps {
  onToggleSidebar?: () => void;
  isSidebarOpen?: boolean;
}

export const StudentNavbar: React.FC<StudentNavbarProps> = ({ onToggleSidebar, isSidebarOpen }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showNotifs, setShowNotifs] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const unreadCount = MOCK_NOTIFICATIONS.filter((n) => !n.read).length;

  const isAdmin = user?.role === 'lms_admin' || user?.role === 'content_admin';
  const isTrainer = user?.role === 'trainer';

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-[#E5E7EB] shadow-2xs">
      <div className="px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Left: Mobile hamburger & Brand */}
        <div className="flex items-center gap-3">
          {onToggleSidebar && (
            <button
              onClick={onToggleSidebar}
              className="lg:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          )}
          <BrandLogo size="md" />

          {/* Active Course Pill (visible on desktop) */}
          <div className="hidden xl:flex items-center gap-2 pl-4 border-l border-gray-200">
            <span className="text-xs text-[#737B88] font-medium">Active Course:</span>
            <Link
              to="/dashboard"
              className="text-xs font-bold text-[#20242B] hover:text-[#D92332] flex items-center gap-1.5 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#D92332]" />
              Full Stack Python & Enterprise AI
            </Link>
            <span className="text-[10px] bg-red-50 text-[#D92332] font-semibold px-2 py-0.5 rounded-full border border-red-100">
              Batch 2026-A1
            </span>
          </div>
        </div>

        {/* Right Action Cluster */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Multi-Language Switcher */}
          <LanguageSwitcher />

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowNotifs(!showNotifs)}
              className="relative p-2 rounded-lg text-gray-600 hover:text-[#20242B] hover:bg-gray-100 transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#D92332] ring-2 ring-white" />
              )}
            </button>

            {showNotifs && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-elevated border border-[#E5E7EB] py-2 z-50 animate-in fade-in slide-in-from-top-1">
                <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100">
                  <span className="text-xs font-bold text-[#20242B]">Notifications</span>
                  <span className="text-[10px] text-[#D92332] font-semibold bg-red-50 px-2 py-0.5 rounded-full">
                    {unreadCount} unread
                  </span>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-gray-50">
                  {MOCK_NOTIFICATIONS.map((n) => (
                    <Link
                      key={n.id}
                      to={n.link || '#'}
                      onClick={() => setShowNotifs(false)}
                      className="block px-4 py-2.5 hover:bg-gray-50 transition-colors"
                    >
                      <p className="text-xs font-semibold text-[#20242B]">{n.title}</p>
                      <p className="text-[11px] text-[#737B88] line-clamp-2 mt-0.5">{n.message}</p>
                      <span className="text-[10px] text-gray-400 mt-1 block">{n.timestamp}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Menu */}
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-2 p-1 pl-2 pr-2.5 rounded-full border border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all"
            >
              <img
                src={user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80'}
                alt={user?.fullName || 'User'}
                className="w-7 h-7 rounded-full object-cover ring-1 ring-gray-200"
              />
              <span className="text-xs font-semibold text-[#20242B] hidden md:inline flex items-center gap-1.5">
                <span>{user?.fullName?.split(' ')[0] || (isAdmin ? 'Admin' : isTrainer ? 'Faculty' : 'Student')}</span>
                {isAdmin && <span className="bg-red-600 text-white text-[9px] font-black px-1.5 py-0.2 rounded uppercase">Admin</span>}
                {isTrainer && <span className="bg-blue-600 text-white text-[9px] font-black px-1.5 py-0.2 rounded uppercase">Faculty</span>}
              </span>
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-elevated border border-[#E5E7EB] py-2 z-50">
                <div className="px-4 py-2 border-b border-gray-100">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#20242B] truncate">{user?.fullName}</p>
                    <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-gray-100 text-gray-700 shrink-0">
                      {isAdmin ? 'ADMIN' : isTrainer ? 'FACULTY' : 'STUDENT'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#737B88] truncate">{user?.email}</p>
                  <span className="inline-block mt-1 text-[10px] bg-red-50 text-[#D92332] font-semibold px-2 py-0.5 rounded-sm font-mono">
                    ID: {user?.studentId || (isAdmin ? 'HAMO-ADM-2026-001' : isTrainer ? 'HAMO-TRN-2026-002' : 'HAMO-STD-2026-015')}
                  </span>
                </div>
                <div className="py-1">
                  {isAdmin && (
                    <Link
                      to="/admin/dashboard"
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-[#E52320] bg-red-50/70 hover:bg-red-100 border-b border-red-100"
                    >
                      <Shield className="w-4 h-4 text-[#E52320]" />
                      Admin Management Console
                    </Link>
                  )}
                  {isTrainer && (
                    <Link
                      to="/trainer/dashboard"
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-blue-700 bg-blue-50/70 hover:bg-blue-100 border-b border-blue-100"
                    >
                      <BookOpen className="w-4 h-4 text-blue-700" />
                      Faculty Trainer Portal
                    </Link>
                  )}
                  <Link
                    to="/dashboard"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-[#E52320] bg-red-50/50 hover:bg-red-50"
                  >
                    <BookOpen className="w-4 h-4 text-[#E52320]" />
                    My Learning Dashboard
                  </Link>
                  <Link
                    to="/profile"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2 px-4 py-2 text-xs text-[#20242B] hover:bg-gray-50"
                  >
                    <UserIcon className="w-4 h-4 text-gray-500" />
                    Student Profile & Settings
                  </Link>
                  <Link
                    to="/progress"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2 px-4 py-2 text-xs text-[#20242B] hover:bg-gray-50"
                  >
                    <Sparkles className="w-4 h-4 text-gray-500" />
                    Learning Progress & Badges
                  </Link>
                  <Link
                    to="/support/doubts"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2 px-4 py-2 text-xs text-[#20242B] hover:bg-gray-50"
                  >
                    <HelpCircle className="w-4 h-4 text-gray-500" />
                    Doubts & Mentor Support
                  </Link>
                </div>
                <div className="border-t border-gray-100 pt-1">
                  <button
                    onClick={() => {
                      logout();
                      navigate('/login');
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-xs text-red-600 hover:bg-red-50 text-left font-medium"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
