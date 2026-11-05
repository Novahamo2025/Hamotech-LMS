import React, { useState } from 'react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { CheckSquare, Plus, Edit3, Trash2, Code2 } from 'lucide-react';
import { MOCK_MCQ_QUESTIONS, MOCK_MCQ_SETS } from '../../data/mockData';

export const ContentAdminQuestionBank: React.FC = () => {
  const [sets] = useState(MOCK_MCQ_SETS);
  const [questions] = useState(MOCK_MCQ_QUESTIONS);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <CheckSquare className="w-5 h-5 text-[#D92332]" />
            <h1 className="text-xl sm:text-2xl font-black text-[#20242B]">
              MCQ Assessment &amp; Exercise Question Bank
            </h1>
          </div>
          <p className="text-xs text-[#737B88]">
            Manage 20 Module Practice Sets, automated test cases, and qualifying examination questions.
          </p>
        </div>

        <Button size="sm" leftIcon={<Plus className="w-4 h-4" />}>
          Add New Question
        </Button>
      </div>

      <div className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#737B88]">
          Sample Questions in Bank (Module 2 Iterations)
        </h3>

        {questions.map((q, idx) => (
          <Card key={q.id} className="p-5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-gray-500">#{idx + 1}</span>
                <Badge
                  size="sm"
                  variant={q.difficulty === 'Easy' ? 'success' : q.difficulty === 'Medium' ? 'warning' : 'danger'}
                >
                  {q.difficulty}
                </Badge>
              </div>

              <div className="flex items-center gap-2">
                <Button size="sm" variant="ghost" className="h-7 px-2">
                  <Edit3 className="w-3.5 h-3.5" />
                </Button>
                <Button size="sm" variant="ghost" className="h-7 px-2 text-red-600 hover:text-red-700">
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>

            <p className="text-xs font-bold text-[#20242B]">{q.question}</p>

            {q.codeSnippet && (
              <pre className="p-3 bg-[#1E1E1E] text-gray-200 rounded-lg font-mono text-[11px] overflow-x-auto">
                {q.codeSnippet}
              </pre>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {q.options.map((opt) => (
                <div
                  key={opt.id}
                  className={`p-2.5 rounded-lg border text-[11px] ${
                    opt.id === q.correctOptionId
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 font-bold'
                      : 'border-gray-200 bg-white text-gray-600'
                  }`}
                >
                  {opt.text} {opt.id === q.correctOptionId && '✓ (Correct)'}
                </div>
              ))}
            </div>

            <div className="p-2.5 bg-gray-50 rounded-lg text-[11px] text-[#737B88] border border-gray-200">
              <strong>Explanation:</strong> {q.explanation}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
