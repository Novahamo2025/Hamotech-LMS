import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { courseService } from '../../services/courseService';
import { moduleService } from '../../services/moduleService';
import { Course, Module } from '../../types';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Spinner } from '../../components/common/Spinner';
import { 
  BookOpen, 
  CheckCircle2, 
  Clock, 
  PlayCircle, 
  ChevronRight, 
  Award, 
  Code2, 
  Lock, 
  Sparkles,
  BarChart2,
  Calendar
} from 'lucide-react';

export const CourseSyllabusLanding: React.FC = () => {
  const { courseId = 'crs_py_101' } = useParams<{ courseId?: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [c, m] = await Promise.all([
          courseService.getCourseById(courseId),
          moduleService.getModulesByCourse(courseId),
        ]);
        setCourse(c || null);
        setModules(m);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [courseId]);

  if (isLoading || !course) {
    return <Spinner size="lg" text="Loading Course Syllabus & Academic Plan..." />;
  }

  // Identify next active topic to resume
  const activeModule = modules.find((m) => m.state === 'IN_PROGRESS') || modules[1] || modules[0];
  const nextTopic = activeModule?.topics.find((t) => !t.isCompleted) || activeModule?.topics[2] || activeModule?.topics[0];

  return (
    <div className="space-y-6">
      {/* Hero Course Header */}
      <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 sm:p-8 shadow-card relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-red-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-red-50 text-[#D92332] text-xs font-bold px-2.5 py-1 rounded-full border border-red-100 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                Active Enrollment &bull; Batch 2026-A1
              </span>
              <span className="text-xs text-[#737B88] font-medium">
                Course Code: <strong className="text-[#20242B]">{course.code}</strong>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-[#20242B] tracking-tight">
              {course.title}
            </h1>

            <p className="text-sm text-[#737B88] leading-relaxed">
              {course.description}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-[#737B88] pt-2">
              <span className="flex items-center gap-1.5 font-medium text-[#20242B]">
                <Clock className="w-4 h-4 text-[#D92332]" />
                {course.duration}
              </span>
              <span>&bull;</span>
              <span className="flex items-center gap-1.5 font-medium text-[#20242B]">
                <BookOpen className="w-4 h-4 text-[#D92332]" />
                {course.totalModules} Core Modules
              </span>
              <span>&bull;</span>
              <span className="flex items-center gap-1.5 font-medium text-[#20242B]">
                <Code2 className="w-4 h-4 text-[#D92332]" />
                {course.totalTopics} Hands-on Lessons
              </span>
            </div>
          </div>

          {/* Quick Action / Resume Box */}
          <div className="bg-[#F7F8FA] border border-gray-200 rounded-xl p-5 shrink-0 w-full lg:w-80 space-y-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#737B88]">
                Current Learning Milestone
              </span>
              <h3 className="text-sm font-bold text-[#20242B] mt-1 line-clamp-1">
                {activeModule.title}
              </h3>
              <p className="text-xs text-[#737B88] mt-0.5 line-clamp-1">
                Up next: {nextTopic?.title}
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-[#737B88]">Module Progress</span>
                <span className="text-[#D92332]">{activeModule.completionPercentage}%</span>
              </div>
              <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-[#D92332] h-full rounded-full transition-all duration-300"
                  style={{ width: `${activeModule.completionPercentage}%` }}
                />
              </div>
            </div>

            <Link
              to={`/courses/${course.id}/learn/${nextTopic?.id || 'top_11'}`}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-[#D92332] hover:bg-[#A91624] transition-colors shadow-sm"
            >
              <PlayCircle className="w-4 h-4" />
              Resume Learning (Coursera / NxtWave Track)
            </Link>
          </div>
        </div>
      </div>

      {/* Modules Syllabus Breakdown */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black text-[#20242B] tracking-tight">
              Curriculum & Topic Syllabus
            </h2>
            <p className="text-xs text-[#737B88]">
              Official HAMOTECH curriculum path with qualifying criteria (≥ 70% assessment).
            </p>
          </div>
          <Link
            to={`/courses/${course.id}/modules`}
            className="text-xs font-bold text-[#D92332] hover:underline flex items-center gap-1"
          >
            <span>Module Progression Dashboard</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="space-y-4">
          {modules.map((mod) => (
            <Card key={mod.id} className="p-5 hover:border-gray-300 transition-all">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="moduleState" moduleState={mod.state} />
                    {mod.assessmentScore && mod.assessmentScore > 0 && (
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        Assessment: {mod.assessmentScore}/100
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-[#20242B]">{mod.title}</h3>
                  <p className="text-xs text-[#737B88] max-w-2xl">{mod.description}</p>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-xs font-bold text-[#20242B]">
                    {mod.completedTopics} / {mod.totalTopics} Topics
                  </div>
                  <span className="text-[11px] text-[#737B88]">
                    {mod.completionPercentage}% Complete
                  </span>
                </div>
              </div>

              {/* Topics Grid for this Module */}
              <div className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {mod.topics.map((t, tIdx) => {
                  const isLocked = mod.state === 'LOCKED';
                  return (
                    <div
                      key={t.id}
                      className={`flex items-center justify-between p-3 rounded-lg border text-xs transition-colors ${
                        isLocked
                          ? 'bg-gray-50 border-gray-200 text-gray-400'
                          : t.isCompleted
                          ? 'bg-emerald-50/30 border-emerald-200 hover:border-emerald-300'
                          : 'bg-white border-gray-200 hover:border-[#D92332]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {isLocked ? (
                          <Lock className="w-4 h-4 text-gray-400 shrink-0" />
                        ) : t.isCompleted ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <span className="w-4 h-4 rounded-full border border-gray-300 text-gray-500 font-bold text-[10px] flex items-center justify-center shrink-0">
                            {tIdx + 1}
                          </span>
                        )}
                        <span className={`font-semibold truncate ${isLocked ? 'text-gray-400' : 'text-[#20242B]'}`}>
                          {t.title}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[10px] text-gray-400">{t.durationMinutes}m</span>
                        {!isLocked && (
                          <Link
                            to={`/courses/${course.id}/learn/${t.id}`}
                            className="p-1 rounded hover:bg-gray-100 text-[#D92332]"
                            title="Open Lesson"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};
