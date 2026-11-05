import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { assessmentService } from '../../services/assessmentService';
import { MCQSet } from '../../types';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Spinner } from '../../components/common/Spinner';
import { 
  CheckSquare, 
  Award, 
  Clock, 
  RotateCcw, 
  Play, 
  History, 
  HelpCircle,
  Filter,
  CheckCircle2
} from 'lucide-react';

export const MCQPracticeCenter: React.FC = () => {
  const { courseId = 'crs_py_101' } = useParams<{ courseId?: string }>();
  const [sets, setSets] = useState<MCQSet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterDifficulty, setFilterDifficulty] = useState<string>('all');

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      try {
        const data = await assessmentService.getMCQSets('mod_02');
        setSets(data);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  if (isLoading) {
    return <Spinner size="lg" text="Loading 20 Module Practice Sets..." />;
  }

  const filteredSets = sets.filter((s) => {
    if (filterDifficulty === 'all') return true;
    return s.difficulty.toLowerCase() === filterDifficulty.toLowerCase();
  });

  const completedCount = sets.filter((s) => s.isCompleted).length;

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-[#D92332]" />
            <h1 className="text-xl sm:text-2xl font-black text-[#20242B] tracking-tight">
              Module 2: MCQ Practice Center (20 Sets)
            </h1>
          </div>
          <p className="text-xs text-[#737B88] mt-1 max-w-2xl leading-relaxed">
            20 distinct topic-targeted practice sets designed to prepare you for the AI-assisted 
            qualifying mock examination. Each set consists of 10 code-heavy conceptual questions.
          </p>
        </div>

        <div className="flex items-center gap-4 bg-[#F7F8FA] p-3 rounded-xl border border-gray-200">
          <div>
            <span className="text-[10px] font-bold uppercase text-[#737B88] block">Overall Completion</span>
            <span className="text-base font-black text-[#D92332]">
              {completedCount} / 20 Sets
            </span>
          </div>
          <div className="h-8 w-px bg-gray-200" />
          <div>
            <span className="text-[10px] font-bold uppercase text-[#737B88] block">Pass Gateway</span>
            <span className="text-base font-black text-emerald-600">≥ 70%</span>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <span className="text-gray-500 font-semibold flex items-center gap-1">
          <Filter className="w-3.5 h-3.5" /> Filter:
        </span>
        {['all', 'Easy', 'Medium', 'Hard'].map((diff) => (
          <button
            key={diff}
            onClick={() => setFilterDifficulty(diff)}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
              filterDifficulty.toLowerCase() === diff.toLowerCase()
                ? 'bg-[#D92332] text-white shadow-2xs'
                : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
            }`}
          >
            {diff === 'all' ? 'All 20 Sets' : diff}
          </button>
        ))}
      </div>

      {/* 20 Sets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSets.map((s) => (
          <Card
            key={s.id}
            className={`p-5 flex flex-col justify-between space-y-4 hover:border-[#D92332] transition-all ${
              s.isCompleted ? 'border-emerald-200 bg-emerald-50/20' : ''
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold text-gray-500">
                  SET #{String(s.setNumber).padStart(2, '0')}
                </span>
                <Badge
                  size="sm"
                  variant={s.difficulty === 'Easy' ? 'success' : s.difficulty === 'Medium' ? 'warning' : 'danger'}
                >
                  {s.difficulty}
                </Badge>
              </div>

              <h3 className="text-sm font-bold text-[#20242B] line-clamp-1">{s.title}</h3>

              <div className="flex items-center gap-3 text-xs text-[#737B88]">
                <span>{s.questionCount} Questions</span>
                <span>&bull;</span>
                <span>{s.totalAttempts} Attempts</span>
              </div>
            </div>

            {/* Score History / Status */}
            <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
              <div>
                {s.isCompleted ? (
                  <div className="flex items-center gap-1 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Best: {s.bestScore}%</span>
                  </div>
                ) : (
                  <span className="text-xs text-gray-400">Not Attempted</span>
                )}
              </div>

              <Link
                to={`/courses/${courseId}/assessments/mcq/${s.id}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-[#D92332] hover:bg-[#A91624] transition-colors shadow-2xs"
              >
                <Play className="w-3 h-3 fill-white" />
                <span>{s.isCompleted ? 'Retake Set' : 'Start Set'}</span>
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
