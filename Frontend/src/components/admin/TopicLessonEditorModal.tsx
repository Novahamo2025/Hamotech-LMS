import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  Edit3,
  Save,
  CheckCircle2,
  Code2,
  Terminal,
  Type,
  FileText,
  Image as ImageIcon,
  Table as TableIcon,
  AlertCircle,
  Sparkles,
  HelpCircle,
  Layers,
  ChevronDown,
  ChevronUp,
  Loader2,
  Send,
  BookOpen,
} from 'lucide-react';
import {
  ContentBlock,
  ContentBlockType,
  HeadingBlock,
  SubheadingBlock,
  ParagraphBlock,
  CodeBlock,
  OutputBlock,
  ImageBlock,
  TableBlock,
  NoteBlock,
  PracticeBlock,
  createDefaultBlock,
} from '../../types/lesson';
import { lessonContentService } from '../../services/lessonContentService';

export interface TopicLessonEditorModalProps {
  topicId: number | string | null;
  topicName?: string;
  courseTitle?: string;
  courseId?: number | string;
  moduleName?: string;
  moduleNumber?: number;
  isOpen: boolean;
  onClose: () => void;
  onSaved?: () => void;
}

export const TopicLessonEditorModal: React.FC<TopicLessonEditorModalProps> = ({
  topicId,
  topicName = 'Topic Lesson',
  courseTitle = 'Course Curriculum',
  courseId,
  moduleName = 'Module',
  moduleNumber = 1,
  isOpen,
  onClose,
  onSaved,
}) => {
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [lessonTitle, setLessonTitle] = useState<string>('');
  const [contentStatus, setContentStatus] = useState<'draft' | 'published' | 'skeleton'>('published');
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);
  const [isPreviewMode, setIsPreviewMode] = useState<boolean>(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isTranslating, setIsTranslating] = useState<boolean>(false);

  // Practice block solution toggle in preview
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!isOpen || !topicId) return;

    let isMounted = true;
    setLoading(true);
    setFeedbackMsg(null);

    async function loadLesson(tid: number | string) {
      try {
        const data = await lessonContentService.getTopicLesson(tid);
        if (isMounted) {
          setLessonTitle(data.lesson_title || topicName);
          setContentStatus(data.content_status || 'published');
          setBlocks(Array.isArray(data.content_blocks) && data.content_blocks.length > 0
            ? data.content_blocks
            : [
                createDefaultBlock('heading'),
                createDefaultBlock('paragraph'),
                createDefaultBlock('note'),
                createDefaultBlock('code'),
                createDefaultBlock('table'),
                createDefaultBlock('practice'),
              ]
          );
        }
      } catch (err) {
        console.warn('Failed to load topic lesson from backend, using defaults', err);
        if (isMounted) {
          setLessonTitle(topicName);
          setBlocks([
            createDefaultBlock('heading'),
            createDefaultBlock('paragraph'),
            createDefaultBlock('note'),
            createDefaultBlock('code'),
            createDefaultBlock('table'),
            createDefaultBlock('practice'),
          ]);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadLesson(topicId);
    return () => {
      isMounted = false;
    };
  }, [isOpen, topicId, topicName]);

  if (!isOpen || !topicId) return null;

  // Add Block
  const handleAddBlock = (type: ContentBlockType) => {
    const newBlock = createDefaultBlock(type);
    setBlocks((prev) => [...prev, newBlock]);
  };

  // Reorder Blocks
  const handleMoveBlock = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === blocks.length - 1) return;

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    setBlocks((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[targetIndex];
      next[targetIndex] = temp;
      return next;
    });
  };

  // Delete Block
  const handleDeleteBlock = (id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  };

  // Update specific block
  const handleUpdateBlock = (id: string, updates: Partial<ContentBlock>) => {
    setBlocks((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        return { ...b, ...updates } as ContentBlock;
      })
    );
  };

  // Save Lesson
  const handleSave = async (targetStatus: 'draft' | 'published') => {
    if (!topicId) return;
    setSaving(true);
    setFeedbackMsg(null);
    try {
      await lessonContentService.saveTopicLesson(topicId, {
        lesson_title: lessonTitle.trim() || topicName,
        content_status: targetStatus,
        content_blocks: blocks,
      });
      setContentStatus(targetStatus);
      setFeedbackMsg({
        type: 'success',
        text: targetStatus === 'published' ? 'Lesson successfully published for students!' : 'Lesson saved as draft.',
      });
      if (onSaved) onSaved();
      setTimeout(() => setFeedbackMsg(null), 4000);
    } catch (err: any) {
      console.error('Error saving lesson:', err);
      setFeedbackMsg({
        type: 'error',
        text: 'Failed to save lesson content. Check connection and try again.',
      });
    } finally {
      setSaving(false);
    }
  };

  // Table Helpers
  const handleAddTableColumn = (blockId: string, table: TableBlock) => {
    const newHeaders = [...table.headers, `Col ${table.headers.length + 1}`];
    const newRows = table.rows.map((row) => [...row, '']);
    handleUpdateBlock(blockId, { headers: newHeaders, rows: newRows });
  };

  const handleRemoveTableColumn = (blockId: string, table: TableBlock, colIdx: number) => {
    if (table.headers.length <= 1) return;
    const newHeaders = table.headers.filter((_, idx) => idx !== colIdx);
    const newRows = table.rows.map((row) => row.filter((_, idx) => idx !== colIdx));
    handleUpdateBlock(blockId, { headers: newHeaders, rows: newRows });
  };

  const handleAddTableRow = (blockId: string, table: TableBlock) => {
    const emptyRow = new Array(table.headers.length).fill('');
    handleUpdateBlock(blockId, { rows: [...table.rows, emptyRow] });
  };

  const handleRemoveTableRow = (blockId: string, table: TableBlock, rowIdx: number) => {
    if (table.rows.length <= 1) return;
    const newRows = table.rows.filter((_, idx) => idx !== rowIdx);
    handleUpdateBlock(blockId, { rows: newRows });
  };

  const handleTableCellChange = (
    blockId: string,
    table: TableBlock,
    rowIdx: number,
    colIdx: number,
    value: string
  ) => {
    const newRows = table.rows.map((row, r) => {
      if (r !== rowIdx) return row;
      const newRow = [...row];
      newRow[colIdx] = value;
      return newRow;
    });
    handleUpdateBlock(blockId, { rows: newRows });
  };

  const handleTableHeaderChange = (
    blockId: string,
    table: TableBlock,
    colIdx: number,
    value: string
  ) => {
    const newHeaders = [...table.headers];
    newHeaders[colIdx] = value;
    handleUpdateBlock(blockId, { headers: newHeaders });
  };

  const handleAutoTranslate = async () => {
    if (!topicId) return;
    setIsTranslating(true);
    setFeedbackMsg(null);
    try {
      const firstParagraph = blocks.find((b) => b.type === 'paragraph') as any;
      const firstCode = blocks.find((b) => b.type === 'code') as any;
      const firstNote = blocks.find((b) => b.type === 'note') as any;

      await lessonContentService.autoTranslateLesson(topicId, {
        title: lessonTitle || topicName,
        what_and_why: firstParagraph?.text || lessonTitle || topicName,
        syntax_sample: firstCode?.code || '',
        common_mistakes: firstNote?.text || '',
        persist: true,
      });

      setFeedbackMsg({
        type: 'success',
        text: '✨ Multilingual explanations automatically generated and synced for Telugu, Tamil, and Melayu!',
      });
    } catch (err) {
      console.error('Auto translate failed:', err);
      setFeedbackMsg({
        type: 'error',
        text: 'Failed to auto-generate translations. Please verify network connectivity.',
      });
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-5xl h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Top Header */}
        <div className="px-5 py-4 border-b border-gray-200 bg-gray-50/70 flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[11px] font-black uppercase tracking-wider bg-red-100 text-[#E52320]">
                Module {moduleNumber} &middot; {moduleName}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${
                  contentStatus === 'published'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}
              >
                {contentStatus === 'published' ? 'Published' : 'Draft'}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-black text-gray-900 mt-1 truncate">
              Interactive Lesson Builder &middot; {topicName}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Preview Toggle */}
            <button
              type="button"
              onClick={() => setIsPreviewMode(!isPreviewMode)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border ${
                isPreviewMode
                  ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border-gray-300'
              }`}
            >
              <Eye className="w-4 h-4" />
              <span>{isPreviewMode ? 'Back to Editor' : 'Student Preview'}</span>
            </button>

            {/* Auto-Translate Multilingual */}
            <button
              type="button"
              disabled={saving || isTranslating}
              onClick={handleAutoTranslate}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#E52320] hover:bg-[#C51D1A] text-white transition flex items-center gap-1.5 shadow-xs disabled:opacity-50 cursor-pointer"
              title="Auto-generate explanations in Telugu, Tamil, and Melayu"
            >
              {isTranslating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>{isTranslating ? 'Translating...' : '⚡ Auto-Translate (TE, TA, MS)'}</span>
            </button>

            {/* Save as Draft */}
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave('draft')}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-gray-100 hover:bg-gray-200 text-gray-800 transition flex items-center gap-1.5 border border-gray-300 disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Draft</span>
            </button>

            {/* Publish Lesson */}
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave('published')}
              className="px-4 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition flex items-center gap-1.5 shadow-sm disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              <span>Publish Lesson</span>
            </button>

            {/* Close */}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-200 transition"
              title="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Status Notification */}
        {feedbackMsg && (
          <div
            className={`px-5 py-2.5 text-xs font-bold flex items-center justify-between border-b ${
              feedbackMsg.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-red-50 text-red-800 border-red-200'
            }`}
          >
            <span>{feedbackMsg.text}</span>
            <button onClick={() => setFeedbackMsg(null)} className="text-gray-500 hover:text-black">
              &times;
            </button>
          </div>
        )}

        {/* Modal Main Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {loading ? (
            <div className="h-64 flex flex-col items-center justify-center gap-3 text-gray-500">
              <Loader2 className="w-8 h-8 animate-spin text-[#E52320]" />
              <p className="text-xs font-semibold">Loading interactive lesson content...</p>
            </div>
          ) : isPreviewMode ? (
            /* STUDENT VIEW PREVIEW (W3SCHOOLS / GEEKSFORGEEKS STYLE) */
            <div className="max-w-3xl mx-auto space-y-8 bg-white p-6 sm:p-8 rounded-2xl border border-gray-200 shadow-xs">
              <div className="border-b border-gray-200 pb-4">
                <span className="text-[11px] font-black uppercase tracking-wider text-[#E52320] bg-red-50 px-2.5 py-1 rounded-md">
                  Module {moduleNumber} &middot; {moduleName}
                </span>
                <h1 className="text-2xl sm:text-3xl font-black text-gray-900 mt-2">
                  {lessonTitle || topicName}
                </h1>
                <p className="text-xs text-gray-500 mt-1">
                  Format: W3Schools &amp; GeeksforGeeks Interactive Tutorial View
                </p>
              </div>

              {blocks.map((block, idx) => {
                switch (block.type) {
                  case 'heading':
                    return block.level === 1 ? (
                      <h2 key={block.id} className="text-xl sm:text-2xl font-black text-gray-900 border-b border-gray-100 pb-2">
                        {block.text}
                      </h2>
                    ) : block.level === 2 ? (
                      <h3 key={block.id} className="text-lg sm:text-xl font-extrabold text-gray-800 pt-2">
                        {block.text}
                      </h3>
                    ) : (
                      <h4 key={block.id} className="text-base sm:text-lg font-bold text-gray-800">
                        {block.text}
                      </h4>
                    );

                  case 'subheading':
                    return (
                      <h4 key={block.id} className="text-base sm:text-lg font-bold text-gray-700">
                        {block.text}
                      </h4>
                    );

                  case 'paragraph':
                    return (
                      <p key={block.id} className="text-sm sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">
                        {block.text}
                      </p>
                    );

                  case 'code':
                    return (
                      <div key={block.id} className="space-y-2 border border-gray-200 rounded-xl overflow-hidden shadow-xs bg-[#1E1E1E]">
                        <div className="px-4 py-2 bg-[#2D2D2D] flex items-center justify-between text-xs font-mono text-gray-300 border-b border-gray-700">
                          <span className="font-bold flex items-center gap-1.5 text-white">
                            <Code2 className="w-3.5 h-3.5 text-emerald-400" />
                            {block.title || 'Python Code Example'}
                          </span>
                          <span className="text-[11px] px-2 py-0.5 rounded bg-gray-700 text-gray-300 uppercase">
                            {block.language || 'python'}
                          </span>
                        </div>
                        <div className="p-4 font-mono text-xs text-gray-100 overflow-x-auto">
                          <pre>{block.code}</pre>
                        </div>
                        {block.expected_output && (
                          <div className="p-3 bg-[#0D1117] border-t border-gray-800 font-mono text-xs">
                            <div className="text-[10px] uppercase font-bold text-emerald-400 pb-1">
                              Expected Output:
                            </div>
                            <pre className="text-emerald-300 whitespace-pre-wrap">{block.expected_output}</pre>
                          </div>
                        )}
                      </div>
                    );

                  case 'output':
                    return (
                      <div key={block.id} className="rounded-xl bg-[#0D1117] border border-gray-800 p-4 font-mono text-xs text-emerald-400 space-y-1">
                        <span className="text-[10px] font-bold uppercase text-gray-400 tracking-wider">
                          {block.title || 'Console Output'}
                        </span>
                        <pre className="whitespace-pre-wrap leading-relaxed">{block.output}</pre>
                      </div>
                    );

                  case 'image':
                    return (
                      <div key={block.id} className="space-y-2 text-center">
                        <img
                          src={block.url}
                          alt={block.alt || 'Lesson Image'}
                          className="rounded-xl border border-gray-200 max-h-96 w-full object-cover mx-auto"
                        />
                        {block.caption && (
                          <p className="text-xs text-gray-500 italic">{block.caption}</p>
                        )}
                      </div>
                    );

                  case 'table':
                    return (
                      <div key={block.id} className="space-y-2">
                        {block.title && (
                          <h4 className="text-xs font-black uppercase tracking-wider text-gray-800">
                            {block.title}
                          </h4>
                        )}
                        <div className="border border-gray-200 rounded-xl overflow-hidden shadow-2xs">
                          <table className="w-full text-xs text-left">
                            <thead className="bg-gray-100 font-black text-gray-800 border-b border-gray-200">
                              <tr>
                                {block.headers.map((h, i) => (
                                  <th key={i} className="p-3">{h}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                              {block.rows.map((row, rIdx) => (
                                <tr key={rIdx} className="hover:bg-gray-50/70">
                                  {row.map((cell, cIdx) => (
                                    <td key={cIdx} className="p-3 text-gray-700">{cell}</td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    );

                  case 'note': {
                    const variantStyles = {
                      info: 'bg-blue-50 border-blue-200 text-blue-900',
                      tip: 'bg-emerald-50 border-emerald-200 text-emerald-900',
                      warning: 'bg-amber-50 border-amber-200 text-amber-900',
                      note: 'bg-purple-50 border-purple-200 text-purple-900',
                    };
                    return (
                      <div
                        key={block.id}
                        className={`p-4 rounded-xl border ${variantStyles[block.variant || 'info']} space-y-1.5`}
                      >
                        <div className="flex items-center gap-2 font-black text-xs uppercase tracking-wider">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <span>{block.title || 'Important Note'}</span>
                        </div>
                        <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-line">
                          {block.text}
                        </p>
                      </div>
                    );
                  }

                  case 'practice':
                    return (
                      <div key={block.id} className="p-5 rounded-2xl border-2 border-emerald-200 bg-emerald-50/30 space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-black text-emerald-900 flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-emerald-600" />
                            {block.title || 'Practice Exercise'}
                          </h4>
                          <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                            Hands-on Lab
                          </span>
                        </div>

                        <p className="text-xs sm:text-sm text-gray-800 font-medium leading-relaxed">
                          {block.prompt}
                        </p>

                        {block.starter_code && (
                          <div className="rounded-xl overflow-hidden bg-[#1E1E1E] p-3 text-xs font-mono text-gray-100 border border-gray-700">
                            <div className="text-[10px] uppercase font-bold text-gray-400 mb-1">Starter Code:</div>
                            <pre>{block.starter_code}</pre>
                          </div>
                        )}

                        <div className="flex items-center gap-2 pt-1">
                          {block.hint && (
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedHints((prev) => ({ ...prev, [block.id]: !prev[block.id] }))
                              }
                              className="text-xs font-bold text-amber-700 bg-amber-100 hover:bg-amber-200 px-3 py-1.5 rounded-lg transition"
                            >
                              {revealedHints[block.id] ? 'Hide Hint' : '💡 Show Hint'}
                            </button>
                          )}

                          {block.solution_code && (
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedSolutions((prev) => ({ ...prev, [block.id]: !prev[block.id] }))
                              }
                              className="text-xs font-bold text-emerald-700 bg-emerald-100 hover:bg-emerald-200 px-3 py-1.5 rounded-lg transition"
                            >
                              {revealedSolutions[block.id] ? 'Hide Solution' : '✓ Show Solution'}
                            </button>
                          )}
                        </div>

                        {revealedHints[block.id] && block.hint && (
                          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900">
                            <strong>Hint:</strong> {block.hint}
                          </div>
                        )}

                        {revealedSolutions[block.id] && block.solution_code && (
                          <div className="space-y-2 p-3 bg-white border border-emerald-300 rounded-xl shadow-xs">
                            <div className="text-xs font-bold text-emerald-800">Solution Code:</div>
                            <pre className="p-3 bg-[#1E1E1E] text-emerald-300 text-xs font-mono rounded-lg overflow-x-auto">
                              {block.solution_code}
                            </pre>
                            {block.explanation && (
                              <p className="text-xs text-gray-600 pt-1">
                                <strong>Explanation:</strong> {block.explanation}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );

                  default:
                    return null;
                }
              })}
            </div>
          ) : (
            /* ADMIN EDITOR MODE (MODULAR BLOCKS) */
            <div className="space-y-6">
              {/* Lesson Title Input */}
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs space-y-2">
                <label className="block text-xs font-black uppercase tracking-wider text-gray-700">
                  Lesson Title
                </label>
                <input
                  type="text"
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  placeholder="e.g. 1.1 Introduction to Python & Architecture"
                  className="w-full text-base font-bold text-gray-900 border border-gray-300 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#E52320]/20 focus:border-[#E52320]"
                />
              </div>

              {/* Add Block Toolbar */}
              <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 space-y-2">
                <div className="text-xs font-black uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-[#E52320]" />
                  <span>Add Modular Learning Content Block</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleAddBlock('heading')}
                    className="px-3 py-1.5 rounded-lg bg-white hover:bg-gray-100 border border-gray-200 text-xs font-bold text-gray-800 flex items-center gap-1.5 shadow-2xs cursor-pointer"
                  >
                    <Type className="w-3.5 h-3.5 text-blue-600" />
                    <span>+ Heading</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddBlock('subheading')}
                    className="px-3 py-1.5 rounded-lg bg-white hover:bg-gray-100 border border-gray-200 text-xs font-bold text-gray-800 flex items-center gap-1.5 shadow-2xs cursor-pointer"
                  >
                    <Type className="w-3.5 h-3.5 text-indigo-600" />
                    <span>+ Subheading</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddBlock('paragraph')}
                    className="px-3 py-1.5 rounded-lg bg-white hover:bg-gray-100 border border-gray-200 text-xs font-bold text-gray-800 flex items-center gap-1.5 shadow-2xs cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-gray-600" />
                    <span>+ Paragraph</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddBlock('code')}
                    className="px-3 py-1.5 rounded-lg bg-white hover:bg-gray-100 border border-gray-200 text-xs font-bold text-gray-800 flex items-center gap-1.5 shadow-2xs cursor-pointer"
                  >
                    <Code2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>+ Python Code &amp; Output</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddBlock('image')}
                    className="px-3 py-1.5 rounded-lg bg-white hover:bg-gray-100 border border-gray-200 text-xs font-bold text-gray-800 flex items-center gap-1.5 shadow-2xs cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-purple-600" />
                    <span>+ Image</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddBlock('table')}
                    className="px-3 py-1.5 rounded-lg bg-white hover:bg-gray-100 border border-gray-200 text-xs font-bold text-gray-800 flex items-center gap-1.5 shadow-2xs cursor-pointer"
                  >
                    <TableIcon className="w-3.5 h-3.5 text-cyan-600" />
                    <span>+ Table</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddBlock('note')}
                    className="px-3 py-1.5 rounded-lg bg-white hover:bg-gray-100 border border-gray-200 text-xs font-bold text-gray-800 flex items-center gap-1.5 shadow-2xs cursor-pointer"
                  >
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                    <span>+ Important Note</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddBlock('practice')}
                    className="px-3 py-1.5 rounded-lg bg-white hover:bg-gray-100 border border-gray-200 text-xs font-bold text-gray-800 flex items-center gap-1.5 shadow-2xs cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-red-600" />
                    <span>+ Practice Question</span>
                  </button>
                </div>
              </div>

              {/* Block List */}
              <div className="space-y-4">
                {blocks.map((block, idx) => (
                  <div
                    key={block.id}
                    className="bg-white border border-gray-200 rounded-2xl shadow-2xs overflow-hidden transition-all hover:border-gray-300"
                  >
                    {/* Block Card Header */}
                    <div className="px-4 py-2.5 bg-gray-50/80 border-b border-gray-200 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-md bg-gray-200 text-gray-700 text-[10px] font-bold flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <span className="text-xs font-black uppercase tracking-wider text-gray-700">
                          {block.type.toUpperCase()} BLOCK
                        </span>
                      </div>

                      {/* Reorder and Delete Controls */}
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveBlock(idx, 'up')}
                          className="p-1 rounded text-gray-500 hover:text-black hover:bg-gray-200 disabled:opacity-30 cursor-pointer"
                          title="Move up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === blocks.length - 1}
                          onClick={() => handleMoveBlock(idx, 'down')}
                          className="p-1 rounded text-gray-500 hover:text-black hover:bg-gray-200 disabled:opacity-30 cursor-pointer"
                          title="Move down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteBlock(block.id)}
                          className="p-1 rounded text-gray-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Delete section"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Block Card Body */}
                    <div className="p-4 space-y-3">
                      {/* Heading */}
                      {block.type === 'heading' && (
                        <div className="space-y-3">
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-bold text-gray-600">Heading Level:</span>
                            <div className="flex items-center gap-1">
                              {[1, 2, 3].map((lvl) => (
                                <button
                                  key={lvl}
                                  type="button"
                                  onClick={() => handleUpdateBlock(block.id, { level: lvl as 1 | 2 | 3 })}
                                  className={`px-2.5 py-1 text-xs font-bold rounded-lg border ${
                                    block.level === lvl
                                      ? 'bg-blue-600 text-white border-blue-700'
                                      : 'bg-gray-100 text-gray-700 border-gray-200'
                                  }`}
                                >
                                  H{lvl}
                                </button>
                              ))}
                            </div>
                          </div>
                          <input
                            type="text"
                            value={block.text}
                            onChange={(e) => handleUpdateBlock(block.id, { text: e.target.value })}
                            placeholder="Heading Text..."
                            className="w-full text-sm font-bold text-gray-900 border border-gray-300 rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                      )}

                      {/* Subheading */}
                      {block.type === 'subheading' && (
                        <div>
                          <input
                            type="text"
                            value={block.text}
                            onChange={(e) => handleUpdateBlock(block.id, { text: e.target.value })}
                            placeholder="Subheading Text..."
                            className="w-full text-sm font-bold text-gray-800 border border-gray-300 rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        </div>
                      )}

                      {/* Paragraph */}
                      {block.type === 'paragraph' && (
                        <div>
                          <textarea
                            rows={3}
                            value={block.text}
                            onChange={(e) => handleUpdateBlock(block.id, { text: e.target.value })}
                            placeholder="Write readable explanations, concepts, and details..."
                            className="w-full text-xs sm:text-sm text-gray-800 border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-gray-400 font-normal leading-relaxed"
                          />
                        </div>
                      )}

                      {/* Code Block with Expected Output */}
                      {block.type === 'code' && (
                        <div className="space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="text-[11px] font-bold text-gray-600 block mb-1">Snippet Title</label>
                              <input
                                type="text"
                                value={block.title || ''}
                                onChange={(e) => handleUpdateBlock(block.id, { title: e.target.value })}
                                placeholder="e.g. Python Variable Assignment"
                                className="w-full text-xs font-medium border border-gray-300 rounded-lg p-2"
                              />
                            </div>
                            <div>
                              <label className="text-[11px] font-bold text-gray-600 block mb-1">Language</label>
                              <select
                                value={block.language || 'python'}
                                onChange={(e) => handleUpdateBlock(block.id, { language: e.target.value })}
                                className="w-full text-xs font-medium border border-gray-300 rounded-lg p-2 bg-white"
                              >
                                <option value="python">Python</option>
                                <option value="javascript">JavaScript</option>
                                <option value="java">Java</option>
                                <option value="sql">SQL</option>
                                <option value="html">HTML</option>
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="text-[11px] font-bold text-gray-600 block mb-1">Executable Code</label>
                            <textarea
                              rows={5}
                              value={block.code}
                              onChange={(e) => handleUpdateBlock(block.id, { code: e.target.value })}
                              placeholder="# Enter executable code here..."
                              className="w-full text-xs font-mono bg-[#1E1E1E] text-gray-100 rounded-xl p-3 border border-gray-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                            />
                          </div>

                          <div>
                            <label className="text-[11px] font-bold text-emerald-700 block mb-1 flex items-center gap-1">
                              <Terminal className="w-3.5 h-3.5" />
                              <span>Expected Console Output</span>
                            </label>
                            <textarea
                              rows={2}
                              value={block.expected_output || ''}
                              onChange={(e) => handleUpdateBlock(block.id, { expected_output: e.target.value })}
                              placeholder="e.g. Hello, Python Learner!"
                              className="w-full text-xs font-mono bg-[#0D1117] text-emerald-400 rounded-xl p-3 border border-gray-800 focus:outline-none"
                            />
                          </div>
                        </div>
                      )}

                      {/* Image Block */}
                      {block.type === 'image' && (
                        <div className="space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="text-[11px] font-bold text-gray-600 block mb-1">Image URL</label>
                              <input
                                type="text"
                                value={block.url}
                                onChange={(e) => handleUpdateBlock(block.id, { url: e.target.value })}
                                placeholder="https://..."
                                className="w-full text-xs border border-gray-300 rounded-lg p-2"
                              />
                            </div>
                            <div>
                              <label className="text-[11px] font-bold text-gray-600 block mb-1">Caption</label>
                              <input
                                type="text"
                                value={block.caption || ''}
                                onChange={(e) => handleUpdateBlock(block.id, { caption: e.target.value })}
                                placeholder="Figure caption..."
                                className="w-full text-xs border border-gray-300 rounded-lg p-2"
                              />
                            </div>
                          </div>
                          {block.url && (
                            <div className="p-2 border border-gray-200 rounded-xl bg-gray-50 flex items-center justify-center">
                              <img src={block.url} alt="Preview" className="max-h-40 rounded-lg object-contain" />
                            </div>
                          )}
                        </div>
                      )}

                      {/* Table Block */}
                      {block.type === 'table' && (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <input
                              type="text"
                              value={block.title || ''}
                              onChange={(e) => handleUpdateBlock(block.id, { title: e.target.value })}
                              placeholder="Table Title..."
                              className="text-xs font-bold border border-gray-300 rounded-lg p-2 w-1/2"
                            />
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleAddTableColumn(block.id, block)}
                                className="px-2.5 py-1 text-xs font-bold bg-blue-50 text-blue-700 rounded-lg border border-blue-200 hover:bg-blue-100"
                              >
                                + Add Column
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAddTableRow(block.id, block)}
                                className="px-2.5 py-1 text-xs font-bold bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-200 hover:bg-emerald-100"
                              >
                                + Add Row
                              </button>
                            </div>
                          </div>

                          <div className="overflow-x-auto border border-gray-200 rounded-xl">
                            <table className="w-full text-xs">
                              <thead className="bg-gray-100 border-b border-gray-200">
                                <tr>
                                  {block.headers.map((h, cIdx) => (
                                    <th key={cIdx} className="p-2">
                                      <div className="flex items-center gap-1">
                                        <input
                                          type="text"
                                          value={h}
                                          onChange={(e) =>
                                            handleTableHeaderChange(block.id, block, cIdx, e.target.value)
                                          }
                                          className="text-xs font-bold bg-white border border-gray-300 rounded p-1 w-full"
                                        />
                                        {block.headers.length > 1 && (
                                          <button
                                            type="button"
                                            onClick={() => handleRemoveTableColumn(block.id, block, cIdx)}
                                            className="text-gray-400 hover:text-red-600 px-1"
                                            title="Remove column"
                                          >
                                            &times;
                                          </button>
                                        )}
                                      </div>
                                    </th>
                                  ))}
                                  <th className="w-8"></th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-100">
                                {block.rows.map((row, rIdx) => (
                                  <tr key={rIdx}>
                                    {row.map((cell, cIdx) => (
                                      <td key={cIdx} className="p-2">
                                        <input
                                          type="text"
                                          value={cell}
                                          onChange={(e) =>
                                            handleTableCellChange(block.id, block, rIdx, cIdx, e.target.value)
                                          }
                                          className="text-xs border border-gray-200 rounded p-1 w-full"
                                        />
                                      </td>
                                    ))}
                                    <td className="p-2 text-center">
                                      {block.rows.length > 1 && (
                                        <button
                                          type="button"
                                          onClick={() => handleRemoveTableRow(block.id, block, rIdx)}
                                          className="text-gray-400 hover:text-red-600"
                                          title="Delete row"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                      {/* Important Note Block */}
                      {block.type === 'note' && (
                        <div className="space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="text-[11px] font-bold text-gray-600 block mb-1">Note Type</label>
                              <select
                                value={block.variant || 'info'}
                                onChange={(e) =>
                                  handleUpdateBlock(block.id, {
                                    variant: e.target.value as 'info' | 'tip' | 'warning' | 'note',
                                  })
                                }
                                className="w-full text-xs font-bold border border-gray-300 rounded-lg p-2 bg-white"
                              >
                                <option value="info">Info (Blue)</option>
                                <option value="tip">Pro Tip (Emerald)</option>
                                <option value="warning">Warning (Amber)</option>
                                <option value="note">Note (Purple)</option>
                              </select>
                            </div>
                            <div>
                              <label className="text-[11px] font-bold text-gray-600 block mb-1">Callout Title</label>
                              <input
                                type="text"
                                value={block.title || ''}
                                onChange={(e) => handleUpdateBlock(block.id, { title: e.target.value })}
                                placeholder="e.g. Indentation Requirement"
                                className="w-full text-xs font-bold border border-gray-300 rounded-lg p-2"
                              />
                            </div>
                          </div>
                          <div>
                            <textarea
                              rows={2}
                              value={block.text}
                              onChange={(e) => handleUpdateBlock(block.id, { text: e.target.value })}
                              placeholder="Write the important callout note..."
                              className="w-full text-xs border border-gray-300 rounded-xl p-2.5 focus:outline-none"
                            />
                          </div>
                        </div>
                      )}

                      {/* Practice Question Block */}
                      {block.type === 'practice' && (
                        <div className="space-y-3 bg-emerald-50/20 p-3 rounded-xl border border-emerald-100">
                          <div>
                            <label className="text-[11px] font-bold text-gray-700 block mb-1">Exercise Title</label>
                            <input
                              type="text"
                              value={block.title}
                              onChange={(e) => handleUpdateBlock(block.id, { title: e.target.value })}
                              placeholder="Exercise Title..."
                              className="w-full text-xs font-bold border border-gray-300 rounded-lg p-2"
                            />
                          </div>

                          <div>
                            <label className="text-[11px] font-bold text-gray-700 block mb-1">Problem Prompt</label>
                            <textarea
                              rows={2}
                              value={block.prompt}
                              onChange={(e) => handleUpdateBlock(block.id, { prompt: e.target.value })}
                              placeholder="Describe the coding challenge for the student..."
                              className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="text-[11px] font-bold text-gray-600 block mb-1">Starter Code</label>
                              <textarea
                                rows={3}
                                value={block.starter_code || ''}
                                onChange={(e) => handleUpdateBlock(block.id, { starter_code: e.target.value })}
                                placeholder="# Starter code..."
                                className="w-full text-xs font-mono bg-gray-900 text-gray-100 rounded-lg p-2.5"
                              />
                            </div>
                            <div>
                              <label className="text-[11px] font-bold text-emerald-700 block mb-1">Solution Code</label>
                              <textarea
                                rows={3}
                                value={block.solution_code || ''}
                                onChange={(e) => handleUpdateBlock(block.id, { solution_code: e.target.value })}
                                placeholder="# Solution code..."
                                className="w-full text-xs font-mono bg-gray-900 text-emerald-300 rounded-lg p-2.5"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="text-[11px] font-bold text-amber-700 block mb-1">Hint</label>
                              <input
                                type="text"
                                value={block.hint || ''}
                                onChange={(e) => handleUpdateBlock(block.id, { hint: e.target.value })}
                                placeholder="Helpful hint for students..."
                                className="w-full text-xs border border-gray-300 rounded-lg p-2"
                              />
                            </div>
                            <div>
                              <label className="text-[11px] font-bold text-gray-600 block mb-1">Explanation</label>
                              <input
                                type="text"
                                value={block.explanation || ''}
                                onChange={(e) => handleUpdateBlock(block.id, { explanation: e.target.value })}
                                placeholder="Why this solution works..."
                                className="w-full text-xs border border-gray-300 rounded-lg p-2"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-200 flex items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-gray-500 font-semibold">
            {blocks.length} modular content blocks &middot; No HTML writing required
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave('draft')}
              className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-xl text-xs font-bold transition disabled:opacity-50"
            >
              Save as Draft
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave('published')}
              className="px-5 py-2 bg-[#E52320] hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-1.5 disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>Publish to Students</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
