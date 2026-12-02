import React, { useEffect, useState } from 'react';
import { QuizQuestionDraft } from '../../services/adminService';
import {
  Plus,
  Trash2,
  CheckCircle2,
  Code2,
  Save,
  X,
  Check,
  HelpCircle,
} from 'lucide-react';
import { cn } from '../../utils/cn';

interface ModuleQuizBuilderProps {
  moduleName?: string;
  moduleId?: number | null;
  topicId?: number | null;
  questions: QuizQuestionDraft[];
  onChange: (updated: QuizQuestionDraft[]) => void;
  onSaveQuiz?: () => void;
  saving?: boolean;
}

const createBlankQuestion = (topicId?: number | null): QuizQuestionDraft => ({
  topic_id: topicId ?? null,
  question_text: '',
  code_snippet: '',
  options: ['', '', '', ''],
  correct_index: 0,
  explanation: '',
  difficulty: 'medium',
});

export const ModuleQuizBuilder: React.FC<ModuleQuizBuilderProps> = ({
  moduleName = 'Current Module',
  topicId,
  questions,
  onChange,
  onSaveQuiz,
  saving = false,
}) => {
  // Track which questions have optional code snippet expanded
  const [showCodeFor, setShowCodeFor] = useState<Record<number, boolean>>({});

  // Always show at least Question 1 ready in form style (like Google Forms)
  useEffect(() => {
    if (questions.length === 0) {
      onChange([createBlankQuestion(topicId)]);
    }
  }, [questions.length, topicId]);

  const formQuestions = questions.length > 0 ? questions : [createBlankQuestion(topicId)];

  const handleAddQuestion = () => {
    onChange([...formQuestions, createBlankQuestion(topicId)]);
  };

  const handleRemoveQuestion = (index: number) => {
    if (formQuestions.length <= 1) {
      // Keep Question 1 card, just clear it
      onChange([createBlankQuestion(topicId)]);
      return;
    }
    onChange(formQuestions.filter((_, i) => i !== index));
  };

  const handleUpdateQuestion = (index: number, patch: Partial<QuizQuestionDraft>) => {
    const next = [...formQuestions];
    next[index] = { ...next[index], ...patch };
    onChange(next);
  };

  const handleOptionChange = (qIdx: number, optIdx: number, value: string) => {
    const next = [...formQuestions];
    const opts = [...(next[qIdx].options || ['', '', '', ''])];
    opts[optIdx] = value;
    next[qIdx] = { ...next[qIdx], options: opts };
    onChange(next);
  };

  const handleAddOption = (qIdx: number) => {
    const next = [...formQuestions];
    const opts = [...(next[qIdx].options || ['', ''])];
    if (opts.length < 6) {
      opts.push('');
      next[qIdx] = { ...next[qIdx], options: opts };
      onChange(next);
    }
  };

  const handleRemoveOption = (qIdx: number, optIdx: number) => {
    const next = [...formQuestions];
    const opts = [...(next[qIdx].options || [])];
    if (opts.length <= 2) return;
    opts.splice(optIdx, 1);
    let correct = next[qIdx].correct_index ?? 0;
    if (correct === optIdx) correct = 0;
    else if (correct > optIdx) correct -= 1;
    next[qIdx] = { ...next[qIdx], options: opts, correct_index: correct };
    onChange(next);
  };

  const filledCount = formQuestions.filter((q) => q.question_text.trim().length > 0).length;

  return (
    <div className="max-w-4xl mx-auto space-y-5 text-xs">
      {/* Form Title Card (Google Forms style top accent bar) */}
      <div className="bg-white rounded-2xl border border-gray-200 border-t-4 border-t-[#E52320] p-5 sm:p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-[#E52320]" />
            <h3 className="text-base font-black text-[#111827]">
              {moduleName} — Quiz Form
            </h3>
          </div>
          <p className="text-xs text-gray-500">
            Create questions, add answer options, and select the correct answer below. Students take this quiz at the end of the module.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[11px] font-bold bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg">
            {filledCount} Question{filledCount === 1 ? '' : 's'} Ready
          </span>
          {onSaveQuiz && (
            <button
              type="button"
              onClick={onSaveQuiz}
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-[#E52320] hover:bg-[#C51D1A] text-white font-bold flex items-center gap-1.5 cursor-pointer shadow-xs transition disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Quiz'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Form Question Cards */}
      <div className="space-y-4">
        {formQuestions.map((q, qIdx) => {
          const opts = q.options && q.options.length >= 2 ? q.options : ['', '', '', ''];
          const hasCode = Boolean(showCodeFor[qIdx] || (q.code_snippet && q.code_snippet.trim().length > 0));

          return (
            <div
              key={qIdx}
              className="bg-white rounded-2xl border border-gray-200 border-l-4 border-l-[#E52320] p-5 sm:p-6 shadow-2xs space-y-4 transition hover:shadow-sm"
            >
              {/* Question Header Row */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-[#111827] text-white font-bold text-xs">
                    Question {qIdx + 1}
                  </span>
                  {q.topic_name && (
                    <span className="text-[11px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-medium">
                      {q.topic_name}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCodeFor((prev) => ({ ...prev, [qIdx]: !hasCode }))}
                    className={cn(
                      'px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 border transition cursor-pointer',
                      hasCode
                        ? 'bg-gray-900 text-white border-gray-900'
                        : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                    )}
                    title="Toggle code snippet block for this question"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>{hasCode ? 'Hide Code' : '+ Code Snippet'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRemoveQuestion(qIdx)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                    title={formQuestions.length <= 1 ? 'Clear Question 1' : `Delete Question ${qIdx + 1}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Question Input */}
              <div>
                <input
                  type="text"
                  placeholder={`Enter Question ${qIdx + 1}...`}
                  value={q.question_text}
                  onChange={(e) => handleUpdateQuestion(qIdx, { question_text: e.target.value })}
                  className="w-full px-4 py-3 bg-[#F9FAFB] border-b-2 border-gray-200 focus:border-[#E52320] rounded-t-xl text-sm font-semibold text-gray-900 focus:outline-none focus:bg-white transition"
                />
              </div>

              {/* Optional Code Snippet */}
              {hasCode && (
                <div>
                  <textarea
                    rows={3}
                    placeholder="# Optional Python code snippet for this question..."
                    value={q.code_snippet || ''}
                    onChange={(e) => handleUpdateQuestion(qIdx, { code_snippet: e.target.value })}
                    className="w-full font-mono px-4 py-2.5 bg-[#1E293B] text-[#E2E8F0] rounded-xl text-xs focus:outline-none"
                  />
                </div>
              )}

              {/* Options List (Form Radio Style) */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                    Options (Click circle to set Correct Answer)
                  </span>
                </div>

                <div className="space-y-2">
                  {opts.map((optVal, optIdx) => {
                    const isCorrect = (q.correct_index ?? 0) === optIdx;
                    return (
                      <div key={optIdx} className="flex items-center gap-2.5 group">
                        {/* Radio Circle to mark correct answer */}
                        <button
                          type="button"
                          onClick={() => handleUpdateQuestion(qIdx, { correct_index: optIdx })}
                          className={cn(
                            'w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 cursor-pointer transition',
                            isCorrect
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-gray-300 bg-white hover:border-emerald-500'
                          )}
                          title={`Set Option ${optIdx + 1} as Correct Answer`}
                        >
                          {isCorrect && <Check className="w-3 h-3 stroke-[3]" />}
                        </button>

                        <input
                          type="text"
                          placeholder={`Option ${optIdx + 1}`}
                          value={optVal}
                          onChange={(e) => handleOptionChange(qIdx, optIdx, e.target.value)}
                          className={cn(
                            'flex-1 px-3.5 py-2 border rounded-xl text-xs font-medium transition focus:outline-none',
                            isCorrect
                              ? 'bg-emerald-50/50 border-emerald-300 text-gray-900 font-semibold focus:border-emerald-500'
                              : 'bg-white border-gray-200 text-gray-800 focus:border-[#E52320]'
                          )}
                        />

                        {isCorrect && (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full shrink-0 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            Answer
                          </span>
                        )}

                        {opts.length > 2 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveOption(qIdx, optIdx)}
                            className="p-1 text-gray-400 hover:text-red-500 opacity-60 group-hover:opacity-100 cursor-pointer"
                            title="Remove option"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {opts.length < 6 && (
                  <button
                    type="button"
                    onClick={() => handleAddOption(qIdx)}
                    className="ml-7 text-xs font-bold text-[#E52320] hover:underline flex items-center gap-1 pt-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Option</span>
                  </button>
                )}
              </div>

              {/* Answer Key & Explanation Footer Row */}
              <div className="pt-3 border-t border-gray-100 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                <div className="md:col-span-5 flex items-center gap-2">
                  <label className="text-xs font-bold text-emerald-700 whitespace-nowrap flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Correct Answer:
                  </label>
                  <select
                    value={q.correct_index ?? 0}
                    onChange={(e) => handleUpdateQuestion(qIdx, { correct_index: Number(e.target.value) })}
                    className="flex-1 px-3 py-1.5 bg-emerald-50 border border-emerald-300 rounded-lg text-xs font-bold text-emerald-900 focus:outline-none cursor-pointer"
                  >
                    {opts.map((optVal, optIdx) => (
                      <option key={optIdx} value={optIdx}>
                        Option {optIdx + 1}{optVal.trim() ? `: ${optVal.trim().slice(0, 28)}` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-7">
                  <input
                    type="text"
                    placeholder="Answer explanation for students (optional)..."
                    value={q.explanation || ''}
                    onChange={(e) => handleUpdateQuestion(qIdx, { explanation: e.target.value })}
                    className="w-full px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-700 focus:outline-none focus:border-[#E52320]"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Action Bar: + Add Question & Save Quiz */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={handleAddQuestion}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-white border-2 border-dashed border-gray-300 hover:border-[#E52320] text-gray-700 hover:text-[#E52320] text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Question</span>
        </button>

        {onSaveQuiz && (
          <button
            type="button"
            onClick={onSaveQuiz}
            disabled={saving}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-black shadow-sm flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving Quiz...' : 'Save & Publish Quiz to Students'}</span>
          </button>
        )}
      </div>
    </div>
  );
};
