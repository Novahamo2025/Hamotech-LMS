import React, { useEffect, useState } from 'react';
import { doubtService } from '../../services/doubtService';
import { DoubtItem } from '../../types';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Modal } from '../../components/common/Modal';
import { Spinner } from '../../components/common/Spinner';
import { 
  HelpCircle, 
  Send, 
  RotateCcw, 
  CheckCircle2, 
  Clock, 
  Code2, 
  User, 
  Sparkles,
  Plus
} from 'lucide-react';

export const DoubtSupportPage: React.FC = () => {
  const [doubts, setDoubts] = useState<DoubtItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [showAskModal, setShowAskModal] = useState<boolean>(false);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'OPEN' | 'RESOLVED'>('ALL');

  // New doubt state
  const [newTopicTitle, setNewTopicTitle] = useState<string>('For Loops, Range & Iterables');
  const [newQuestion, setNewQuestion] = useState<string>('');
  const [newCodeSnippet, setNewCodeSnippet] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Quick reply state
  const [replyText, setReplyText] = useState<Record<string, string>>({});

  useEffect(() => {
    async function fetchDoubts() {
      setIsLoading(true);
      try {
        const data = await doubtService.getDoubts();
        setDoubts(data);
      } finally {
        setIsLoading(false);
      }
    }
    fetchDoubts();
  }, []);

  const handleAskDoubt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim()) return;

    setIsSubmitting(true);
    try {
      const created = await doubtService.askDoubt({
        topicId: 'top_11',
        topicTitle: newTopicTitle,
        question: newQuestion,
        codeSnippet: newCodeSnippet.trim() ? newCodeSnippet : undefined,
      });
      setDoubts([created, ...doubts]);
      setShowAskModal(false);
      setNewQuestion('');
      setNewCodeSnippet('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendStudentReply = async (doubtId: string) => {
    const text = replyText[doubtId];
    if (!text || !text.trim()) return;

    const updated = await doubtService.replyDoubt(doubtId, text, 'Arun Kumar', 'student');
    setDoubts((prev) => prev.map((d) => (d.id === doubtId ? { ...updated } : d)));
    setReplyText((prev) => ({ ...prev, [doubtId]: '' }));
  };

  const handleReopenDoubt = async (doubtId: string) => {
    const updated = await doubtService.reopenDoubt(doubtId);
    setDoubts((prev) => prev.map((d) => (d.id === doubtId ? { ...updated } : d)));
  };

  if (isLoading) {
    return <Spinner size="lg" text="Loading Doubt Support Threads..." />;
  }

  const filteredDoubts = doubts.filter((d) => {
    if (statusFilter === 'ALL') return true;
    return d.status === statusFilter;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#D92332]" />
            <h1 className="text-xl sm:text-2xl font-black text-[#20242B] tracking-tight">
              Mentor Doubt Support & Code Assistance
            </h1>
          </div>
          <p className="text-xs text-[#737B88] mt-1 max-w-2xl leading-relaxed">
            Stuck on a syntax error, algorithm edge-case, or test failure? Ask your assigned 
            HAMOTECH faculty mentor directly with code context.
          </p>
        </div>

        <Button onClick={() => setShowAskModal(true)} leftIcon={<Plus className="w-4 h-4" />}>
          Ask New Doubt
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        {(['ALL', 'OPEN', 'RESOLVED'] as const).map((filter) => (
          <button
            key={filter}
            onClick={() => setStatusFilter(filter)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              statusFilter === filter
                ? 'bg-[#D92332] text-white shadow-2xs font-bold'
                : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
            }`}
          >
            {filter === 'ALL' ? 'All Doubts' : filter === 'OPEN' ? 'Waiting for Mentor' : 'Resolved'}
          </button>
        ))}
      </div>

      {/* Doubts Thread List */}
      <div className="space-y-5">
        {filteredDoubts.length === 0 ? (
          <Card className="p-8 text-center text-xs text-gray-500">
            No doubts match the selected status filter.
          </Card>
        ) : (
          filteredDoubts.map((d) => {
          const isOpen = d.status === 'OPEN';
          return (
            <Card key={d.id} className="p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      isOpen ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    }`}
                  >
                    {isOpen ? 'WAITING FOR MENTOR' : 'RESOLVED'}
                  </span>
                  <span className="text-xs font-semibold text-[#20242B]">
                    Topic: {d.topicTitle}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{new Date(d.createdAt).toLocaleString()}</span>
                  {!isOpen && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleReopenDoubt(d.id)}
                      className="text-xs text-gray-500 hover:text-[#D92332] h-7 px-2"
                      leftIcon={<RotateCcw className="w-3 h-3" />}
                    >
                      Reopen Doubt
                    </Button>
                  )}
                </div>
              </div>

              {/* Question Body */}
              <div className="space-y-2">
                <p className="text-sm font-semibold text-[#20242B] leading-relaxed">
                  {d.question}
                </p>

                {d.codeSnippet && (
                  <div className="bg-[#1E1E1E] text-gray-200 p-3.5 rounded-xl font-mono text-xs overflow-x-auto border border-gray-800">
                    <pre>{d.codeSnippet}</pre>
                  </div>
                )}
              </div>

              {/* Replies Thread */}
              {d.replies.length > 0 && (
                <div className="space-y-3 pt-3 border-t border-gray-100 pl-3 sm:pl-6 border-l-2 border-red-100">
                  {d.replies.map((r) => {
                    const isTrainer = r.authorRole === 'trainer';
                    return (
                      <div
                        key={r.id}
                        className={`p-3.5 rounded-xl text-xs space-y-1.5 ${
                          isTrainer ? 'bg-red-50/60 border border-red-100' : 'bg-gray-50 border border-gray-200'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#20242B]">{r.authorName}</span>
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.2 rounded uppercase ${
                                isTrainer ? 'bg-[#D92332] text-white' : 'bg-gray-200 text-gray-700'
                              }`}
                            >
                              {r.authorRole}
                            </span>
                          </div>
                          <span className="text-[10px] text-gray-400">
                            {new Date(r.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-[#20242B] leading-relaxed">{r.message}</p>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Reply Box */}
              <div className="pt-2 flex gap-2">
                <input
                  type="text"
                  placeholder="Type a follow-up clarification message..."
                  value={replyText[d.id] || ''}
                  onChange={(e) => setReplyText({ ...replyText, [d.id]: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendStudentReply(d.id);
                  }}
                  className="flex-1 rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs text-[#20242B] focus:border-[#D92332] focus:ring-1 focus:ring-[#D92332]"
                />
                <Button
                  size="sm"
                  onClick={() => handleSendStudentReply(d.id)}
                  leftIcon={<Send className="w-3.5 h-3.5" />}
                >
                  Reply
                </Button>
              </div>
            </Card>
          );
        }))}
      </div>

      {/* Ask Doubt Modal */}
      <Modal
        isOpen={showAskModal}
        onClose={() => setShowAskModal(false)}
        title="Ask a Doubt to Your Mentor"
        description="Include code excerpts to help faculty diagnose your problem faster."
        maxWidth="lg"
      >
        <form onSubmit={handleAskDoubt} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="font-semibold text-[#20242B]">Curriculum Topic</label>
            <select
              value={newTopicTitle}
              onChange={(e) => setNewTopicTitle(e.target.value)}
              className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs text-[#20242B]"
            >
              <option value="For Loops, Range & Iterables">For Loops, Range & Iterables (Module 2)</option>
              <option value="Conditional Branching: if, elif, else">Conditional Branching: if, elif, else (Module 2)</option>
              <option value="While Loops and Sentinel Conditions">While Loops and Sentinel Conditions (Module 2)</option>
              <option value="Defining Functions & Scope (LEGB)">Defining Functions & Scope (LEGB) (Module 2)</option>
              <option value="Retail Inventory Project CLI">Retail Inventory Project CLI (Module 2)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-[#20242B]">
              Question / Problem Description <span className="text-[#D92332]">*</span>
            </label>
            <textarea
              required
              rows={3}
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              placeholder="Explain where you are stuck, expected output vs actual output..."
              className="w-full rounded-lg border border-[#E5E7EB] p-3 text-xs text-[#20242B] focus:border-[#D92332] focus:ring-1 focus:ring-[#D92332]"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-[#20242B]">Relevant Code Excerpt (Optional)</label>
            <textarea
              rows={4}
              value={newCodeSnippet}
              onChange={(e) => setNewCodeSnippet(e.target.value)}
              placeholder="# Paste your Python code snippet here..."
              className="w-full rounded-lg border border-[#E5E7EB] p-3 text-xs font-mono text-[#20242B] bg-gray-50 focus:border-[#D92332] focus:ring-1 focus:ring-[#D92332]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
            <Button variant="secondary" size="sm" type="button" onClick={() => setShowAskModal(false)}>
              Cancel
            </Button>
            <Button size="sm" type="submit" isLoading={isSubmitting} leftIcon={<Send className="w-3.5 h-3.5" />}>
              Submit Doubt
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
