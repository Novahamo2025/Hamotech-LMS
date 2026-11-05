import React from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { 
  Users, 
  HelpCircle, 
  FolderGit2, 
  Award, 
  ChevronRight, 
  Clock, 
  CheckCircle2, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { MOCK_DOUBTS, MOCK_PROJECT_DETAILS } from '../../data/mockData';

export const TrainerDashboard: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Mentor Welcome Banner */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#E5E7EB] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-red-50 text-[#D92332] text-xs font-bold px-2.5 py-0.5 rounded-full border border-red-100">
              Senior Faculty &bull; Batch 2026-A1
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#20242B] mt-1">
            Trainer &amp; Mentor Console
          </h1>
          <p className="text-xs text-[#737B88] mt-1 max-w-xl">
            Monitor student progression, grade live GitHub capstones, and unblock learners in doubt queues.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/trainer/doubts">
            <Button size="sm" variant="outline" leftIcon={<HelpCircle className="w-4 h-4" />}>
              Doubts Queue (2 Open)
            </Button>
          </Link>
          <Link to="/trainer/projects">
            <Button size="sm" leftIcon={<FolderGit2 className="w-4 h-4" />}>
              Grade Projects (1 Pending)
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 space-y-1">
          <span className="text-xs text-[#737B88] font-semibold">Assigned Cohort</span>
          <p className="text-2xl font-black text-[#20242B]">42 Students</p>
          <p className="text-[11px] text-emerald-600 font-medium">Batch 2026-A1 &bull; 95% Active</p>
        </Card>

        <Card className="p-5 space-y-1">
          <span className="text-xs text-[#737B88] font-semibold">Open Doubts</span>
          <p className="text-2xl font-black text-amber-600">2 In Queue</p>
          <p className="text-[11px] text-[#737B88]">Avg resolution time: 24 mins</p>
        </Card>

        <Card className="p-5 space-y-1">
          <span className="text-xs text-[#737B88] font-semibold">Project Reviews</span>
          <p className="text-2xl font-black text-[#D92332]">1 Pending</p>
          <p className="text-[11px] text-[#737B88]">Retail Inventory CLI (Mod 2)</p>
        </Card>

        <Card className="p-5 space-y-1">
          <span className="text-xs text-[#737B88] font-semibold">Gateway Pass Rate</span>
          <p className="text-2xl font-black text-emerald-600">88.4%</p>
          <p className="text-[11px] text-emerald-700 font-medium">≥ 70/100 threshold met</p>
        </Card>
      </div>

      {/* Grid: Pending Doubts & Pending Project Submissions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pending Doubts (Col 7) */}
        <div className="lg:col-span-7">
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#20242B]">Recent Student Doubts</h3>
                <p className="text-xs text-[#737B88]">Questions awaiting mentor clarification.</p>
              </div>
              <Link to="/trainer/doubts" className="text-xs font-bold text-[#D92332] hover:underline">
                View All &rarr;
              </Link>
            </div>

            <div className="space-y-3">
              {MOCK_DOUBTS.map((d) => (
                <div key={d.id} className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#20242B]">{d.studentName}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      d.status === 'OPEN' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {d.status}
                    </span>
                  </div>
                  <p className="text-[#737B88] line-clamp-2">{d.question}</p>
                  <div className="flex items-center justify-between text-[11px] pt-1 border-t border-gray-200">
                    <span className="text-gray-400">Topic: {d.topicTitle}</span>
                    <Link to="/trainer/doubts" className="text-[#D92332] font-bold hover:underline">
                      Reply &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Pending Project Reviews (Col 5) */}
        <div className="lg:col-span-5">
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#20242B]">Project Grading Queue</h3>
                <p className="text-xs text-[#737B88]">Review GitHub repos & pass scores.</p>
              </div>
              <Link to="/trainer/projects" className="text-xs font-bold text-[#D92332] hover:underline">
                Open Reviews &rarr;
              </Link>
            </div>

            <div className="p-4 bg-red-50/50 border border-red-100 rounded-xl text-xs space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#20242B]">Arun Kumar</span>
                <span className="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded text-[10px]">
                  SUBMITTED
                </span>
              </div>
              <p className="font-semibold text-[#D92332]">{MOCK_PROJECT_DETAILS.title}</p>
              <p className="text-[#737B88] text-[11px] line-clamp-2">
                GitHub: {MOCK_PROJECT_DETAILS.submission?.githubUrl}
              </p>
              <div className="pt-2">
                <Link to="/trainer/projects">
                  <Button size="sm" className="w-full">
                    Review Code & Grade
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
