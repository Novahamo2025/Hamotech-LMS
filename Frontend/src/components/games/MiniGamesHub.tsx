import React, { useState } from 'react';
import { Card } from '../common/Card';
import { PredictOutputGame } from './PredictOutputGame';
import { ArrangeLoopGame } from './ArrangeLoopGame';
import { FixSyntaxGame } from './FixSyntaxGame';
import { NumberGuessingGame } from './NumberGuessingGame';
import { DecisionChallengeGame } from './DecisionChallengeGame';
import { Gamepad2, Eye, Shuffle, Bug, Binary, GitBranch } from 'lucide-react';
import { cn } from '../../utils/cn';

export const MiniGamesHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'predict' | 'arrange' | 'syntax' | 'guess' | 'decision'>('predict');

  const tabs = [
    { id: 'predict', label: 'Predict Output', icon: Eye, color: 'text-blue-600' },
    { id: 'arrange', label: 'Arrange Statements', icon: Shuffle, color: 'text-amber-600' },
    { id: 'syntax', label: 'Fix Syntax Errors', icon: Bug, color: 'text-rose-600' },
    { id: 'guess', label: 'Number Guessing', icon: Binary, color: 'text-purple-600' },
    { id: 'decision', label: 'If/Else Decisions', icon: GitBranch, color: 'text-emerald-600' },
  ];

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-center gap-2.5 pb-4 border-b border-gray-100">
        <div className="p-2 rounded-lg bg-red-50 text-[#D92332]">
          <Gamepad2 className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-[#20242B]">Educational Mini Coding Games</h3>
          <p className="text-xs text-[#737B88]">
            Interactive puzzle challenges to reinforce algorithmic retention and syntax reflexes.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto py-3 border-b border-gray-100 scrollbar-none">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all',
                isActive
                  ? 'bg-[#D92332] text-white shadow-2xs font-bold'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              )}
            >
              <Icon className={cn('w-3.5 h-3.5', isActive ? 'text-white' : tab.color)} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Game Display */}
      <div className="pt-4">
        {activeTab === 'predict' && <PredictOutputGame />}
        {activeTab === 'arrange' && <ArrangeLoopGame />}
        {activeTab === 'syntax' && <FixSyntaxGame />}
        {activeTab === 'guess' && <NumberGuessingGame />}
        {activeTab === 'decision' && <DecisionChallengeGame />}
      </div>
    </Card>
  );
};
