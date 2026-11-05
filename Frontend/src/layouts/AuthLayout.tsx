import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { BrandLogo } from '../components/navigation/BrandLogo';
import { RoleSwitcherDemo } from '../components/navigation/RoleSwitcherDemo';
import { CheckCircle2, Code2, Users, Award, Sparkles } from 'lucide-react';

export const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col justify-between">
      {/* Top Header */}
      <header className="px-6 py-4 bg-white border-b border-[#E5E7EB] flex items-center justify-between">
        <BrandLogo size="md" />
        <div className="flex items-center gap-3">
          <RoleSwitcherDemo />
          <Link
            to="/courses/crs_py_101/syllabus"
            className="text-xs font-semibold text-[#D92332] hover:underline hidden sm:inline"
          >
            Direct to LMS Syllabus &rarr;
          </Link>
        </div>
      </header>

      {/* Main Centered / Split Body */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Hero Pitch (visible on lg screens) */}
          <div className="hidden lg:flex lg:col-span-5 flex-col space-y-6 pr-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-100 text-[#D92332] text-xs font-bold w-fit">
              <Sparkles className="w-3.5 h-3.5" />
              Software Training & Career Coaching
            </div>

            <h1 className="text-3xl font-extrabold text-[#20242B] tracking-tight leading-tight">
              Master Full Stack Engineering with Industry Mentors
            </h1>

            <p className="text-sm text-[#737B88] leading-relaxed">
              Step into an intensive, hands-on learning environment with real-time browser sandboxes, 
              topic video recordings in English, Telugu & Tamil, and direct mentor code reviews.
            </p>

            <div className="space-y-3.5 pt-2">
              {[
                { icon: Code2, title: 'Three-Panel Interactive Workspace', desc: 'Syllabus, rich theory, and instant Monaco code execution side-by-side.' },
                { icon: Award, title: 'Strict 70/100 Module Progression', desc: 'Verifiable competency before unlocking advanced enterprise topics.' },
                { icon: Users, title: 'Multi-Language Audio & Video', desc: 'Clarify tricky algorithmic concepts in English, Andhra Telugu or Chennai Tamil.' },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-white border border-[#E5E7EB] text-[#D92332] shadow-2xs mt-0.5">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#20242B]">{item.title}</h4>
                      <p className="text-[11px] text-[#737B88] mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Placement highlights */}
            <div className="p-4 bg-white rounded-xl border border-[#E5E7EB] shadow-subtle flex items-center justify-between">
              <div>
                <p className="text-lg font-black text-[#D92332]">94.6%</p>
                <p className="text-[11px] font-semibold text-[#737B88]">Placement Rate</p>
              </div>
              <div className="h-8 w-px bg-gray-200" />
              <div>
                <p className="text-lg font-black text-[#20242B]">500+</p>
                <p className="text-[11px] font-semibold text-[#737B88]">Hiring Partners</p>
              </div>
              <div className="h-8 w-px bg-gray-200" />
              <div>
                <p className="text-lg font-black text-emerald-600">4.9/5</p>
                <p className="text-[11px] font-semibold text-[#737B88]">Student Rating</p>
              </div>
            </div>
          </div>

          {/* Right: Auth Card */}
          <div className="lg:col-span-7 flex justify-center">
            <div className="w-full max-w-md bg-white rounded-2xl border border-[#E5E7EB] shadow-elevated p-6 sm:p-8">
              <Outlet />
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 px-6 border-t border-[#E5E7EB] bg-white text-center text-xs text-[#737B88]">
        &copy; {new Date().getFullYear()} HAMOTECH IT SOLUTIONS. All rights reserved. HAMOTECH LMS &bull; Empowering the Next Wave of Software Engineers.
      </footer>
    </div>
  );
};
