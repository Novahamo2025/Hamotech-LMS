import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { assessmentService } from '../../services/assessmentService';
import { MCQQuestion } from '../../types';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Spinner } from '../../components/common/Spinner';
import { 
  CheckSquare, 
  CheckCircle2, 
  XCircle, 
  ChevronRight, 
  ChevronLeft, 
  RotateCcw, 
  HelpCircle,
  Award,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const MCQSessionPlayer: React.FC = () => {
  const { courseId = 'crs_py_101', setId = 'mcq_set_1' } = useParams<{ courseId?: string; setId?: string }>();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState<MCQQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [showExplanation, setShowExplanation] = useState<Record<string, boolean>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isFinished, setIsFinished] = useState(false);
  const [resultSummary, setResultSummary] = useState<{ score: number; percentage: number; isPassed: boolean } | null>(null);

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      try {
        const data = await assessmentService.getMCQQuestions(setId);
        setQuestions(data);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [setId]);

  if (isLoading) {
    return <Spinner size="lg" text="Loading Practice Exam Questions..." />;
  }

  const currentQ = questions[currentIdx];

  const handleSelectOption = (optionId: string) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQ.id]: optionId,
    }));
  };

  const handleToggleExplanation = () => {
    setShowExplanation((prev) => ({
      ...prev,
      [currentQ.id]: !prev[currentQ.id],
    }));
  };

  const handleSubmitQuiz = async () => {
    const res = await assessmentService.submitMCQSet(setId, selectedAnswers);
    setResultSummary(res);
    setIsFinished(true);

    if (res.isPassed) {
      confetti({ particleCount: 70, spread: 80 });
    }
  };

  if (isFinished && resultSummary) {
    return (
      <div className="max-w-2xl mx-auto py-8">
        <Card className="p-8 text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-red-50 text-[#D92332] flex items-center justify-center mx-auto">
            <Award className="w-8 h-8" />
          </div>

          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#737B88]">Practice Set Summary</span>
            <h2 className="text-2xl font-black text-[#20242B] mt-1">
              {resultSummary.isPassed ? 'Congratulations! Set Passed' : 'Set Completed - Practice Recommended'}
            </h2>
            <p className="text-xs text-[#737B88] mt-1">
              Qualifying Threshold: <strong className="text-[#D92332]">70%</strong>. Your Score:
            </p>
          </div>

          <div className="p-6 bg-[#F7F8FA] rounded-2xl border border-gray-200 inline-block">
            <span className="text-4xl font-black text-[#D92332]">{resultSummary.percentage}%</span>
            <span className="block text-xs text-[#737B88] mt-1">({resultSummary.score} / 100 points)</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
            <Button
              variant="secondary"
              onClick={() => {
                setSelectedAnswers({});
                setShowExplanation({});
                setIsFinished(false);
                setCurrentIdx(0);
              }}
              leftIcon={<RotateCcw className="w-4 h-4" />}
            >
              Retake This Set
            </Button>
            <Button
              onClick={() => navigate(`/courses/${courseId}/assessments/mcq`)}
              leftIcon={<CheckSquare className="w-4 h-4" />}
            >
              Back to 20 Sets Center
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Top Bar */}
      <div className="flex items-center justify-between bg-white px-5 py-3 rounded-xl border border-[#E5E7EB]">
        <Link
          to={`/courses/${courseId}/assessments/mcq`}
          className="text-xs font-bold text-[#737B88] hover:text-[#D92332] flex items-center gap-1"
        >
          <ChevronLeft className="w-4 h-4" /> Exit Set
        </Link>
        <span className="text-xs font-bold text-[#20242B]">
          Question {currentIdx + 1} of {questions.length}
        </span>
        <span className="text-xs font-bold text-[#D92332] bg-red-50 px-2.5 py-0.5 rounded-full">
          Set #{setId.replace('mcq_set_', '')}
        </span>
      </div>

      {/* Question Card */}
      <Card className="p-6 sm:p-8 space-y-5">
        <div>
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
            Question #{currentIdx + 1}
          </span>
          <h2 className="text-base sm:text-lg font-bold text-[#20242B] leading-snug">
            {currentQ.question}
          </h2>
        </div>

        {/* Optional Code Snippet */}
        {currentQ.codeSnippet && (
          <div className="p-4 bg-[#1E1E1E] text-gray-200 rounded-xl font-mono text-xs overflow-x-auto border border-gray-800">
            <pre>{currentQ.codeSnippet}</pre>
          </div>
        )}

        {/* Options */}
        <div className="space-y-2.5">
          {currentQ.options.map((opt) => {
            const isSelected = selectedAnswers[currentQ.id] === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => handleSelectOption(opt.id)}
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

        {/* Explanation Toggle */}
        <div className="pt-2">
          <button
            onClick={handleToggleExplanation}
            className="text-xs font-bold text-[#D92332] hover:underline flex items-center gap-1"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            {showExplanation[currentQ.id] ? 'Hide Detailed Explanation' : 'View Correct Answer & Explanation'}
          </button>

          {showExplanation[currentQ.id] && (
            <div className="mt-3 p-3.5 bg-gray-50 border border-gray-200 rounded-xl text-xs space-y-1">
              <p className="font-bold text-[#20242B]">
                Correct Answer: {currentQ.options.find((o) => o.id === currentQ.correctOptionId)?.text}
              </p>
              <p className="text-[#737B88] leading-relaxed">{currentQ.explanation}</p>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <Button
            variant="secondary"
            size="sm"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => i - 1)}
            leftIcon={<ChevronLeft className="w-4 h-4" />}
          >
            Previous
          </Button>

          {currentIdx < questions.length - 1 ? (
            <Button
              size="sm"
              onClick={() => setCurrentIdx((i) => i + 1)}
              rightIcon={<ChevronRight className="w-4 h-4" />}
            >
              Next Question
            </Button>
          ) : (
            <Button size="sm" onClick={handleSubmitQuiz} leftIcon={<Sparkles className="w-4 h-4" />}>
              Submit & Calculate Score
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
};
