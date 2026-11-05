import React, { useState } from 'react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { CheckCircle2, XCircle, ArrowRight, RotateCcw, Award } from 'lucide-react';
import confetti from 'canvas-confetti';
import { gameService } from '../../services/gameService';

interface Question {
  id: number;
  code: string;
  options: string[];
  correct: number;
  explanation: string;
}

const QUESTIONS: Question[] = [
  {
    id: 1,
    code: `total = 0
for i in range(1, 6):
    if i % 2 == 0:
        total += i
print(total)`,
    options: ['6 (2 + 4)', '9 (1 + 3 + 5)', '15 (1 to 5)', '12 (2 + 4 + 6)'],
    correct: 0,
    explanation: 'range(1, 6) generates [1, 2, 3, 4, 5]. Even numbers are 2 and 4. Total = 2 + 4 = 6.',
  },
  {
    id: 2,
    code: `nums = [10, 20, 30]
for idx, val in enumerate(nums, start=1):
    if idx == 2:
        print(val)
        break`,
    options: ['10', '20', '30', 'IndexError'],
    correct: 1,
    explanation: 'With start=1, when idx == 2, val corresponds to the second element, 20.',
  },
  {
    id: 3,
    code: `x = 5
while x > 0:
    x -= 2
print(x)`,
    options: ['0', '-1', '1', '2'],
    correct: 1,
    explanation: 'Step 1: x = 3. Step 2: x = 1. Step 3: x = -1 (condition x > 0 fails, loop exits, prints -1).',
  },
];

export const PredictOutputGame: React.FC = () => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const q = QUESTIONS[currentIdx];

  const handleSelect = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    setIsAnswered(true);

    if (idx === q.correct) {
      setScore((s) => s + 10);
      confetti({ particleCount: 40, spread: 50, origin: { y: 0.7 } });
    }
  };

  const handleNext = () => {
    if (currentIdx < QUESTIONS.length - 1) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setIsFinished(true);
      gameService.submitGameScore('predict_output', score, QUESTIONS.length * 10);
    }
  };

  const handleReset = () => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setIsFinished(false);
  };

  if (isFinished) {
    return (
      <Card className="text-center py-8">
        <div className="w-16 h-16 rounded-full bg-red-50 text-[#D92332] flex items-center justify-center mx-auto mb-4">
          <Award className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-[#20242B]">Output Prediction Challenge Complete!</h3>
        <p className="text-sm text-[#737B88] mt-1 mb-4">
          You scored <strong className="text-[#D92332]">{score}</strong> / {QUESTIONS.length * 10} points!
        </p>
        <Button onClick={handleReset} leftIcon={<RotateCcw className="w-4 h-4" />}>
          Play Again
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-[#737B88] uppercase tracking-wider">
          Question {currentIdx + 1} of {QUESTIONS.length}
        </span>
        <span className="text-xs font-bold bg-red-50 text-[#D92332] px-2.5 py-1 rounded-full border border-red-100">
          Score: {score} pts
        </span>
      </div>

      <div className="bg-[#1E1E1E] text-gray-200 p-4 rounded-xl font-mono text-sm leading-relaxed overflow-x-auto shadow-inner border border-gray-800">
        <pre>{q.code}</pre>
      </div>

      <p className="text-xs font-semibold text-[#20242B]">What will this program print to the terminal?</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {q.options.map((opt, i) => {
          let btnClass = 'border-gray-200 bg-white hover:border-[#D92332] hover:bg-red-50/30 text-[#20242B]';
          if (isAnswered) {
            if (i === q.correct) {
              btnClass = 'border-emerald-500 bg-emerald-50 text-emerald-800 font-bold';
            } else if (i === selectedOption) {
              btnClass = 'border-rose-500 bg-rose-50 text-rose-800';
            } else {
              btnClass = 'border-gray-200 opacity-60 text-gray-500';
            }
          }

          return (
            <button
              key={i}
              onClick={() => handleSelect(i)}
              disabled={isAnswered}
              className={`p-3 rounded-lg border text-xs text-left font-mono transition-all flex items-center justify-between ${btnClass}`}
            >
              <span>{opt}</span>
              {isAnswered && i === q.correct && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
              {isAnswered && i === selectedOption && i !== q.correct && <XCircle className="w-4 h-4 text-rose-600" />}
            </button>
          );
        })}
      </div>

      {isAnswered && (
        <div className="p-3.5 bg-gray-50 border border-gray-200 rounded-lg text-xs space-y-1">
          <p className="font-bold text-[#20242B]">Explanation:</p>
          <p className="text-[#737B88] leading-relaxed">{q.explanation}</p>
          <div className="pt-2 flex justify-end">
            <Button size="sm" onClick={handleNext} rightIcon={<ArrowRight className="w-4 h-4" />}>
              {currentIdx < QUESTIONS.length - 1 ? 'Next Question' : 'Complete Challenge'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
