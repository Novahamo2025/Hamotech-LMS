import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { publicService, HomePageData } from '../../services/publicService';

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
      {/* Hero Section matching Screen W1 */}
      <section className="bg-white rounded-3xl p-10 md:p-14 border border-[#E5E7EB] shadow-sm relative overflow-hidden">
        <div className="max-w-2xl relative z-10">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#E52320] block mb-4">
            {data?.hero.badge || "Software training and coaching"}
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold text-[#111827] tracking-tight leading-[1.1] mb-6">
            Learn. Build.<br />
            <span className="text-[#E52320]">Get hired.</span>
          </h1>
          <p className="text-base md:text-lg text-[#4B5563] leading-relaxed mb-8 max-w-xl">
            {data?.hero.subtitle || "Live classes, real projects, mentor support and placement training."}
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href="#courses"
              className="px-6 py-3.5 bg-[#E52320] hover:bg-[#C51D1A] text-white text-sm font-semibold rounded-xl shadow-sm transition"
            >
              Explore courses
            </a>
            <Link
              to="/contact"
              className="px-6 py-3.5 bg-white border border-[#D1D5DB] text-[#374151] hover:border-[#9CA3AF] text-sm font-semibold rounded-xl transition"
            >
              Book free demo
            </Link>
          </div>
        </div>

        {/* Decorative Brand Emblem on Right side */}
        <div className="hidden lg:flex absolute right-12 top-1/2 -translate-y-1/2 w-64 h-64 items-center justify-center opacity-90">
          <div className="w-56 h-56 rounded-full bg-[#FFF1F1] flex items-center justify-center border border-[#FEE2E2] shadow-sm">
            <img
              src="/assets/hamotech-logo.webp"
              alt="Hamotech Emblem"
              className="w-36 h-36 object-contain"
            />
          </div>
        </div>
      </section>

      {/* Trust Statistics Row matching W1 */}
      <section className="bg-white rounded-2xl p-6 md:p-8 border border-[#E5E7EB] shadow-sm">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {data?.trust_stats_items.map((stat) => (
            <div key={stat.key} className="flex items-center gap-4 p-2">
              <div className="w-10 h-10 rounded-xl bg-[#FFF1F1] text-[#E52320] font-bold text-base flex items-center justify-center border border-[#FEE2E2] shrink-0">
                {stat.letter}
              </div>
              <div>
                <span className="text-xs text-[#6B7280] font-medium block leading-none mb-1">
                  {stat.label}
                </span>
                <span className="text-xl md:text-2xl font-extrabold text-[#111827]">
                  {stat.value}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Courses Grid matching W1 */}
      <section id="courses" className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-extrabold text-[#111827]">
            Popular courses
          </h2>
          <a href="#courses" className="text-sm font-semibold text-[#E52320] hover:underline">
            View all courses ↓
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {data?.popular_courses.map((course) => (
            <div
              key={course.id}
              className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#FFF1F1] text-[#E52320] font-bold text-base flex items-center justify-center border border-[#FEE2E2] mb-4">
                  {course.icon_letter}
                </div>
                <h3 className="font-bold text-base text-[#111827] mb-1">
                  {course.title}
                </h3>
                <p className="text-xs text-[#6B7280]">
                  {course.duration}
                </p>
                {/* Visual red accent progress strip */}
                <div className="w-full h-1.5 bg-[#F3F4F6] rounded-full overflow-hidden mt-4">
                  <div className="w-2/3 h-full bg-[#E52320] rounded-full"></div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[#F3F4F6]">
                <Link
                  to={`/courses/${course.slug}`}
                  className="text-xs font-semibold text-[#E52320] hover:underline block"
                >
                  View details →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
