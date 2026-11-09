import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { publicService, CourseDetailData } from '../../services/publicService';

export const CourseDetailPage: React.FC = () => {
  const { courseSlug } = useParams<{ courseSlug: string }>();
  const [course, setCourse] = useState<CourseDetailData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const slug = courseSlug || 'full-stack-development';
    publicService.getCourseDetail(slug)
      .then((res) => setCourse(res))
      .catch((err) => console.error("Failed to load course detail", err))
      .finally(() => setLoading(false));
  }, [courseSlug]);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-10">
      {/* Top Breadcrumb */}
      <nav className="text-xs text-[#6B7280] flex items-center gap-2">
        <Link to="/" className="hover:text-[#E52320]">Home</Link>
        <span>/</span>
        <Link to="/#courses" className="hover:text-[#E52320]">Courses</Link>
        <span>/</span>
        <span className="text-[#111827] font-semibold">{course?.title || "Course Details"}</span>
      </nav>

      {/* Main Grid: Left Column (Overview & Syllabus) + Right Column (Fee, Tools, Trainer) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column (Span 2) */}
        <div className="lg:col-span-2 space-y-8">
          {/* Header Card */}
          <div className="bg-white rounded-3xl p-8 md:p-10 border border-[#E5E7EB] shadow-sm">
            <span className="inline-block px-3 py-1 bg-[#FFF1F1] text-[#E52320] text-xs font-bold rounded-full mb-4">
              {course?.duration_text || "6 months"} · Live + recorded
            </span>
            <h1 className="text-3xl md:text-5xl font-extrabold text-[#111827] tracking-tight mb-4">
              {course?.title || "Full Stack Development"}
            </h1>
            <p className="text-base text-[#4B5563] leading-relaxed">
              {course?.description || "HTML, CSS, JavaScript, Python, Django and databases with real projects."}
            </p>
          </div>

          {/* Syllabus Card matching W2 */}
          <div className="bg-white rounded-3xl p-8 border border-[#E5E7EB] shadow-sm space-y-6">
            <h2 className="text-xl font-bold text-[#111827]">Syllabus</h2>

            <div className="divide-y divide-[#F3F4F6]">
              {course?.syllabus_summary && course.syllabus_summary.length > 0 ? (
                course.syllabus_summary.map((mod) => (
                  <div key={mod.module_id} className="py-4 flex items-center justify-between">
                    <span className="font-medium text-sm text-[#1F2937]">
                      {mod.title}
                    </span>
                    <span className="text-xs text-[#6B7280] bg-[#F9FAFB] px-2.5 py-1 rounded-md border border-[#E5E7EB]">
                      {mod.topic_count_text}
                    </span>
                  </div>
                ))
              ) : (
                <>
                  <div className="py-4 flex items-center justify-between">
                    <span className="font-medium text-sm text-[#1F2937]">Module 1 · Programming basics</span>
                    <span className="text-xs text-[#6B7280]">6 topics</span>
                  </div>
                  <div className="py-4 flex items-center justify-between">
                    <span className="font-medium text-sm text-[#1F2937]">Module 2 · Web development</span>
                    <span className="text-xs text-[#6B7280]">8 topics</span>
                  </div>
                  <div className="py-4 flex items-center justify-between">
                    <span className="font-medium text-sm text-[#1F2937]">Module 3 · Databases</span>
                    <span className="text-xs text-[#6B7280]">6 topics</span>
                  </div>
                  <div className="py-4 flex items-center justify-between">
                    <span className="font-medium text-sm text-[#1F2937]">Module 4 · Django and projects</span>
                    <span className="text-xs text-[#6B7280]">9 topics</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right Column (Span 1) matching W2 */}
        <div className="space-y-6">
          {/* Fee Card */}
          <div className="bg-white rounded-3xl p-8 border border-[#E5E7EB] shadow-sm space-y-4">
            <span className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider block">
              Course fee
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-[#111827]">
                {course?.fee_amount ? `Rs. ${Number(course.fee_amount).toLocaleString('en-IN')}` : "[Rs. fee]"}
              </span>
            </div>
            {course?.emi_available && (
              <span className="text-xs font-medium text-[#10B981] bg-[#ECFDF5] px-2 py-0.5 rounded block w-fit">
                EMI available
              </span>
            )}

            <div className="pt-2 flex flex-col gap-3">
              <Link
                to="/register"
                className="w-full text-center py-3 bg-[#E52320] hover:bg-[#C51D1A] text-white font-semibold text-sm rounded-xl shadow-sm transition"
              >
                Enroll now
              </Link>
              <a
                href={course?.brochure_file || "#"}
                download
                className="w-full text-center py-3 bg-white border border-[#D1D5DB] hover:border-[#9CA3AF] text-[#374151] font-semibold text-sm rounded-xl transition"
              >
                Download brochure
              </a>
            </div>
          </div>

          {/* Tools You Learn & Trainer Card */}
          <div className="bg-white rounded-3xl p-8 border border-[#E5E7EB] shadow-sm space-y-6">
            <div>
              <h3 className="text-sm font-bold text-[#111827] mb-3">
                Tools you learn
              </h3>
              <div className="flex flex-wrap gap-2">
                {course?.tools_learned?.map((tool) => (
                  <span
                    key={tool}
                    className="px-2.5 py-1 bg-[#FFF1F1] text-[#E52320] text-xs font-medium rounded-lg border border-[#FEE2E2]"
                  >
                    {tool}
                  </span>
                )) || (
                  ["Python", "Django", "HTML", "CSS", "JavaScript", "Git", "MySQL"].map((tool) => (
                    <span key={tool} className="px-2.5 py-1 bg-[#FFF1F1] text-[#E52320] text-xs font-medium rounded-lg">
                      {tool}
                    </span>
                  ))
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-[#F3F4F6]">
              <h3 className="text-sm font-bold text-[#111827] mb-1">Trainer</h3>
              <p className="text-xs text-[#4B5563]">
                <span className="font-semibold">{course?.trainer_name || "[Trainer name]"}</span> · {course?.trainer_experience || "[years] experience"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
