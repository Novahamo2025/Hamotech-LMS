import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { assessmentService } from '../../services/assessmentService';
import { MockExam, MockExamResult } from '../../types';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Spinner } from '../../components/common/Spinner';
import { 
  Award, 
  Clock, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  HelpCircle, 
  Save, 
  Flag,
  ArrowRight,
  RotateCcw,
  BookOpen
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const MockExamination: React.FC = () => {
  const { courseId = 'crs_py_101', moduleId = 'mod_02' } = useParams<{ courseId?: string; moduleId?: string }>();
  const navigate = useNavigate();

  const [exam, setExam] = useState<MockExam | null>(null);
  const [examState, setExamState] = useState<'instructions' | 'in_progress' | 'result'>('instructions');
  const [timeLeft, setTimeLeft] = useState<number>(45 * 60); // 45 mins in seconds
  const [currentQIndex, setCurrentQIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const [lastAutosave, setLastAutosave] = useState<string>('Just now');
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);
  const [examResult, setExamResult] = useState<MockExamResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Mock question list for 25 questions
  const sampleQuestions = Array.from({ length: 25 }, (_, i) => ({
    num: i + 1,
    text: `Question ${i + 1}: Trace the execution output or complexity of the following Python construct:`,
    code: i % 2 === 0 ? `def calculate(n):\n    return sum(x ** 2 for x in range(n) if x % 2 != 0)\nprint(calculate(${i + 3}))` : undefined,
    options: [
      { id: 'A', text: `Option A: Value evaluation output for case ${i + 1}` },
      { id: 'B', text: `Option B: Alternative evaluation output for case ${i + 1}` },
      { id: 'C', text: `Option C: Memory-efficient generator expression` },
      { id: 'D', text: `Option D: Syntax error or exception thrown` },
    ],
  }));

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      try {
        const data = await assessmentService.getMockExam(moduleId);
        setExam(data);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [moduleId]);

  // Live Timer
  useEffect(() => {
    if (examState !== 'in_progress') return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleFinalSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [examState]);

  // Simulated autosave interval
  useEffect(() => {
    if (examState !== 'in_progress') return;
    const saveInterval = setInterval(() => {
      setLastAutosave(new Date().toLocaleTimeString());
    }, 15000);
    return () => clearInterval(saveInterval);
  }, [examState]);

  const handleStartExam = () => {
    setExamState('in_progress');
    setTimeLeft(45 * 60);
  };

  const handleSelectOption = (qNum: number, optId: string) => {
    setAnswers((prev) => ({ ...prev, [qNum]: optId }));
    setLastAutosave('Just now');
  };

  const handleToggleFlag = (qNum: number) => {
    setFlagged((prev) => {
      const next = new Set(prev);
      if (next.has(qNum)) next.delete(qNum);
      else next.add(qNum);
      return next;
    });
  };

  const handleFinalSubmit = async () => {
    setShowConfirmModal(false);
    setIsLoading(true);
    try {
      const timeSpent = 45 * 60 - timeLeft;
      const res = await assessmentService.submitMockExam(exam?.id || 'mock_1', {}, timeSpent);
      setExamResult(res);
      setExamState('result');

      if (res.passed) {
        confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  if (isLoading && !exam) {
    return <Spinner size="lg" text="Loading AI-Assisted Mock Examination..." />;
  }

  // 1. Instructions Screen
  if (examState === 'instructions') {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <Card className="p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
            <div className="p-2.5 rounded-xl bg-red-50 text-[#D92332]">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#D92332]">
                Official Academic Assessment
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-[#20242B]">
                {exam?.title}
              </h1>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 text-center">
              <Clock className="w-5 h-5 text-gray-500 mx-auto mb-1" />
              <p className="text-xs text-[#737B88]">Duration</p>
              <p className="text-base font-bold text-[#20242B]">45 Minutes</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 text-center">
              <ShieldCheck className="w-5 h-5 text-gray-500 mx-auto mb-1" />
              <p className="text-xs text-[#737B88]">Questions</p>
              <p className="text-base font-bold text-[#20242B]">25 Questions</p>
            </div>
            <div className="p-4 bg-red-50/50 rounded-xl border border-red-100 text-center">
              <Award className="w-5 h-5 text-[#D92332] mx-auto mb-1" />
              <p className="text-xs text-[#737B88]">Pass Threshold</p>
              <p className="text-base font-black text-[#D92332]">70 / 100 Points</p>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#20242B]">
              Exam Instructions & Guidelines:
            </h3>
            <ul className="space-y-2 text-xs text-[#737B88]">
              {exam?.instructions.map((inst, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="w-4 h-4 rounded-full bg-red-100 text-[#D92332] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="text-[#20242B]">{inst}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
            <Link to={`/courses/${courseId}/modules`} className="text-xs font-semibold text-gray-500 hover:text-gray-900">
              &larr; Return to Modules
            </Link>
            <Button size="lg" onClick={handleStartExam} rightIcon={<ArrowRight className="w-4 h-4" />}>
              I Understand, Start Exam Now
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // 2. Result Page (Score, Pass status, Remediation)
  if (examState === 'result' && examResult) {
    return (
      <div className="max-w-3xl mx-auto space-y-6 py-6">
        <Card className="p-6 sm:p-8 text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-red-50 text-[#D92332] flex items-center justify-center mx-auto">
            <Award className="w-10 h-10" />
          </div>

          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#737B88]">
              Qualifying Gateway Evaluation
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-[#20242B] mt-1">
              {examResult.passed ? 'PASSED QUALIFYING ASSESSMENT!' : 'REMEDIATION REQUIRED'}
            </h1>
            <p className="text-xs text-[#737B88] mt-1">
              Minimum pass score required: <strong className="text-[#D92332]">70/100</strong>
            </p>
          </div>

          {/* Big Score Box */}
          <div className="p-6 bg-[#F7F8FA] rounded-2xl border border-gray-200 inline-block min-w-[240px]">
            <span className="text-5xl font-black text-[#D92332]">{examResult.score}</span>
            <span className="text-xl font-bold text-gray-400">/ 100</span>
            <span className="block text-xs font-semibold text-emerald-700 mt-2 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 w-fit mx-auto">
              Module 2 Gateway Cleared &bull; Eligible for Module 3
            </span>
          </div>

          {/* Breakdown */}
          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto text-xs">
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
              <span className="text-emerald-700 font-bold block text-lg">
                {examResult.breakdown.correct}
              </span>
              <span className="text-emerald-900 font-medium">Correct</span>
            </div>
            <div className="p-3 bg-rose-50 rounded-xl border border-rose-200">
              <span className="text-rose-700 font-bold block text-lg">
                {examResult.breakdown.incorrect}
              </span>
              <span className="text-rose-900 font-medium">Incorrect</span>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
              <span className="text-gray-700 font-bold block text-lg">
                {examResult.breakdown.unattempted}
              </span>
              <span className="text-gray-900 font-medium">Unattempted</span>
            </div>
          </div>

          {/* AI Remediation Recommendations */}
          <div className="text-left p-5 bg-amber-50/60 border border-amber-200 rounded-xl space-y-2">
            <h4 className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-amber-700" />
              AI Remediation & Focused Study Suggestions:
            </h4>
            <ul className="space-y-1.5 text-xs text-amber-950">
              {examResult.remediationSuggestions.map((sug, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-amber-700">&bull;</span>
                  <span>{sug}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button onClick={() => navigate(`/courses/${courseId}/modules`)} size="md">
              Return to Modules Roadmap
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setAnswers({});
                setFlagged(new Set());
                setExamState('instructions');
              }}
              size="md"
              leftIcon={<RotateCcw className="w-4 h-4" />}
            >
              Retake Examination
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // 3. Active Examination Runner
  const activeQ = sampleQuestions[currentQIndex];
  const isCurrentFlagged = flagged.has(activeQ.num);

  return (
    <div className="space-y-5">
      {/* Sticky Exam Control Bar */}
      <div className="sticky top-16 z-30 bg-white border border-[#E5E7EB] rounded-xl px-5 py-3 shadow-subtle flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-xs font-black text-[#20242B]">MOCK EXAM</span>
          <span className="text-xs text-gray-400">|</span>
          <span className="text-xs text-[#737B88]">
            Answered: <strong className="text-[#20242B]">{Object.keys(answers).length}</strong> / 25
          </span>
        </div>

        {/* Autosave and Timer */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Autosaved: {lastAutosave}</span>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-red-50 text-[#D92332] font-mono font-bold text-xs border border-red-100">
            <Clock className="w-3.5 h-3.5" />
            <span>{formatTimer(timeLeft)}</span>
          </div>

          <Button size="sm" onClick={() => setShowConfirmModal(true)}>
            Finish & Submit
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Question Card (Col 8) */}
        <div className="lg:col-span-8">
          <Card className="p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                Question {activeQ.num} of 25
              </span>
              <button
                onClick={() => handleToggleFlag(activeQ.num)}
                className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg border transition-colors ${
                  isCurrentFlagged
                    ? 'bg-amber-50 text-amber-800 border-amber-300'
                    : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                <span>{isCurrentFlagged ? 'Flagged for Review' : 'Flag Question'}</span>
              </button>
            </div>

            <h3 className="text-base sm:text-lg font-bold text-[#20242B] leading-snug">
              {activeQ.text}
            </h3>

            {activeQ.code && (
              <div className="p-4 bg-[#1E1E1E] text-gray-200 rounded-xl font-mono text-xs overflow-x-auto border border-gray-800">
                <pre>{activeQ.code}</pre>
              </div>
            )}

            <div className="space-y-2.5">
              {activeQ.options.map((opt) => {
                const isSelected = answers[activeQ.num] === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => handleSelectOption(activeQ.num, opt.id)}
                    className={`w-full p-3.5 rounded-xl border text-xs text-left font-medium transition-all flex items-center justify-between ${
                      isSelected
                        ? 'border-[#D92332] bg-red-50/70 text-[#20242B] ring-1 ring-[#D92332]'
                        : 'border-gray-200 bg-white hover:border-gray-300 text-gray-700'
                    }`}
                  >
                    <span>{opt.text}</span>
                    <span
                      className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                        isSelected ? 'border-[#D92332] bg-[#D92332]' : 'border-gray-300'
                      }`}
                    >
                      {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <Button
                variant="secondary"
                size="sm"
                disabled={currentQIndex === 0}
                onClick={() => setCurrentQIndex((i) => i - 1)}
              >
                Previous
              </Button>
              <Button
                size="sm"
                disabled={currentQIndex === sampleQuestions.length - 1}
                onClick={() => setCurrentQIndex((i) => i + 1)}
              >
                Next
              </Button>
            </div>
          </Card>
        </div>

        {/* Right: Question Palette Grid (Col 4) */}
        <div className="lg:col-span-4 space-y-4">
          <Card className="p-5 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#20242B]">
              Question Navigation Palette
            </h4>

            {/* Status Legend */}
            <div className="grid grid-cols-3 gap-2 text-[10px] text-gray-500 font-medium">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-[#D92332]" />
                <span>Answered</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-amber-400" />
                <span>Flagged</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-gray-100 border border-gray-200" />
                <span>Unattempted</span>
              </div>
            </div>

            {/* 25 Number Buttons */}
            <div className="grid grid-cols-5 gap-2 pt-2">
              {sampleQuestions.map((q, idx) => {
                const isAnswered = !!answers[q.num];
                const isFlag = flagged.has(q.num);
                const isCurrent = currentQIndex === idx;

                let btnStyles = 'bg-gray-100 text-gray-700 border-gray-200';
                if (isAnswered) btnStyles = 'bg-[#D92332] text-white border-[#D92332] font-bold';
                else if (isFlag) btnStyles = 'bg-amber-400 text-amber-950 border-amber-500 font-bold';

                return (
                  <button
                    key={q.num}
                    onClick={() => setCurrentQIndex(idx)}
                    className={`h-9 rounded-lg border text-xs flex items-center justify-center font-mono transition-all ${btnStyles} ${
                      isCurrent ? 'ring-2 ring-black ring-offset-1' : ''
                    }`}
                  >
                    {q.num}
                  </button>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      {/* Confirmation Modal */}
      <Modal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        title="Submit Mock Examination?"
        description="Verify your answers before finalizing your exam submission."
      >
        <div className="space-y-4 text-xs">
          <div className="p-3 bg-gray-50 rounded-xl space-y-1.5">
            <div className="flex justify-between">
              <span>Total Questions:</span>
              <strong>25</strong>
            </div>
            <div className="flex justify-between">
              <span>Answered:</span>
              <strong className="text-emerald-700">{Object.keys(answers).length}</strong>
            </div>
            <div className="flex justify-between">
              <span>Unattempted:</span>
              <strong className="text-rose-700">{25 - Object.keys(answers).length}</strong>
            </div>
            <div className="flex justify-between">
              <span>Flagged for Review:</span>
              <strong className="text-amber-700">{flagged.size}</strong>
            </div>
          </div>

          <p className="text-[#737B88]">
            Once submitted, your responses will be evaluated against the qualifying gateway score of <strong className="text-[#D92332]">70/100</strong>.
          </p>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setShowConfirmModal(false)}>
              Continue Exam
            </Button>
            <Button size="sm" onClick={handleFinalSubmit}>
              Confirm & Submit
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
