import React from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Award, CheckCircle2, AlertTriangle, ArrowRight, BookOpen, RotateCcw } from 'lucide-react';

export const AssessmentResultsPage: React.FC = () => {
  return (
    <div className="max-w-3xl mx-auto space-y-6 py-4">
      <Card className="p-8 text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-red-50 text-[#D92332] flex items-center justify-center mx-auto">
          <Award className="w-10 h-10" />
        </div>

        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#D92332] bg-red-50 px-3 py-1 rounded-full border border-red-100">
            Qualifying Assessment Results
          </span>
          <h1 className="text-2xl font-black text-[#20242B] mt-2">
            Module 2: Iterations & Functions Gateway
          </h1>
          <p className="text-xs text-[#737B88] mt-1">
            Qualifying threshold: <strong className="text-[#D92332]">70/100</strong>. Your academic evaluation:
          </p>
        </div>

        <div className="p-6 bg-[#F7F8FA] rounded-2xl border border-gray-200 inline-block min-w-[220px]">
          <span className="text-5xl font-black text-[#D92332]">84</span>
          <span className="text-xl font-bold text-gray-400">/ 100</span>
          <span className="block text-xs font-semibold text-emerald-700 mt-2 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            PASSED &bull; Gateway Cleared
          </span>
        </div>

        {/* Detailed Breakdown */}
        <div className="grid grid-cols-3 gap-3 text-xs max-w-md mx-auto">
          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
            <span className="text-emerald-700 font-black text-lg">21</span>
            <span className="block text-emerald-900 font-medium">Correct</span>
          </div>
          <div className="p-3 bg-rose-50 rounded-xl border border-rose-200">
            <span className="text-rose-700 font-black text-lg">3</span>
            <span className="block text-rose-900 font-medium">Incorrect</span>
          </div>
          <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
            <span className="text-gray-700 font-black text-lg">1</span>
            <span className="block text-gray-900 font-medium">Unattempted</span>
          </div>
        </div>

        {/* Remediation Guide */}
        <div className="text-left p-5 bg-amber-50/70 border border-amber-200 rounded-xl space-y-2">
          <h4 className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            Remediation & Review Recommendations:
          </h4>
          <ul className="space-y-1.5 text-xs text-amber-950">
            <li>&bull; Review Python LEGB scope hierarchy with global and nonlocal keywords.</li>
            <li>&bull; Practice nested list comprehension syntax to avoid off-by-one errors.</li>
            <li>&bull; Review generator expressions vs list comprehensions in memory-constrained environments.</li>
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link to="/courses/crs_py_101/modules">
            <Button size="md">Go to Module Roadmap</Button>
          </Link>
          <Link to="/courses/crs_py_101/assessments/mock">
            <Button variant="secondary" size="md" leftIcon={<RotateCcw className="w-4 h-4" />}>
              Retake Mock Exam
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
};
