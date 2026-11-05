import React, { useState } from 'react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { ChevronUp, ChevronDown, CheckCircle2, AlertCircle, RotateCcw, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { gameService } from '../../services/gameService';

interface LineItem {
  id: string;
  text: string;
  correctIndex: number;
}

const INITIAL_LINES: LineItem[] = [
  { id: 'l3', text: '    total += score', correctIndex: 2 },
  { id: 'l1', text: 'scores = [78, 85, 92, 64]', correctIndex: 0 },
  { id: 'l5', text: 'print(f"Average: {total / len(scores)}")', correctIndex: 4 },
  { id: 'l4', text: 'total = 0', correctIndex: 1 },
  { id: 'l2', text: 'for score in scores:', correctIndex: 2 }, // after total = 0
];

// Let's refine the intended order:
// 0: scores = [78, 85, 92, 64]
// 1: total = 0
// 2: for score in scores:
// 3:     total += score
// 4: print(f"Average: {total / len(scores)}")

const TARGET_LINES: LineItem[] = [
  { id: '1', text: 'scores = [78, 85, 92, 64]', correctIndex: 0 },
  { id: '2', text: 'total = 0', correctIndex: 1 },
  { id: '3', text: 'for score in scores:', correctIndex: 2 },
  { id: '4', text: '    total += score', correctIndex: 3 },
  { id: '5', text: 'print(f"Average: {total / len(scores)}")', correctIndex: 4 },
];

export const ArrangeLoopGame: React.FC = () => {
  // Scramble the target lines
  const [lines, setLines] = useState<LineItem[]>([
    TARGET_LINES[3],
    TARGET_LINES[0],
    TARGET_LINES[4],
    TARGET_LINES[1],
    TARGET_LINES[2],
  ]);

  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState<string>('');

  const moveItem = (index: number, direction: 'up' | 'down') => {
    const newIdx = direction === 'up' ? index - 1 : index + 1;
    if (newIdx < 0 || newIdx >= lines.length) return;

    const updated = [...lines];
    const temp = updated[index];
    updated[index] = updated[newIdx];
    updated[newIdx] = temp;
    setLines(updated);
    setStatus('idle');
  };

  const handleVerify = () => {
    const isCorrect = lines.every((item, idx) => item.correctIndex === idx);

    if (isCorrect) {
      setStatus('success');
      setFeedback('Brilliant! All statements are in logical Python execution order.');
      confetti({ particleCount: 50, spread: 60 });
      gameService.submitGameScore('arrange_loops', 50, 50);
    } else {
      setStatus('error');
      setFeedback('Order mismatch. Remember: lists and accumulators must be initialized before the for loop header!');
    }
  };

  const handleReset = () => {
    setLines([
      TARGET_LINES[3],
      TARGET_LINES[0],
      TARGET_LINES[4],
      TARGET_LINES[1],
      TARGET_LINES[2],
    ]);
    setStatus('idle');
    setFeedback('');
  };

  return (
    <div className="space-y-4">
      <div>
        <h4 className="text-xs font-bold text-[#20242B] uppercase tracking-wider mb-1">
          Puzzle: Arrange Python Loop Statements
        </h4>
        <p className="text-xs text-[#737B88]">
          Reorder the scrambled lines using the accessible <span className="font-semibold text-[#20242B]">Up / Down</span> buttons to form a runnable Python program that calculates the average score.
        </p>
      </div>

      <div className="space-y-2">
        {lines.map((line, idx) => (
          <div
            key={line.id}
            className="flex items-center justify-between p-3 bg-white border border-[#E5E7EB] rounded-lg shadow-2xs hover:border-gray-300 transition-colors"
          >
            <div className="flex items-center gap-3">
              <span className="w-5 h-5 rounded-full bg-gray-100 text-gray-500 text-[10px] font-bold flex items-center justify-center">
                {idx + 1}
              </span>
              <code className="text-xs font-mono text-[#20242B] font-medium whitespace-pre">
                {line.text}
              </code>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => moveItem(idx, 'up')}
                disabled={idx === 0}
                aria-label={`Move line ${idx + 1} up`}
                className="p-1 rounded bg-gray-50 text-gray-600 hover:bg-gray-200 disabled:opacity-30 disabled:hover:bg-gray-50 transition-colors"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
              <button
                onClick={() => moveItem(idx, 'down')}
                disabled={idx === lines.length - 1}
                aria-label={`Move line ${idx + 1} down`}
                className="p-1 rounded bg-gray-50 text-gray-600 hover:bg-gray-200 disabled:opacity-30 disabled:hover:bg-gray-50 transition-colors"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {status === 'success' && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {status === 'error' && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="flex items-center justify-between pt-2">
        <Button variant="secondary" size="sm" onClick={handleReset} leftIcon={<RotateCcw className="w-3.5 h-3.5" />}>
          Reset Order
        </Button>
        <Button size="sm" onClick={handleVerify} leftIcon={<Sparkles className="w-3.5 h-3.5" />}>
          Verify Sequence
        </Button>
      </div>
    </div>
  );
};
