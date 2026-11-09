import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Building2,
  TrendingUp,
  Award,
  Clock,
  Star,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Play,
  Briefcase
} from 'lucide-react';
import { publicService, HomePageData } from '../../services/publicService';

// Default images mapping in case of missing paths
const COURSE_IMAGE_FALLBACKS: Record<string, string> = {
  'python-programming': '/assets/courses/python.jpg',
  'full-stack-development': '/assets/courses/fullstack.jpg',
  'java-programming': '/assets/courses/java.jpg',
  'software-testing': '/assets/courses/testing.jpg',
};

export const HomePage: React.FC = () => {
  const [data, setData] = useState<HomePageData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    publicService.getHomePage()
      .then((res) => setData(res))
      .catch((err) => console.error("Failed to load home page data", err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-12">
      {/* Hero Section matching Screen W1 with attractive boy & girl edtech hero */}
      <section className="bg-gradient-to-br from-white via-white to-red-50/30 rounded-3xl p-8 sm:p-10 md:p-12 lg:p-14 border border-[#E5E7EB] shadow-sm relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-red-100/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-rose-100/30 rounded-full blur-3xl pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
          {/* Left Column: Headline and Call-to-actions */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF1F1] border border-[#FEE2E2] text-[#E52320] text-xs font-bold tracking-wide uppercase">
              <span className="w-2 h-2 rounded-full bg-[#E52320] animate-pulse" />
              {data?.hero.badge || "Software training and coaching"}
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#111827] tracking-tight leading-[1.08]">
              Learn. Build.<br />
              <span className="text-[#E52320] bg-gradient-to-r from-[#E52320] to-[#FF4B47] bg-clip-text text-transparent">
                Get hired.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#4B5563] leading-relaxed max-w-xl">
              {data?.hero.subtitle || "Live classes, real projects, mentor support and placement training."}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#courses"
                className="px-7 py-3.5 bg-[#E52320] hover:bg-[#C51D1A] text-white text-sm font-bold rounded-xl shadow-md shadow-red-500/20 hover:shadow-lg hover:shadow-red-500/30 transition-all flex items-center gap-2 group"
              >
                <span>Explore courses</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </a>
              <Link
                to="/contact"
                className="px-6 py-3.5 bg-white border border-[#D1D5DB] text-[#374151] hover:border-[#9CA3AF] hover:bg-gray-50 text-sm font-semibold rounded-xl transition shadow-sm flex items-center gap-2"
              >
                <Play className="w-4 h-4 text-[#E52320] fill-[#E52320]/20" />
                <span>Book free demo</span>
              </Link>
            </div>

            {/* Micro Social Proof Row */}
            <div className="pt-4 flex flex-wrap items-center gap-6 text-xs text-[#6B7280] border-t border-gray-100">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=80"
                    alt="Student"
                    className="w-7 h-7 rounded-full border-2 border-white object-cover"
                  />
                  <img
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&q=80"
                    alt="Student"
                    className="w-7 h-7 rounded-full border-2 border-white object-cover"
                  />
                  <img
                    src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80"
                    alt="Student"
                    className="w-7 h-7 rounded-full border-2 border-white object-cover"
                  />
                  <div className="w-7 h-7 rounded-full bg-[#E52320] text-white font-bold text-[10px] flex items-center justify-center border-2 border-white">
                    500+
                  </div>
                </div>
                <span className="font-semibold text-gray-700">Placed in Top Tech</span>
              </div>

              <div className="flex items-center gap-1.5">
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                  ))}
                </div>
                <span className="font-semibold text-gray-700">4.9/5 Rating</span>
              </div>

              <div className="flex items-center gap-1 text-emerald-600 font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>100% Placement Support</span>
              </div>
            </div>
          </div>

          {/* Right Column: Attractive Boy & Girl EdTech Hero Photo with Floating Badges */}
          <div className="lg:col-span-5 relative flex justify-center">
            <div className="relative w-full max-w-md">
              {/* Outer Glow frame */}
              <div className="relative rounded-3xl p-2 bg-gradient-to-tr from-[#FEE2E2] via-white to-[#FEE2E2] shadow-2xl shadow-red-500/10">
                <div className="relative rounded-2xl overflow-hidden aspect-[4/3] sm:aspect-[5/4] bg-gray-100">
                  <img
                    src="/assets/hero-students.jpg"
                    alt="Hamotech Students Learning"
                    className="w-full h-full object-cover object-center transform hover:scale-105 transition-transform duration-700"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = '/assets/hero-students-collab.jpg';
                    }}
                  />
                  {/* Subtle gradient vignette at bottom */}
                  <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/60 via-black/20 to-transparent flex items-end p-4">
                    <p className="text-white text-xs font-semibold drop-shadow-sm flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      Live classes & industry capstone mentorship
                    </p>
                  </div>
                </div>
              </div>

              {/* Floating Badge 1: 100% Placement Assistance (Top Right) */}
              <div className="absolute -top-3 -right-3 sm:-right-5 bg-white/95 backdrop-blur-md border border-[#FEE2E2] shadow-lg rounded-2xl p-3 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FFF1F1] text-[#E52320] flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-gray-900 leading-tight">100% Placement</p>
                  <p className="text-[10px] text-gray-500 font-medium">Assistance Guaranteed</p>
                </div>
              </div>

              {/* Floating Badge 2: CTC & Hiring Partners (Bottom Left) */}
              <div className="absolute -bottom-4 -left-3 sm:-left-5 bg-white/95 backdrop-blur-md border border-gray-100 shadow-xl rounded-2xl p-3 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-gray-900 leading-tight">Highest ₹12 LPA</p>
                  <p className="text-[10px] text-emerald-600 font-semibold">50+ Hiring Partners</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Statistics Row with rich icons matching W1 */}
      <section className="bg-white rounded-2xl p-6 md:p-8 border border-[#E5E7EB] shadow-sm">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 divide-y md:divide-y-0 md:divide-x divide-gray-100">
          {data?.trust_stats_items.map((stat, idx) => {
            const icons = [
              <GraduationCap key="students" className="w-5 h-5" />,
              <Building2 key="partners" className="w-5 h-5" />,
              <TrendingUp key="rate" className="w-5 h-5" />,
              <Award key="experience" className="w-5 h-5" />,
            ];
            const icon = icons[idx % icons.length];

            return (
              <div key={stat.key} className={`flex items-center gap-4 ${idx > 0 ? 'pt-4 md:pt-0 md:pl-6' : ''}`}>
                <div className="w-12 h-12 rounded-xl bg-[#FFF1F1] text-[#E52320] flex items-center justify-center border border-[#FEE2E2] shrink-0 shadow-sm">
                  {icon}
                </div>
                <div>
                  <span className="text-xs text-[#6B7280] font-medium block leading-none mb-1.5">
                    {stat.label}
                  </span>
                  <span className="text-2xl md:text-3xl font-black text-[#111827]">
                    {stat.value}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Popular Courses Grid with attractive course images & tech badges matching W1 */}
      <section id="courses" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#E52320] block mb-1">
              Industry Ready Curriculum
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827]">
              Popular courses
            </h2>
          </div>
          <a
            href="#courses"
            className="text-sm font-bold text-[#E52320] hover:text-[#C51D1A] flex items-center gap-1 group"
          >
            <span>View all courses</span>
            <span className="transition-transform group-hover:translate-x-1">→</span>
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {data?.popular_courses.map((course) => {
            const courseImg = course.image || COURSE_IMAGE_FALLBACKS[course.slug] || '/assets/courses/python.jpg';
            const badgeText = course.badge || "Trending";
            const ratingText = course.rating || "4.9";
            const studentsCount = course.students_count || "500+";

            return (
              <div
                key={course.id}
                className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm hover:shadow-xl hover:border-red-200 transition-all duration-300 flex flex-col justify-between overflow-hidden group"
              >
                <div>
                  {/* Attractive Course Image Banner */}
                  <div className="relative h-44 w-full overflow-hidden bg-gray-100">
                    <img
                      src={courseImg}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = '/assets/courses/python.jpg';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />

                    {/* Floating Course Badge */}
                    <div className="absolute top-3 left-3 bg-[#E52320] text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full shadow-md">
                      {badgeText}
                    </div>

                    {/* Floating Duration */}
                    <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm text-gray-800 text-[11px] font-bold px-2 py-0.5 rounded-full shadow-sm flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#E52320]" />
                      <span>{course.duration}</span>
                    </div>

                    {/* Level Pill */}
                    <div className="absolute bottom-2.5 left-3 text-white text-[11px] font-medium drop-shadow-sm flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span>{course.level || "Beginner to Advanced"}</span>
                    </div>
                  </div>

                  {/* Course Details Content */}
                  <div className="p-5 space-y-3">
                    {/* Rating & Enrollment */}
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1 text-amber-500 font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span>{ratingText}</span>
                        <span className="text-gray-400 font-normal">({studentsCount})</span>
                      </div>
                      <span className="text-[11px] font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                        Live + Projects
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="font-extrabold text-lg text-[#111827] group-hover:text-[#E52320] transition-colors line-clamp-1">
                      {course.title}
                    </h3>

                    {/* Tagline / Brief Summary */}
                    {course.tagline && (
                      <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                        {course.tagline}
                      </p>
                    )}

                    {/* Key Skills Pills */}
                    {course.skills && course.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {course.skills.slice(0, 3).map((skill, sIdx) => (
                          <span
                            key={sIdx}
                            className="bg-gray-100 group-hover:bg-red-50 group-hover:text-[#E52320] text-gray-600 text-[10px] font-medium px-2 py-0.5 rounded-md transition-colors"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Visual accent progress strip */}
                    <div className="w-full h-1.5 bg-[#F3F4F6] rounded-full overflow-hidden mt-3">
                      <div className="w-2/3 h-full bg-gradient-to-r from-[#E52320] to-[#FF4B47] rounded-full" />
                    </div>
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="p-5 pt-0">
                  <div className="pt-3 border-t border-[#F3F4F6] flex items-center justify-between">
                    <span className="text-[11px] font-medium text-gray-500 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      Placement Ready
                    </span>
                    <Link
                      to={`/courses/${course.slug}`}
                      className="text-xs font-bold text-[#E52320] group-hover:text-[#C51D1A] flex items-center gap-1 hover:underline"
                    >
                      <span>View details</span>
                      <span className="transition-transform group-hover:translate-x-0.5">→</span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Value Proposition Highlights Banner */}
      <section className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 rounded-2xl p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-full bg-gradient-to-l from-red-600/20 to-transparent pointer-events-none" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center shrink-0 border border-red-500/30">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-white mb-1">Live Mentorship</h4>
              <p className="text-xs text-gray-400 leading-relaxed">Daily live coding sessions with industry tech leads and 1-on-1 doubt clearing.</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center shrink-0 border border-red-500/30">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-white mb-1">Production Capstones</h4>
              <p className="text-xs text-gray-400 leading-relaxed">Build and deploy 4+ enterprise-grade projects directly to your GitHub portfolio.</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center shrink-0 border border-red-500/30">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-white mb-1">Placement Drives</h4>
              <p className="text-xs text-gray-400 leading-relaxed">Resume reviews, mock interviews, and direct referrals across 50+ hiring partner companies.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
