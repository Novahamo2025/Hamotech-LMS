import React, { useState } from 'react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { doubtService } from '../../services/doubtService';
import { MOCK_DOUBTS } from '../../data/mockData';
import { HelpCircle, Send, CheckCircle2, Clock, Check } from 'lucide-react';

export const TrainerDoubtsQueue: React.FC = () => {
  const [doubts, setDoubts] = useState(MOCK_DOUBTS);
  const [replyInput, setReplyInput] = useState<Record<string, string>>({});
  const [resolvedSuccess, setResolvedSuccess] = useState<Record<string, boolean>>({});

  const handleTrainerReply = async (doubtId: string) => {
    const text = replyInput[doubtId];
    if (!text || !text.trim()) return;

    const updated = await doubtService.replyDoubt(
      doubtId,
      text,
      'Dr. Suresh Varma (Lead Faculty)',
      'trainer'
    );

    setDoubts((prev) =>
      prev.map((d) => (d.id === doubtId ? { ...updated, status: 'RESOLVED' } : d))
    );
    setReplyInput((prev) => ({ ...prev, [doubtId]: '' }));
    setResolvedSuccess((prev) => ({ ...prev, [doubtId]: true }));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-2xs">
        <div className="flex items-center gap-2 mb-1">
          <HelpCircle className="w-5 h-5 text-[#D92332]" />
          <h1 className="text-xl sm:text-2xl font-black text-[#20242B]">
            Mentor Doubts Queue & Live Guidance
          </h1>
        </div>
        <p className="text-xs text-[#737B88]">
          Review code snippets, clarify syntax misconceptions, and provide architectural solutions to assigned batch students.
        </p>
      </div>

      <div className="space-y-4">
        {doubts.map((d) => (
          <Card key={d.id} className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-[#20242B]">{d.studentName}</span>
                <span className="text-xs text-gray-400">&bull;</span>
                <span className="text-xs font-semibold text-[#D92332]">Topic: {d.topicTitle}</span>
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  d.status === 'OPEN' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {d.status}
              </span>
            </div>

            <p className="text-xs text-[#20242B] font-medium leading-relaxed">{d.question}</p>

            {d.codeSnippet && (
              <div className="p-3 bg-[#1E1E1E] text-gray-200 rounded-xl font-mono text-xs overflow-x-auto border border-gray-800">
                <pre>{d.codeSnippet}</pre>
              </div>
            )}

            {/* Conversation History */}
            {d.replies.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-gray-100">
                {d.replies.map((r) => (
                  <div
                    key={r.id}
                    className={`p-3 rounded-lg text-xs space-y-1 ${
                      r.authorRole === 'trainer' ? 'bg-red-50/70 border border-red-100' : 'bg-gray-50 border border-gray-200'
                    }`}
                  >
                    <div className="flex justify-between font-bold text-[11px]">
                      <span>{r.authorName} ({r.authorRole})</span>
                      <span className="text-gray-400 font-normal">{new Date(r.createdAt).toLocaleTimeString()}</span>
                    </div>
                    <p className="text-[#20242B]">{r.message}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Faculty Response Input */}
            <div className="pt-2 flex gap-2">
              <input
                type="text"
                placeholder="Type mentor explanation or syntax fix..."
                value={replyInput[d.id] || ''}
                onChange={(e) => setReplyInput({ ...replyInput, [d.id]: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleTrainerReply(d.id);
                }}
                className="flex-1 rounded-lg border border-[#E5E7EB] px-3.5 py-2 text-xs text-[#20242B] focus:border-[#D92332] focus:ring-1 focus:ring-[#D92332]"
              />
              <Button
                size="sm"
                onClick={() => handleTrainerReply(d.id)}
                leftIcon={<Send className="w-3.5 h-3.5" />}
              >
                Reply &amp; Resolve
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
