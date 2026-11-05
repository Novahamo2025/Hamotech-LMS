import React, { useState } from 'react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Sparkles, RotateCcw, ArrowUpCircle, ArrowDownCircle, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { gameService } from '../../services/gameService';

export const NumberGuessingGame: React.FC = () => {
  const [targetNumber] = useState<number>(() => Math.floor(Math.random() * 50) + 1);
  const [guess, setGuess] = useState<string>('');
  const [attempts, setAttempts] = useState<{ guess: number; hint: 'high' | 'low' | 'correct' }[]>([]);
  const [isWon, setIsWon] = useState(false);

  const handleGuess = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(guess, 10);
    if (isNaN(val) || val < 1 || val > 50) return;

    if (val === targetNumber) {
      setAttempts((prev) => [{ guess: val, hint: 'correct' }, ...prev]);
      setIsWon(true);
      confetti({ particleCount: 60, spread: 70 });
      gameService.submitGameScore('number_guessing', Math.max(10, 50 - attempts.length * 5), 50);
    } else if (val > targetNumber) {
      setAttempts((prev) => [{ guess: val, hint: 'high' }, ...prev]);
    } else {
      setAttempts((prev) => [{ guess: val, hint: 'low' }, ...prev]);
    }
    setGuess('');
  };

  const handleRestart = () => {
    window.location.reload();
  };

  return (
    <div className="space-y-4">
      <div>
        <h4 className="text-xs font-bold text-[#20242B] uppercase tracking-wider mb-1">
          Binary Search Simulation: Guess Secret Number (1 - 50)
        </h4>
        <p className="text-xs text-[#737B88]">
          Apply algorithmic thinking: with binary search, you should be able to guess the number in at most <strong className="text-[#20242B]">6 attempts</strong> ($O(\log n)$).
        </p>
      </div>

      {!isWon ? (
        <form onSubmit={handleGuess} className="flex gap-2">
          <input
            type="number"
            min="1"
            max="50"
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            placeholder="Enter a number (1-50)"
            className="flex-1 rounded-lg border border-[#E5E7EB] px-3.5 py-2 text-xs font-mono text-[#20242B] focus:border-[#D92332] focus:ring-1 focus:ring-[#D92332]"
            autoFocus
          />
          <Button type="submit" size="sm">
            Submit Guess
          </Button>
        </form>
      ) : (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-2">
          <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
          <h4 className="text-sm font-bold text-emerald-900">
            Target {targetNumber} Found in {attempts.length} attempts!
          </h4>
          <p className="text-xs text-emerald-700">
            Notice how each high/low clue eliminated half of the search space.
          </p>
          <Button size="sm" variant="secondary" onClick={handleRestart} leftIcon={<RotateCcw className="w-3.5 h-3.5" />}>
            Play With New Number
          </Button>
        </div>
      )}

      {/* History */}
      {attempts.length > 0 && (
        <div className="space-y-1.5 pt-2">
          <p className="text-[11px] font-bold text-[#737B88] uppercase tracking-wider">
            Guess History ({attempts.length} tries):
          </p>
          <div className="max-h-40 overflow-y-auto space-y-1">
            {attempts.map((att, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-2 rounded bg-white border border-gray-200 text-xs"
              >
                <span className="font-mono font-bold text-[#20242B]">Guess: {att.guess}</span>
                {att.hint === 'correct' && (
                  <span className="text-emerald-700 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Correct!
                  </span>
                )}
                {att.hint === 'high' && (
                  <span className="text-amber-700 font-medium flex items-center gap-1">
                    <ArrowDownCircle className="w-3.5 h-3.5" /> Too High (Go Lower)
                  </span>
                )}
                {att.hint === 'low' && (
                  <span className="text-blue-700 font-medium flex items-center gap-1">
                    <ArrowUpCircle className="w-3.5 h-3.5" /> Too Low (Go Higher)
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
