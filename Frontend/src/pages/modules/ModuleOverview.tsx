import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { moduleService } from '../../services/moduleService';
import { Module } from '../../types';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Spinner } from '../../components/common/Spinner';
import { 
  Layers, 
  CheckCircle2, 
  Clock, 
  Code2, 
  Award, 
  FolderGit2, 
  ChevronRight, 
  PlayCircle,
  HelpCircle,
  BookOpen
} from 'lucide-react';

export const ModuleOverview: React.FC = () => {
  const { courseId = 'crs_py_101', moduleId = 'mod_02' } = useParams<{ courseId?: string; moduleId?: string }>();
  const navigate = useNavigate();
  const [moduleData, setModuleData] = useState<Module | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      try {
        const data = await moduleService.getModuleById(moduleId);
        setModuleData(data || null);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [moduleId]);

  if (isLoading || !moduleData) {
    return <Spinner size="lg" text="Loading Module Details..." />;
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs text-[#737B88]">
        <Link to={`/courses/${courseId}/syllabus`} className="hover:text-[#D92332]">Syllabus</Link>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <Link to={`/courses/${courseId}/modules`} className="hover:text-[#D92332]">Modules</Link>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <span className="text-[#20242B] font-bold">{moduleData.title.split(':')[0]}</span>
      </div>

      {/* Header Banner */}
      <Card className="p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Badge variant="moduleState" moduleState={moduleData.state} />
            <span className="text-xs font-semibold text-[#737B88]">
              {moduleData.completedTopics} of {moduleData.totalTopics} Topics Finished
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={`/courses/${courseId}/assessments/mcq`}
              className="text-xs font-bold text-gray-700 hover:text-[#D92332] bg-gray-100 px-3 py-1.5 rounded-lg border border-gray-200"
            >
              20 MCQ Sets
            </Link>
            <Link
              to={`/courses/${courseId}/assessments/mock`}
              className="text-xs font-bold text-white bg-[#D92332] hover:bg-[#A91624] px-3 py-1.5 rounded-lg"
            >
              Take Mock Exam (≥ 70%)
            </Link>
          </div>
        </div>

        <div>
          <h1 className="text-2xl font-black text-[#20242B]">{moduleData.title}</h1>
          <p className="text-sm text-[#737B88] mt-1 max-w-3xl leading-relaxed">
            {moduleData.description}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5 pt-2 max-w-md">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-[#737B88]">Module Mastery</span>
            <span className="text-[#D92332]">{moduleData.completionPercentage}%</span>
          </div>
          <div className="w-full bg-gray-200 h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-[#D92332] h-full rounded-full transition-all duration-300"
              style={{ width: `${moduleData.completionPercentage}%` }}
            />
          </div>
        </div>
      </Card>

      {/* Topics In This Module */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#20242B]">Topics in this Module</h2>
          <span className="text-xs text-[#737B88]">{moduleData.topics.length} Lessons</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {moduleData.topics.map((t, idx) => (
            <Card
              key={t.id}
              className="p-4 hover:border-[#D92332] transition-colors flex items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="mt-0.5 shrink-0">
                  {t.isCompleted ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <span className="w-4 h-4 rounded-full border border-gray-300 text-gray-500 font-bold text-[10px] flex items-center justify-center">
                      {idx + 1}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-[#20242B] truncate">{t.title}</h4>
                  <div className="flex items-center gap-2 text-[10px] text-[#737B88] mt-0.5">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-gray-400" />
                      {t.durationMinutes} mins
                    </span>
                    {t.hasPractice && <span className="text-[#D92332] font-semibold">&bull; 5 Exercises</span>}
                    {t.hasGame && <span className="text-purple-600 font-semibold">&bull; Mini Game</span>}
                  </div>
                </div>
              </div>

              <Link
                to={`/courses/${courseId}/learn/${t.id}`}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#D92332] hover:text-[#A91624] px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 transition-colors shrink-0"
              >
                <span>Learn</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};
