import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { publicService, CourseDetailData } from '../../services/publicService';
import { ChevronDown, ChevronUp, BookOpen, Lock } from 'lucide-react';
import { TopicContentReaderModal } from '../../components/common/TopicContentReaderModal';
import { EnrollAuthModal } from '../../components/common/EnrollAuthModal';
import { useLanguage } from '../../context/LanguageContext';
import { COURSE_DETAIL_I18N } from '../../data/publicI18n';

export const CourseDetailPage: React.FC = () => {
  const { courseSlug } = useParams<{ courseSlug: string }>();
  const { isAuthenticated, role } = useAuth();
  const { currentLanguage } = useLanguage();
  const td = COURSE_DETAIL_I18N[currentLanguage] || COURSE_DETAIL_I18N.en;
  const navigate = useNavigate();
  const [course, setCourse] = useState<CourseDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showEnrollAuthModal, setShowEnrollAuthModal] = useState(false);
  const [expandedModules, setExpandedModules] = useState<Record<number, boolean>>({});
  const [readingTopic, setReadingTopic] = useState<{
    topicId: number | string;
    courseTitle: string;
    courseId: number;
    moduleName: string;
    moduleNumber: number;
    moduleTopics: any[];
  } | null>(null);

  useEffect(() => {
    const slug = courseSlug || 'full-stack-development';
    publicService.getCourseDetail(slug)
      .then((res) => {
        setCourse(res);
        // Expand all modules by default so full syllabus and topics are visible
        if (res?.syllabus_summary && res.syllabus_summary.length > 0) {
          const initialExpanded: Record<number, boolean> = {};
          res.syllabus_summary.forEach((m) => {
            initialExpanded[m.module_id] = true;
          });
          setExpandedModules(initialExpanded);
        }
      })
      .catch((err) => console.error("Failed to load course detail", err))
      .finally(() => setLoading(false));
  }, [courseSlug]);

  const toggleModule = (moduleId: number) => {
    setExpandedModules((prev) => ({
      ...prev,
      [moduleId]: !prev[moduleId],
    }));
  };

  const toggleAll = () => {
    if (!course?.syllabus_summary) return;
    const allExpanded = course.syllabus_summary.every((m) => expandedModules[m.module_id]);
    const newState: Record<number, boolean> = {};
    course.syllabus_summary.forEach((m) => {
      newState[m.module_id] = !allExpanded;
    });
    setExpandedModules(newState);
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-10">
      {/* Top Breadcrumb */}
      <nav className="text-xs text-[#6B7280] flex items-center gap-2">
        <Link to="/" className="hover:text-[#E52320]">{td.home}</Link>
        <span>/</span>
        <Link to="/#courses" className="hover:text-[#E52320]">{td.courses}</Link>
        <span>/</span>
        <span className="text-[#111827] font-semibold">{course?.title || td.courseDetails}</span>
      </nav>

      {/* Main Grid: Left Column (Overview & Syllabus) + Right Column (Fee, Tools, Trainer) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column (Span 2) */}
        <div className="lg:col-span-2 space-y-8">
          {/* Header Card */}
          <div className="bg-white rounded-3xl p-8 md:p-10 border border-[#E5E7EB] shadow-sm">
            <span className="inline-block px-3 py-1 bg-[#FFF1F1] text-[#E52320] text-xs font-bold rounded-full mb-4">
              {course?.duration_text || "6 months"} · {td.liveRecorded}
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
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <h2 className="text-xl font-bold text-[#111827]">{td.syllabusTitle}</h2>
                <p className="text-xs text-[#6B7280]">
                  {td.syllabusSubtitle}
                </p>
              </div>
              {course?.syllabus_summary && course.syllabus_summary.length > 0 && (
                <button
                  type="button"
                  onClick={toggleAll}
                  className="px-3 py-1 bg-[#FFF1F1] text-[#E52320] hover:bg-[#FEE2E2] rounded-xl text-xs font-bold transition"
                >
                  {course.syllabus_summary.every((m) => expandedModules[m.module_id])
                    ? td.collapseAll
                    : td.viewAllTopics}
                </button>
              )}
            </div>

            <div className="divide-y divide-[#F3F4F6]">
              {loading ? (
                <p className="py-4 text-xs text-[#6B7280]">{td.loadingSyllabus}</p>
              ) : course?.syllabus_summary && course.syllabus_summary.length > 0 ? (
                course.syllabus_summary.map((mod) => {
                  const isExpanded = expandedModules[mod.module_id];
                  const hasTopics = mod.topics && mod.topics.length > 0;
                  return (
                    <div key={mod.module_id} className="py-4 space-y-3">
                      <div
                        onClick={() => toggleModule(mod.module_id)}
                        className="flex items-center justify-between cursor-pointer hover:bg-gray-50/60 p-2 rounded-xl transition"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="w-6 h-6 rounded-lg bg-[#FFF1F1] text-[#E52320] font-black text-xs flex items-center justify-center border border-[#FEE2E2] shrink-0">
                            {mod.sequence_number}
                          </span>
                          <span className="font-semibold text-sm text-[#1F2937]">
                            {mod.title}
                          </span>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <span className="text-xs text-[#6B7280] bg-[#F9FAFB] px-2.5 py-1 rounded-md border border-[#E5E7EB] font-medium">
                            {mod.topic_count_text}
                          </span>
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-gray-400" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-gray-400" />
                          )}
                        </div>
                      </div>

                      {/* Expanded Topics List */}
                      {isExpanded && (
                        <div className="ml-4 pl-4 border-l-2 border-[#FEE2E2] space-y-2.5 pt-1">
                          {hasTopics ? (
                            mod.topics!.map((top) => (
                              <div
                                key={top.id || top.order_number}
                                onClick={() =>
                                  setReadingTopic({
                                    topicId: top.id || `${mod.sequence_number}.${top.order_number}`,
                                    courseTitle: course?.title || 'Course Details',
                                    courseId: course?.id || 1,
                                    moduleName: mod.title,
                                    moduleNumber: mod.sequence_number,
                                    moduleTopics: mod.topics || [],
                                  })
                                }
                                className="p-2.5 rounded-xl hover:bg-red-50/50 cursor-pointer border border-transparent hover:border-red-100 transition group flex items-start justify-between gap-3 text-xs"
                                title="Click to read full lesson content and code examples"
                              >
                                <div className="flex items-start gap-2.5 min-w-0">
                                  <span className="font-bold text-[#E52320] shrink-0 mt-0.5">
                                    {mod.sequence_number}.{top.order_number}
                                  </span>
                                  <div className="space-y-0.5 min-w-0">
                                    <p className="font-semibold text-[#111827] group-hover:text-[#E52320] transition">
                                      {top.name}
                                    </p>
                                    {top.summary && (
                                      <p className="text-[11px] text-[#6B7280] leading-relaxed line-clamp-2">
                                        {top.summary}
                                      </p>
                                    )}
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  className="px-2 py-0.5 bg-[#FFF1F1] text-[#E52320] rounded-md font-bold text-[10px] opacity-0 group-hover:opacity-100 transition shrink-0 flex items-center gap-1 shadow-2xs"
                                >
                                  <BookOpen className="w-3 h-3" />
                                  <span>{td.readLesson}</span>
                                </button>
                              </div>
                            ))
                          ) : (
                            <p className="text-xs text-[#9CA3AF] italic py-1">
                              {td.topicsUpdatingSoon}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <p className="py-4 text-xs text-[#6B7280]">
                  {td.syllabusComingSoon}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column (Span 1) matching W2 */}
        <div className="space-y-6">
          {/* Fee Card */}
          <div className="bg-white rounded-3xl p-8 border border-[#E5E7EB] shadow-sm space-y-4">
            <span className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider block">
              {td.courseFee}
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-[#111827]">
                {course?.fee_amount ? `Rs. ${Number(course.fee_amount).toLocaleString('en-IN')}` : "[Rs. fee]"}
              </span>
            </div>
            {course?.emi_available && (
              <span className="text-xs font-medium text-[#10B981] bg-[#ECFDF5] px-2 py-0.5 rounded block w-fit">
                {td.emiAvailable}
              </span>
            )}

            <div className="pt-2 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  if (!isAuthenticated || role !== 'student') {
                    setShowEnrollAuthModal(true);
                  } else {
                    navigate('/dashboard');
                  }
                }}
                className="w-full text-center py-3 bg-[#E52320] hover:bg-[#C51D1A] text-white font-semibold text-sm rounded-xl shadow-sm transition cursor-pointer"
              >
                {td.enrollNow}
              </button>
              <a
                href={course?.brochure_file || "#"}
                download
                className="w-full text-center py-3 bg-white border border-[#D1D5DB] hover:border-[#9CA3AF] text-[#374151] font-semibold text-sm rounded-xl transition"
              >
                {td.downloadBrochure}
              </a>
            </div>
          </div>

          {/* Tools You Learn & Trainer Card */}
          <div className="bg-white rounded-3xl p-8 border border-[#E5E7EB] shadow-sm space-y-6">
            <div>
              <h3 className="text-sm font-bold text-[#111827] mb-3">
                {td.toolsYouLearn}
              </h3>
              <div className="flex flex-wrap gap-2">
                {course?.tools_learned && course.tools_learned.length > 0 ? (
                  course.tools_learned.map((tool) => (
                    <span
                      key={tool}
                      className="px-2.5 py-1 bg-[#FFF1F1] text-[#E52320] text-xs font-medium rounded-lg border border-[#FEE2E2]"
                    >
                      {tool}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-[#6B7280]">{td.toolsUpdatedBy}</span>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-[#F3F4F6]">
              <h3 className="text-sm font-bold text-[#111827] mb-1">{td.trainer}</h3>
              <p className="text-xs text-[#4B5563]">
                <span className="font-semibold">{course?.trainer_name || td.instructorTba}</span>
                {course?.trainer_experience ? ` · ${course.trainer_experience}` : ''}
              </p>
            </div>
          </div>
        </div>
      </div>
      {/* MODAL: Interactive Topic Reading Experience ("One by one like that") */}
      {readingTopic && (
        <TopicContentReaderModal
          topicId={readingTopic.topicId}
          courseTitle={readingTopic.courseTitle}
          courseId={readingTopic.courseId}
          moduleName={readingTopic.moduleName}
          moduleNumber={readingTopic.moduleNumber}
          moduleTopics={readingTopic.moduleTopics}
          canEdit={false}
          onClose={() => setReadingTopic(null)}
          onSelectTopic={(newId) =>
            setReadingTopic((prev) => (prev ? { ...prev, topicId: newId } : null))
          }
        />
      )}

      <EnrollAuthModal
        isOpen={showEnrollAuthModal}
        onClose={() => setShowEnrollAuthModal(false)}
        courseTitle={course?.title || 'this course'}
        courseSlug={course?.slug}
      />
    </div>
  );
};
