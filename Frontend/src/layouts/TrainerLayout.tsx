import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/navigation/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { runSafeLogout } from '../utils/logoutWindow';
import { 
  Users, 
  HelpCircle, 
  FolderGit2, 
  CheckCircle2, 
  LogOut,
  LayoutDashboard,
  BookOpen
} from 'lucide-react';
import { cn } from '../utils/cn';

export const TrainerLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [logoutNotice, setLogoutNotice] = useState<string | null>(null);

  const trainerLinks = [
    { to: '/trainer/dashboard', label: 'Mentor Overview', icon: LayoutDashboard },
    { to: '/trainer/studio', label: 'Course Content Studio', icon: BookOpen, badge: 'Author' },
    { to: '/trainer/students', label: 'Assigned Students', icon: Users },
    { to: '/trainer/doubts', label: 'Doubts Queue (2 Open)', icon: HelpCircle, badge: 'Active' },
    { to: '/trainer/projects', label: 'Project Code Reviews', icon: FolderGit2, badge: '1 Pending' },
  ];

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col">
      <header className="sticky top-0 z-40 bg-white border-b border-[#E5E7EB] px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <BrandLogo size="md" to="/trainer/dashboard" />
          <span className="hidden sm:inline-block bg-blue-50 text-blue-700 text-xs font-bold px-2.5 py-1 rounded-md border border-blue-200">
            Trainer / Mentor Portal
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 pl-3 border-l border-gray-200">
            <img
              src={user?.avatarUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80'}
              alt={user?.fullName}
              className="w-8 h-8 rounded-full object-cover"
            />
            <div className="hidden md:block text-left text-xs">
              <p className="font-bold text-[#20242B]">{user?.fullName}</p>
              <p className="text-[10px] text-[#737B88]">Lead Python Architect</p>
            </div>
            <button
              onClick={() =>
                void runSafeLogout(
                  logout,
                  () => navigate('/login'),
                  (msg) => setLogoutNotice(msg)
                )
              }
              className="p-1.5 text-gray-500 hover:text-red-600 rounded-lg hover:bg-red-50 ml-2"
              title="Logout (4:00 PM - 10:00 PM IST)"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {logoutNotice && (
        <div className="bg-amber-50 border-b border-amber-200 px-6 py-2.5 flex items-center justify-between text-xs font-semibold text-amber-900">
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
        <aside className="w-64 bg-white border-r border-[#E5E7EB] p-4 flex flex-col justify-between shrink-0 hidden md:flex">
          <nav className="space-y-1">
            <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-[#737B88]">
              Mentor Workspace
            </p>
            {trainerLinks.map((link) => {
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

          <div className="p-3 bg-red-50/50 rounded-xl border border-red-100">
            <p className="text-xs font-bold text-[#20242B] mb-1">Qualifying Score Rule</p>
            <p className="text-[11px] text-[#737B88] leading-relaxed">
              Assessment threshold: <strong className="text-[#D92332]">70/100</strong>. Submissions below 70 require remediation guidance.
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
