import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/navigation/BrandLogo';
import { RoleSwitcherDemo } from '../components/navigation/RoleSwitcherDemo';
import { useAuth } from '../context/AuthContext';
import { 
  BookOpen, 
  FileEdit, 
  CheckSquare, 
  Users, 
  ShieldCheck, 
  ClipboardList, 
  LogOut,
  Calendar
} from 'lucide-react';
import { cn } from '../utils/cn';

interface AdminNavLink {
  to: string;
  label: string;
  icon: any;
  badge?: string;
}

export const AdminLayout: React.FC = () => {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  const isContentAdmin = role === 'content_admin';

  const contentAdminLinks: AdminNavLink[] = [
    { to: '/content-admin/courses', label: 'Course & Module Hierarchy', icon: BookOpen },
    { to: '/content-admin/lessons', label: 'Multilingual Lesson Authoring', icon: FileEdit, badge: 'EN/TE/TA' },
    { to: '/content-admin/questions', label: 'MCQ & Exercise Bank (20 Sets)', icon: CheckSquare },
  ];

  const lmsAdminLinks: AdminNavLink[] = [
    { to: '/admin/users', label: 'User Directory & Roles', icon: Users },
    { to: '/admin/batches', label: 'Batches & Enrollments', icon: Calendar },
    { to: '/admin/audit', label: 'Audit Trail & Compliance', icon: ClipboardList },
  ];

  const links: AdminNavLink[] = isContentAdmin ? contentAdminLinks : lmsAdminLinks;

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col">
      <header className="sticky top-0 z-40 bg-white border-b border-[#E5E7EB] px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <BrandLogo size="md" to={isContentAdmin ? '/content-admin/courses' : '/admin/users'} />
          <span className="hidden sm:inline-block bg-purple-50 text-purple-700 text-xs font-bold px-2.5 py-1 rounded-md border border-purple-200">
            {isContentAdmin ? 'Content Admin Portal' : 'LMS Administrator Portal'}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <RoleSwitcherDemo />
          <div className="flex items-center gap-2 pl-3 border-l border-gray-200">
            <img
              src={user?.avatarUrl || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80'}
              alt={user?.fullName}
              className="w-8 h-8 rounded-full object-cover"
            />
            <div className="hidden md:block text-left text-xs">
              <p className="font-bold text-[#20242B]">{user?.fullName}</p>
              <p className="text-[10px] text-[#737B88] capitalize">{user?.role?.replace('_', ' ')}</p>
            </div>
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="p-1.5 text-gray-500 hover:text-red-600 rounded-lg hover:bg-red-50 ml-2"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex">
        <aside className="w-64 bg-white border-r border-[#E5E7EB] p-4 flex flex-col justify-between shrink-0 hidden md:flex">
          <nav className="space-y-1">
            <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-[#737B88]">
              {isContentAdmin ? 'Curriculum Authoring' : 'System Administration'}
            </p>
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-colors',
                      isActive
                        ? 'bg-red-50 text-[#D92332] font-bold'
                        : 'text-[#20242B] hover:bg-gray-50 hover:text-[#D92332]'
                    )
                  }
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{link.label}</span>
                  </div>
                  {link.badge && (
                    <span className="text-[10px] bg-red-100 text-[#D92332] px-1.5 py-0.5 rounded font-bold">
                      {link.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>

          <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="w-4 h-4 text-[#D92332]" />
              <p className="text-xs font-bold text-[#20242B]">Role-based Access</p>
            </div>
            <p className="text-[11px] text-[#737B88] leading-relaxed">
              Administrative routes are guarded. Students are prevented from accessing curriculum and user management.
            </p>
          </div>
        </aside>

        <main className="flex-1 p-6 lg:p-8">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
