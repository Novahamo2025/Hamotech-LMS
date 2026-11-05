import React, { useState } from 'react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Bug, CheckCircle2, AlertTriangle, ArrowRight, RotateCcw } from 'lucide-react';
import confetti from 'canvas-confetti';
import { gameService } from '../../services/gameService';

interface SyntaxPuzzle {
  id: number;
  title: string;
  buggyCode: string[];
  buggyLineIndex: number;
  errorName: string;
  errorMessage: string;
  correctionOptions: string[];
  correctOptionIndex: number;
  explanation: string;
}

const PUZZLES: SyntaxPuzzle[] = [
  {
    id: 1,
    title: 'Missing Colon in For Loop Header',
    buggyCode: [
      'students = ["Arun", "Divya", "Suresh"]',
      'for student in students',
      '    print(f"Welcome, {student}!")',
    ],
    buggyLineIndex: 1,
    errorName: 'SyntaxError',
    errorMessage: 'SyntaxError: expected \':\' at end of compound statement',
    correctionOptions: [
      'for student in students:',
      'for (student in students):',
      'for student -> students:',
      'for each student in students:',
    ],
    correctOptionIndex: 0,
    explanation: 'Python compound statements (for, while, if, def, class) MUST end with a colon (:).',
  },
  {
    id: 2,
    title: 'Assignment vs Equality in If Condition',
    buggyCode: [
      'role = "student"',
      'if role = "admin":',
      '    print("Access Granted")',
    ],
    buggyLineIndex: 1,
    errorName: 'SyntaxError',
    errorMessage: 'SyntaxError: cannot assign to comparison here. Maybe you meant \'==\'?',
    correctionOptions: [
      'if role == "admin":',
      'if role === "admin":',
      'if role.equals("admin"):',
      'if (role = "admin"):',
    ],
    correctOptionIndex: 0,
    explanation: 'In Python, a single = is for assignment; comparison uses double equals (==).',
  },
];

export const FixSyntaxGame: React.FC = () => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedFix, setSelectedFix] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);

  const puzzle = PUZZLES[currentIdx];

  const handleChooseFix = (idx: number) => {
    if (isAnswered) return;
    setSelectedFix(idx);
    setIsAnswered(true);

    if (idx === puzzle.correctOptionIndex) {
      setScore((s) => s + 20);
      confetti({ particleCount: 40, spread: 50 });
      gameService.submitGameScore('fix_syntax', 20, 40);
    }
  };

  const handleNext = () => {
    if (currentIdx < PUZZLES.length - 1) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedFix(null);
      setIsAnswered(false);
    }
  };

  const handleReset = () => {
    setCurrentIdx(0);
    setSelectedFix(null);
    setIsAnswered(false);
    setScore(0);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bug className="w-4 h-4 text-[#D92332]" />
          <h4 className="text-xs font-bold text-[#20242B] uppercase tracking-wider">
            Debug Challenge: {puzzle.title}
          </h4>
        </div>
        <span className="text-xs font-bold bg-red-50 text-[#D92332] px-2.5 py-0.5 rounded-full border border-red-100">
          Score: {score} pts
        </span>
      </div>

      <div className="p-3 bg-rose-50/70 border border-rose-200 rounded-lg flex items-center gap-2 text-xs text-rose-800">
        <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
        <span className="font-mono">{puzzle.errorMessage}</span>
      </div>

      <div className="bg-[#1E1E1E] text-gray-200 p-4 rounded-xl font-mono text-xs leading-relaxed border border-gray-800">
        {puzzle.buggyCode.map((line, idx) => (
          <div
            key={idx}
            className={`px-2 py-0.5 rounded ${
              idx === puzzle.buggyLineIndex ? 'bg-red-950/80 text-red-300 font-bold border-l-2 border-red-500' : ''
            }`}
          >
            <span className="text-gray-500 select-none mr-3">{idx + 1}</span>
            <span>{line}</span>
          </div>
        ))}
      </div>

      <p className="text-xs font-bold text-[#20242B]">Select the proper syntax repair for Line {puzzle.buggyLineIndex + 1}:</p>

      <div className="space-y-2">
        {puzzle.correctionOptions.map((opt, idx) => {
          let btnClass = 'border-gray-200 bg-white hover:border-[#D92332] hover:bg-red-50/30 text-[#20242B]';
          if (isAnswered) {
            if (idx === puzzle.correctOptionIndex) {
              btnClass = 'border-emerald-500 bg-emerald-50 text-emerald-800 font-bold';
            } else if (idx === selectedFix) {
              btnClass = 'border-rose-500 bg-rose-50 text-rose-800';
            } else {
              btnClass = 'border-gray-200 opacity-60 text-gray-400';
            }
          }

          return (
            <button
              key={idx}
              onClick={() => handleChooseFix(idx)}
              disabled={isAnswered}
              className={`w-full p-2.5 rounded-lg border text-xs text-left font-mono transition-all flex items-center justify-between ${btnClass}`}
            >
              <span>{opt}</span>
              {isAnswered && idx === puzzle.correctOptionIndex && (
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              )}
            </button>
          );
        })}
      </div>

      {isAnswered && (
        <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg text-xs space-y-1">
          <p className="font-bold text-[#20242B]">Syntax Rules Clarification:</p>
          <p className="text-[#737B88]">{puzzle.explanation}</p>
          <div className="pt-2 flex justify-end">
            {currentIdx < PUZZLES.length - 1 ? (
              <Button size="sm" onClick={handleNext} rightIcon={<ArrowRight className="w-4 h-4" />}>
                Next Bug
              </Button>
            ) : (
              <Button size="sm" onClick={handleReset} leftIcon={<RotateCcw className="w-4 h-4" />}>
                Replay Challenge
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
