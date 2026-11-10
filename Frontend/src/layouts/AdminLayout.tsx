import React from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { BrandLogo } from '../components/navigation/BrandLogo';
import { RoleSwitcherDemo } from '../components/navigation/RoleSwitcherDemo';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard,
  Users,
  Calendar,
  BookOpen,
  GraduationCap,
  CreditCard,
  Award,
  BarChart3,
  Settings,
  Search,
  Flame,
  LogOut,
  FileEdit,
  CheckSquare
} from 'lucide-react';
import { cn } from '../utils/cn';

interface AdminNavItem {
  to: string;
  label: string;
  icon: any;
  badge?: string;
}

export const AdminLayout: React.FC = () => {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isContentAdmin = role === 'content_admin';

  // Navigation matching Screen A1, A2, A3
  const navItems: AdminNavItem[] = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/students', label: 'Students', icon: Users },
    { to: '/admin/batches', label: 'Batches', icon: Calendar },
    { to: '/content-admin/courses', label: 'Courses', icon: BookOpen },
    { to: '/admin/trainers', label: 'Trainers', icon: GraduationCap },
    { to: '/admin/fees', label: 'Fees', icon: CreditCard },
    { to: '/admin/placements', label: 'Placements', icon: Award },
    { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ];

  const contentAdminExtraLinks: AdminNavItem[] = [
    { to: '/content-admin/lessons', label: 'Multilingual Lessons', icon: FileEdit, badge: 'EN/TE/TA' },
    { to: '/content-admin/questions', label: 'Question Bank', icon: CheckSquare },
  ];

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col font-sans">
      {/* Top Header matching Screens A1-A3 */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#E5E7EB] px-6 h-18 flex items-center justify-between">
        {/* Left: Brand Logo */}
        <div className="flex items-center gap-6">
          <BrandLogo size="md" to="/admin/dashboard" />
          <span className="hidden lg:inline-block bg-[#FFF1F1] text-[#E52320] text-[11px] font-bold px-2.5 py-1 rounded-md border border-[#FEE2E2]">
            Admin Control Panel
          </span>
        </div>

        {/* Center: Search courses, topics, problems matching A1/A2 */}
        <div className="hidden md:flex items-center flex-1 max-w-md mx-6">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search courses, topics, problems..."
              className="w-full pl-10 pr-4 py-2 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs focus:outline-none focus:border-[#E52320] focus:bg-white transition"
            />
          </div>
        </div>

        {/* Right: Streak & User Avatar matching A1/A2 */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-[#FFF1F1] border border-[#FEE2E2] rounded-xl text-xs font-bold text-[#E52320]">
            <Flame className="w-4 h-4 fill-[#E52320]" />
            <span>7-day streak</span>
          </div>

          <RoleSwitcherDemo />

          <div className="flex items-center gap-3 pl-3 border-l border-[#E5E7EB]">
            <div className="w-9 h-9 rounded-xl bg-[#FFF1F1] border border-[#FEE2E2] text-[#E52320] font-black text-xs flex items-center justify-center">
              {user?.fullName ? user.fullName.split(' ').map(n => n[0]).slice(0, 2).join('') : 'AD'}
            </div>
            <div className="hidden lg:block text-left text-xs">
              <p className="font-bold text-[#111827]">{user?.fullName || 'Hamotech Admin'}</p>
              <p className="text-[10px] text-[#6B7280] capitalize">LMS Administrator</p>
            </div>
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="p-2 text-[#6B7280] hover:text-[#E52320] rounded-xl hover:bg-[#FFF1F1] transition"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Left Sidebar matching Screens A1-A3 */}
        <aside className="w-60 bg-white border-r border-[#E5E7EB] py-6 px-3 flex flex-col justify-between shrink-0 hidden md:flex">
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.to || 
                (item.to === '/admin/dashboard' && (location.pathname === '/admin' || location.pathname === '/admin/dashboard'));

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
                  {/* Active Red Left Indicator Bar */}
                  {isActive && (
                    <div className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-[#E52320] rounded-r-md" />
                  )}
                  <Icon className={cn('w-4 h-4', isActive ? 'text-[#E52320]' : 'text-[#6B7280]')} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}

            {isContentAdmin && (
              <div className="pt-4 mt-4 border-t border-[#F3F4F6] space-y-1">
                <p className="px-4 text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF]">
                  Curriculum Studio
                </p>
                {contentAdminExtraLinks.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.to;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={cn(
                        'flex items-center justify-between px-4 py-2 rounded-xl text-xs font-semibold transition-colors',
                        isActive
                          ? 'bg-[#FFF1F1] text-[#E52320] font-bold'
                          : 'text-[#6B7280] hover:bg-[#F9FAFB] hover:text-[#111827]'
                      )}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span className="text-[10px] bg-[#FFF1F1] text-[#E52320] px-1.5 py-0.5 rounded font-bold border border-[#FEE2E2]">
                          {item.badge}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            )}
          </nav>

          {/* Quick System Status Card */}
          <div className="p-3.5 bg-[#F9FAFB] rounded-2xl border border-[#E5E7EB] space-y-1">
            <p className="text-[11px] font-bold text-[#111827]">Institute Status</p>
            <p className="text-[10px] text-[#6B7280] leading-relaxed">
              Live server connected • Automatic backups active
            </p>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
