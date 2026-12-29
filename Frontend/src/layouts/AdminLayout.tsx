import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { BrandLogo } from '../components/navigation/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { runSafeLogout } from '../utils/logoutWindow';
import {
  LayoutDashboard,
  Users,
  Calendar,
  BookOpen,
  GraduationCap,
  LogOut,
  ShieldCheck,
  UserCheck,
  MessageSquareMore,
  Globe,
  ExternalLink,
  Video,
} from 'lucide-react';
import { cn } from '../utils/cn';

interface AdminNavItem {
  to: string;
  label: string;
  icon: any;
}

export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [logoutNotice, setLogoutNotice] = useState<string | null>(null);

  const navItems: AdminNavItem[] = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/courses', label: 'Courses & Syllabus', icon: BookOpen },
    { to: '/admin/students', label: 'Students', icon: Users },
    { to: '/admin/enrollments', label: 'Enrollments', icon: UserCheck },
    { to: '/admin/enquiries', label: 'Demo Requests', icon: MessageSquareMore },
    { to: '/admin/trainers', label: 'Trainers', icon: GraduationCap },
    { to: '/admin/batches', label: 'Batches', icon: Calendar },
    { to: '/admin/events', label: 'Webinars & Workshops', icon: Video },
    { to: '/admin/site-cms', label: 'Main Site & CMS', icon: Globe },
  ];

  const initials = user?.fullName
    ? user.fullName
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'AD';

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col font-sans">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#E5E7EB] px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3 sm:gap-4">
          <BrandLogo size="md" to="/admin/dashboard" />
          <span className="hidden sm:inline-flex items-center gap-1.5 bg-[#FFF1F1] text-[#E52320] text-[11px] font-bold px-2.5 py-1 rounded-md border border-[#FEE2E2]">
            <ShieldCheck className="w-3.5 h-3.5" />
            Hamotech LMS Admin Dashboard
          </span>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#374151] bg-gray-50 hover:bg-gray-100 border border-[#E5E7EB] rounded-lg transition"
          >
            <span>View Main Site</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#E52320]" />
          </a>

          <div className="flex items-center gap-3 pl-3 border-l border-[#E5E7EB]">
            <div className="w-9 h-9 rounded-xl bg-[#FFF1F1] border border-[#FEE2E2] text-[#E52320] font-black text-xs flex items-center justify-center">
              {initials}
            </div>
            <div className="hidden sm:block text-left text-xs">
              <p className="font-bold text-[#111827]">{user?.fullName || 'Super Admin'}</p>
              <p className="text-[10px] text-[#6B7280]">{user?.email}</p>
            </div>
            <button
              onClick={() =>
                void runSafeLogout(
                  logout,
                  () => navigate('/login'),
                  (msg) => setLogoutNotice(msg)
                )
              }
              className="p-2 text-[#6B7280] hover:text-[#E52320] rounded-xl hover:bg-[#FFF1F1] transition"
              title="Logout (4:00 PM - 10:00 PM IST)"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {logoutNotice && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-6 py-2.5 flex items-center justify-between text-xs font-semibold text-amber-900">
          <span>{logoutNotice}</span>
          <button
            onClick={() => setLogoutNotice(null)}
            className="ml-4 font-bold text-amber-700 hover:text-amber-950"
          >
            ✕
          </button>
        </div>
      )}

      <div className="flex-1 flex">
        {/* Left Sidebar */}
        <aside className="w-60 bg-white border-r border-[#E5E7EB] py-6 px-3 flex flex-col justify-between shrink-0 hidden md:flex">
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                location.pathname === item.to ||
                (item.to === '/admin/dashboard' &&
                  (location.pathname === '/admin' || location.pathname === '/admin/dashboard'));

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={cn(
                    'flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors relative',
                    isActive
                      ? 'bg-[#FFF1F1] text-[#E52320] font-bold'
                      : 'text-[#6B7280] hover:bg-[#F9FAFB] hover:text-[#111827]'
                  )}
                >
                  {isActive && (
                    <div className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-[#E52320] rounded-r-md" />
                  )}
                  <Icon className={cn('w-4 h-4', isActive ? 'text-[#E52320]' : 'text-[#6B7280]')} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="p-3.5 bg-[#F9FAFB] rounded-2xl border border-[#E5E7EB] space-y-1">
            <p className="text-[11px] font-bold text-[#111827]">Super Admin Access</p>
            <p className="text-[10px] text-[#6B7280] leading-relaxed">
              Full control over courses, users, enrollments, enquiries &amp; main site content
            </p>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
