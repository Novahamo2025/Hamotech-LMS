import React, { useState } from 'react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { GitBranch, CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import confetti from 'canvas-confetti';
import { gameService } from '../../services/gameService';

interface Scenario {
  id: number;
  conditionCode: string;
  variableStates: Record<string, any>;
  choices: string[];
  correctChoice: number;
  explanation: string;
}

const SCENARIOS: Scenario[] = [
  {
    id: 1,
    conditionCode: `score = 72
has_submitted_project = True

if score >= 70 and has_submitted_project:
    status = "MODULE_PASSED"
elif score >= 70 and not has_submitted_project:
    status = "PENDING_PROJECT"
else:
    status = "REMEDIATION_REQUIRED"`,
    variableStates: { score: 72, has_submitted_project: true },
    choices: ['MODULE_PASSED', 'PENDING_PROJECT', 'REMEDIATION_REQUIRED'],
    correctChoice: 0,
    explanation: '72 >= 70 is True, and has_submitted_project is True. The first branch immediately evaluates to True.',
  },
  {
    id: 2,
    conditionCode: `batch = "A1"
attempts = 3

if not (attempts < 3 or batch != "A1"):
    decision = "EXHAUSTED_ALL_TRIES"
else:
    decision = "CAN_RETRY"`,
    variableStates: { batch: 'A1', attempts: 3 },
    choices: ['EXHAUSTED_ALL_TRIES', 'CAN_RETRY'],
    correctChoice: 0,
    explanation: 'attempts < 3 is False. batch != "A1" is False. False or False is False. not(False) is True! Hence "EXHAUSTED_ALL_TRIES".',
  },
];

export const DecisionChallengeGame: React.FC = () => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);

  const scenario = SCENARIOS[currentIdx];

  const handleChoose = (idx: number) => {
    if (isAnswered) return;
    setSelectedChoice(idx);
    setIsAnswered(true);

    if (idx === scenario.correctChoice) {
      setScore((s) => s + 25);
      confetti({ particleCount: 40, spread: 55 });
      gameService.submitGameScore('decision_challenge', 25, 50);
    }
  };

  const handleNext = () => {
    if (currentIdx < SCENARIOS.length - 1) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedChoice(null);
      setIsAnswered(false);
    }
  };

  const handleReset = () => {
    setCurrentIdx(0);
    setSelectedChoice(null);
    setIsAnswered(false);
    setScore(0);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <GitBranch className="w-4 h-4 text-[#D92332]" />
          <h4 className="text-xs font-bold text-[#20242B] uppercase tracking-wider">
            If/Else Branching Logic Challenge
          </h4>
        </div>
        <span className="text-xs font-bold bg-red-50 text-[#D92332] px-2.5 py-0.5 rounded-full border border-red-100">
          Score: {score} pts
        </span>
      </div>

      <div className="bg-[#1E1E1E] text-gray-200 p-4 rounded-xl font-mono text-xs leading-relaxed border border-gray-800">
        <pre>{scenario.conditionCode}</pre>
      </div>

      <p className="text-xs font-bold text-[#20242B]">Trace the execution: which branch will execute?</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {scenario.choices.map((choice, idx) => {
          let btnClass = 'border-gray-200 bg-white hover:border-[#D92332] hover:bg-red-50/30 text-[#20242B]';
          if (isAnswered) {
            if (idx === scenario.correctChoice) {
              btnClass = 'border-emerald-500 bg-emerald-50 text-emerald-800 font-bold';
            } else if (idx === selectedChoice) {
              btnClass = 'border-rose-500 bg-rose-50 text-rose-800';
            } else {
              btnClass = 'border-gray-200 opacity-60 text-gray-400';
            }
          }

          return (
            <button
              key={idx}
              onClick={() => handleChoose(idx)}
              disabled={isAnswered}
              className={`p-3 rounded-lg border text-xs text-left font-mono transition-all flex items-center justify-between ${btnClass}`}
            >
              <span>{choice}</span>
              {isAnswered && idx === scenario.correctChoice && (
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              )}
              {isAnswered && idx === selectedChoice && idx !== scenario.correctChoice && (
                <XCircle className="w-4 h-4 text-rose-600" />
              )}
            </button>
          );
        })}
      </div>

      {isAnswered && (
        <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg text-xs space-y-1">
          <p className="font-bold text-[#20242B]">Logic Evaluation Path:</p>
          <p className="text-[#737B88]">{scenario.explanation}</p>
          <div className="pt-2 flex justify-end">
            {currentIdx < SCENARIOS.length - 1 ? (
              <Button size="sm" onClick={handleNext}>
                Next Branch
              </Button>
            ) : (
              <Button size="sm" onClick={handleReset} leftIcon={<RotateCcw className="w-3.5 h-3.5" />}>
                Play Again
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
