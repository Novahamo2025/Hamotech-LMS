import React, { useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { BrandLogo } from '../components/navigation/BrandLogo';

export const PublicLayout: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const el = document.querySelector(location.hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location.pathname, location.hash]);

  const navLinks = [
    { label: 'Courses', path: '/#courses' },
    { label: 'Placements', path: '/placements' },
    { label: 'Success stories', path: '/success-stories' },
    { label: 'About', path: '/#about' },
    { label: 'Contact', path: '/contact' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#20242B]">
      {/* Top Navigation Bar matching W1-W4 */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#E5E7EB]">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          {/* Logo */}
          <BrandLogo to="/" size="md" />

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#4B5563]">
            {navLinks.map((link) => {
              const isActive =
                link.path.startsWith('/#')
                  ? location.pathname === '/' && location.hash === link.path.substring(1)
                  : location.pathname === link.path;
              return (
                <Link
                  key={link.label}
                  to={link.path}
                  className={`transition-colors hover:text-[#E52320] ${
                    isActive ? 'text-[#E52320] font-semibold' : ''
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-5 py-2 text-sm font-semibold text-[#374151] border border-[#D1D5DB] rounded-lg hover:border-[#9CA3AF] hover:text-[#111827] transition"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="px-5 py-2 text-sm font-semibold text-white bg-[#E52320] rounded-lg hover:bg-[#C51D1A] transition shadow-sm"
            >
              Enroll now
            </Link>
          </div>
        </div>
      </header>

      {/* Main Page Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Global Footer */}
      <footer className="bg-white border-t border-[#E5E7EB] py-8 text-xs text-[#6B7280]">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-[#374151]">
              HAMOTECH LMS — Software Training and Coaching Institute
            </p>
            <p className="mt-1">
              Public website • Student portal • Trainer panel • Admin panel
            </p>
          </div>
          <div className="text-right">
            <p>© {new Date().getFullYear()} Hamotech IT Solutions. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
