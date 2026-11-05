import React, { useState } from 'react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { MOCK_PROJECT_DETAILS } from '../../data/mockData';
import { FolderGit2, ExternalLink, GitBranch, Award, CheckCircle2, MessageSquare } from 'lucide-react';

export const TrainerProjectReviews: React.FC = () => {
  const [gradeScore, setGradeScore] = useState<number>(85);
  const [feedback, setFeedback] = useState<string>(
    'Great modular structure and clean use of helper functions! For Milestone 4, make sure the CSV export handles commas inside item descriptions using the csv module.'
  );
  const [status, setStatus] = useState<'APPROVED' | 'CHANGES_REQUESTED'>('APPROVED');
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  const handleSaveEvaluation = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-2xs">
        <div className="flex items-center gap-2 mb-1">
          <FolderGit2 className="w-5 h-5 text-[#D92332]" />
          <h1 className="text-xl sm:text-2xl font-black text-[#20242B]">
            Student Live Project Code Reviews
          </h1>
        </div>
        <p className="text-xs text-[#737B88]">
          Review student GitHub repositories, inspect commit architecture, and assign official 
          competency scores (Qualifying pass threshold: 70/100).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Submission Details (Col 7) */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Student Submission</span>
                <h3 className="text-base font-bold text-[#20242B]">Arun Kumar (HT-PY-2026-089)</h3>
              </div>
              <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
                UNDER REVIEW
              </span>
            </div>

            <div className="space-y-1">
              <span className="text-xs text-gray-500">Project Deliverable:</span>
              <h4 className="text-sm font-bold text-[#D92332]">{MOCK_PROJECT_DETAILS.title}</h4>
              <p className="text-xs text-[#737B88] leading-relaxed">{MOCK_PROJECT_DETAILS.description}</p>
            </div>

            <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-gray-600 flex items-center gap-1.5">
                  <GitBranch className="w-4 h-4 text-gray-800" />
                  GitHub Repository:
                </span>
                <a
                  href={MOCK_PROJECT_DETAILS.submission?.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[#D92332] hover:underline flex items-center gap-1"
                >
                  {MOCK_PROJECT_DETAILS.submission?.githubUrl}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {MOCK_PROJECT_DETAILS.submission?.liveUrl && (
                <div className="flex items-center justify-between pt-1 border-t border-gray-200">
                  <span className="font-semibold text-gray-600 flex items-center gap-1.5">
                    <ExternalLink className="w-4 h-4 text-gray-800" />
                    Live Application:
                  </span>
                  <a
                    href={MOCK_PROJECT_DETAILS.submission.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-emerald-700 hover:underline flex items-center gap-1"
                  >
                    {MOCK_PROJECT_DETAILS.submission.liveUrl}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>

            {/* Milestones Checked */}
            <div className="space-y-2 pt-2">
              <h5 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Self-Reported Milestones:
              </h5>
              <div className="space-y-1.5 text-xs">
                {MOCK_PROJECT_DETAILS.milestones.map((m) => (
                  <div key={m.id} className="flex items-center justify-between p-2 rounded bg-white border border-gray-200">
                    <span>{m.title}</span>
                    <span className={`text-[10px] font-bold ${m.isCompleted ? 'text-emerald-600' : 'text-gray-400'}`}>
                      {m.isCompleted ? 'Completed' : 'Pending'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* Right: Faculty Evaluation Form (Col 5) */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#20242B] border-b border-gray-100 pb-2">
              Faculty Grading &amp; Assessment Gate
            </h3>

            <form onSubmit={handleSaveEvaluation} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-bold text-[#20242B]">
                  Evaluation Score (out of 100) <span className="text-[#D92332]">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  required
                  value={gradeScore}
                  onChange={(e) => setGradeScore(parseInt(e.target.value, 10))}
                  className="w-full rounded-lg border border-[#E5E7EB] p-2.5 text-sm font-mono font-bold text-[#20242B] focus:border-[#D92332] focus:ring-1 focus:ring-[#D92332]"
                />
                <span className="text-[11px] text-gray-500 block">
                  Gateway Pass Threshold: <strong>≥ 70/100</strong>
                </span>
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-[#20242B]">Final Project Verdict</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setStatus('APPROVED')}
                    className={`p-2.5 rounded-lg border font-bold text-center transition-all ${
                      status === 'APPROVED'
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-500'
                        : 'border-gray-200 text-gray-600'
                    }`}
                  >
                    APPROVED (Pass)
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus('CHANGES_REQUESTED')}
                    className={`p-2.5 rounded-lg border font-bold text-center transition-all ${
                      status === 'CHANGES_REQUESTED'
                        ? 'border-amber-500 bg-amber-50 text-amber-800 ring-1 ring-amber-500'
                        : 'border-gray-200 text-gray-600'
                    }`}
                  >
                    CHANGES REQUESTED
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-[#20242B]">
                  Faculty Feedback &amp; Recommendations <span className="text-[#D92332]">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  className="w-full rounded-lg border border-[#E5E7EB] p-3 text-xs text-[#20242B] focus:border-[#D92332] focus:ring-1 focus:ring-[#D92332]"
                />
              </div>

              {savedSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Evaluation recorded. Student has been notified.</span>
                </div>
              )}

              <Button type="submit" className="w-full">
                Save &amp; Publish Project Evaluation
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
};
