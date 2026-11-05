import React from 'react';
import { MiniGamesHub } from '../../components/games/MiniGamesHub';
import { Gamepad2, Award, Sparkles, Brain } from 'lucide-react';

export const CodingGamesPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Gamepad2 className="w-5 h-5 text-[#D92332]" />
            <h1 className="text-xl sm:text-2xl font-black text-[#20242B] tracking-tight">
              Educational Mini Coding Games
            </h1>
          </div>
          <p className="text-xs text-[#737B88] mt-1 max-w-2xl leading-relaxed">
            Gamified learning experiences engineered to build fast code-reading comprehension, 
            debugging instincts, and syntax muscle memory. Accessible via keyboard and mouse.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-purple-50 p-3 rounded-xl border border-purple-100 text-xs">
          <Brain className="w-5 h-5 text-purple-600" />
          <div>
            <span className="font-bold text-purple-900 block">5 Active Mini Games</span>
            <span className="text-[10px] text-purple-700">Predict &bull; Arrange &bull; Fix &bull; Guess &bull; Decide</span>
          </div>
        </div>
      </div>

      <MiniGamesHub />
    </div>
  );
};
