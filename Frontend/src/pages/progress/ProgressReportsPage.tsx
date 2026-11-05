import React, { useEffect, useState } from 'react';
import { progressService } from '../../services/progressService';
import { ProgressReport } from '../../types';
import { Card } from '../../components/common/Card';
import { Spinner } from '../../components/common/Spinner';
import { 
  TrendingUp, 
  BookOpen, 
  CheckCircle2, 
  Gamepad2, 
  CheckSquare, 
  Award, 
  FolderGit2, 
  Flame,
  Calendar,
  Clock
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';

export const ProgressReportsPage: React.FC = () => {
  const [report, setReport] = useState<ProgressReport | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      try {
        const data = await progressService.getStudentProgress();
        setReport(data);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  if (isLoading || !report) {
    return <Spinner size="lg" text="Compiling Student Progress Analytics..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#D92332]" />
            <h1 className="text-xl sm:text-2xl font-black text-[#20242B] tracking-tight">
              Academic Progress & Performance Analytics
            </h1>
          </div>
          <p className="text-xs text-[#737B88] mt-1 max-w-2xl leading-relaxed">
            Real-time tracking across 32 topics, 5-program hands-on exercises, 20 MCQ practice sets, 
            educational coding games, and qualifying assessment milestones.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-red-50 p-3 rounded-xl border border-red-100">
          <Flame className="w-6 h-6 text-[#D92332]" />
          <div>
            <span className="text-[10px] font-bold uppercase text-[#D92332] block">Current Streak</span>
            <span className="text-base font-black text-[#20242B]">14 Days Active</span>
          </div>
        </div>
      </div>

      {/* 6 Key Stat Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <Card className="p-4 space-y-1 text-center">
          <div className="w-8 h-8 rounded-full bg-red-50 text-[#D92332] flex items-center justify-center mx-auto mb-1">
            <TrendingUp className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-[#20242B]">{report.overallPercentage}%</p>
          <p className="text-[11px] font-semibold text-[#737B88]">Overall Course</p>
        </Card>

        <Card className="p-4 space-y-1 text-center">
          <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-1">
            <BookOpen className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-[#20242B]">{report.completedTopics}/{report.totalTopics}</p>
          <p className="text-[11px] font-semibold text-[#737B88]">Topics Mastered</p>
        </Card>

        <Card className="p-4 space-y-1 text-center">
          <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-1">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-[#20242B]">{report.programsCompleted}</p>
          <p className="text-[11px] font-semibold text-[#737B88]">Programs Solved</p>
        </Card>

        <Card className="p-4 space-y-1 text-center">
          <div className="w-8 h-8 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center mx-auto mb-1">
            <Gamepad2 className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-[#20242B]">{report.gameScoreSum}</p>
          <p className="text-[11px] font-semibold text-[#737B88]">Mini Game Pts</p>
        </Card>

        <Card className="p-4 space-y-1 text-center">
          <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-1">
            <CheckSquare className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-[#20242B]">{report.mcqSetsCompleted}/20</p>
          <p className="text-[11px] font-semibold text-[#737B88]">MCQ Sets Passed</p>
        </Card>

        <Card className="p-4 space-y-1 text-center">
          <div className="w-8 h-8 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-1">
            <Award className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-emerald-600">{report.mockExamScore}/100</p>
          <p className="text-[11px] font-semibold text-[#737B88]">Mock Score (≥70)</p>
        </Card>
      </div>

      {/* Visual Analytics with Recharts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly Study Hours & Exercises (Col 7) */}
        <div className="lg:col-span-7">
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#20242B]">Weekly Practice Activity</h3>
                <p className="text-xs text-[#737B88]">Hours dedicated vs coding exercises executed per day.</p>
              </div>
              <span className="text-xs font-bold text-[#D92332] bg-red-50 px-2 py-0.5 rounded-md">
                Last 7 Days
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={report.weeklyActivity}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#737B88' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#737B88' }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #E5E7EB', fontSize: '11px' }}
                  />
                  <Bar dataKey="exercises" fill="#D92332" radius={[4, 4, 0, 0]} name="Exercises Solved" />
                  <Bar dataKey="hours" fill="#20242B" radius={[4, 4, 0, 0]} name="Hours Studied" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Module Performance vs 70 Target (Col 5) */}
        <div className="lg:col-span-5">
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#20242B]">Module Gateway Benchmarks</h3>
                <p className="text-xs text-[#737B88]">Score comparison against 70% pass threshold.</p>
              </div>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                Threshold: 70
              </span>
            </div>

            <div className="space-y-3 pt-2">
              {report.modulePerformance.map((mp, idx) => (
                <div key={idx} className="space-y-1.5 p-3 rounded-lg bg-gray-50 border border-gray-100">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-[#20242B]">{mp.module}</span>
                    <span className={`font-bold ${mp.score >= 70 ? 'text-emerald-600' : mp.score > 0 ? 'text-amber-600' : 'text-gray-400'}`}>
                      {mp.score > 0 ? `${mp.score}/100` : 'Not Reached'}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${mp.score >= 70 ? 'bg-emerald-600' : 'bg-[#D92332]'}`}
                      style={{ width: `${mp.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
