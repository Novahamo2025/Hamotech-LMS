import React, { useState, useEffect } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Code2,
  Copy,
  Check,
  Sparkles,
  Terminal,
  ExternalLink,
  Globe,
  Loader2,
  CheckCircle2,
  Lightbulb,
  Edit3,
  Save,
  RotateCcw,
} from 'lucide-react';
import { lessonService } from '../../services/lessonService';
import { apiClient } from '../../services/apiClient';
import { LanguageCode } from '../../types';
import { TopicLessonEditorModal } from '../admin/TopicLessonEditorModal';

export interface SiblingTopicNav {
  id: number | string;
  order_number?: number;
  name: string;
  summary?: string;
  order_display?: string;
}

export interface TopicContentReaderModalProps {
  topicId: number | string | null;
  courseTitle?: string;
  courseId?: number | string;
  moduleName?: string;
  moduleNumber?: number;
  moduleTopics?: SiblingTopicNav[];
  canEdit?: boolean;
  onClose: () => void;
  onSelectTopic?: (topicId: number | string) => void;
  onTopicUpdated?: () => void;
}

export const TopicContentReaderModal: React.FC<TopicContentReaderModalProps> = ({
  topicId,
  courseTitle = 'Course Curriculum',
  courseId = 1,
  moduleName = 'Module',
  moduleNumber = 1,
  moduleTopics = [],
  canEdit = true,
  onClose,
  onSelectTopic,
  onTopicUpdated,
}) => {
  const [currentTopicId, setCurrentTopicId] = useState<number | string | null>(topicId);
  const [currentLanguage, setCurrentLanguage] = useState<LanguageCode>('en');
  const [loading, setLoading] = useState<boolean>(true);
  const [topicData, setTopicData] = useState<any>(null);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  // Edit Mode State
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [isBlockEditorOpen, setIsBlockEditorOpen] = useState<boolean>(false);
  const [editForm, setEditForm] = useState({
    title: '',
    what_and_why: '',
    syntax_sample: '',
    use_case_title: '',
    use_case_desc: '',
    exercise_title: '',
    exercise_prompt: '',
    exercise_code: '',
  });

  useEffect(() => {
    if (topicId) {
      setCurrentTopicId(topicId);
    }
  }, [topicId]);

  useEffect(() => {
    if (!currentTopicId) return;

    let isMounted = true;
    setLoading(true);

    async function fetchTopicTutorial() {
      try {
        // Try lessonService first, or direct API
        const res = await apiClient.get(`/topics/${currentTopicId}/tutorial/?lang=${currentLanguage}`);
        if (isMounted) {
          setTopicData(res.data);
        }
      } catch (err) {
        console.warn('Direct tutorial fetch failed, trying fallback...', err);
        try {
          const fallbackData = await lessonService.getTopicTutorial(String(currentTopicId), currentLanguage);
          if (isMounted) {
            setTopicData(fallbackData);
          }
        } catch (fallbackErr) {
          console.error('Failed to load topic tutorial content:', fallbackErr);
          if (isMounted) {
            setTopicData(null);
          }
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchTopicTutorial();

    return () => {
      isMounted = false;
    };
  }, [currentTopicId, currentLanguage]);

  if (!currentTopicId) return null;

  // Derive topics list from response or props
  const rawTopicsNav: SiblingTopicNav[] =
    topicData?.topics_navigation && topicData.topics_navigation.length > 0
      ? topicData.topics_navigation
      : moduleTopics;

  // Normalize topics nav
  const topicsList: SiblingTopicNav[] = rawTopicsNav.map((t, idx) => ({
    id: t.id,
    order_number: t.order_number || idx + 1,
    name: t.name || `Topic ${idx + 1}`,
    summary: t.summary || '',
    order_display: t.order_display || `${moduleNumber}.${t.order_number || idx + 1}`,
  }));

  // Find current index
  const currentIndex = topicsList.findIndex(
    (t) => String(t.id) === String(currentTopicId) || Number(t.id) === Number(currentTopicId)
  );

  const prevTopic =
    topicData?.prev_topic ||
    (currentIndex > 0 ? topicsList[currentIndex - 1] : null);

  const nextTopic =
    topicData?.next_topic ||
    (currentIndex >= 0 && currentIndex < topicsList.length - 1 ? topicsList[currentIndex + 1] : null);

  const handleNavigateTopic = (targetId: number | string) => {
    setCurrentTopicId(targetId);
    if (onSelectTopic) {
      onSelectTopic(targetId);
    }
  };

  const handleCopyCode = (code: string) => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const cleanModuleDisplayName = (name: string, seq: number) => {
    if (!name) return `Module ${seq}`;
    return name.replace(new RegExp(`^(?:Module\\s*\\d+[\\s·:.-]*)+`, 'i'), '').trim() || name;
  };

  // Extract content fields
  const topicTitle =
    topicData?.content?.title ||
    topicData?.title ||
    topicsList[currentIndex]?.name ||
    'Topic Reading';

  const explanation =
    topicData?.content?.simpleExplanation ||
    topicData?.summary ||
    '';

  const syntaxSample =
    topicData?.content?.syntaxExplanation ||
    topicData?.defaultCode ||
    '';

  const realUseCase =
    topicData?.real_use_case ||
    (topicData?.content?.realWorldApplication
      ? { feature_name: 'Practical Application', description: topicData.content.realWorldApplication }
      : null);

  const exercises = topicData?.exercises || [];

  const handleOpenEdit = () => {
    setEditForm({
      title: topicTitle || '',
      what_and_why: explanation || '',
      syntax_sample: syntaxSample || '',
      use_case_title: realUseCase?.feature_name || '',
      use_case_desc: realUseCase?.description || realUseCase?.project_context || '',
      exercise_title: exercises[0]?.title || '',
      exercise_prompt: exercises[0]?.prompt || exercises[0]?.description || '',
      exercise_code: exercises[0]?.starter_code || exercises[0]?.starterCode || '',
    });
    setIsEditing(true);
    setSaveSuccess(false);
  };

  const handleSaveEdit = async () => {
    setIsSaving(true);
    try {
      const payload = {
        language: currentLanguage,
        title: editForm.title,
        what_and_why: editForm.what_and_why,
        syntax_sample: editForm.syntax_sample,
        real_use_case: {
          feature_name: editForm.use_case_title,
          description: editForm.use_case_desc,
          sample_code: editForm.syntax_sample,
        },
        exercise: {
          title: editForm.exercise_title,
          prompt: editForm.exercise_prompt,
          starter_code: editForm.exercise_code,
        },
      };

      const res = await apiClient.put(`/topics/${currentTopicId}/tutorial/?lang=${currentLanguage}`, payload);
      setTopicData(res.data);
      setSaveSuccess(true);
      setTimeout(() => {
        setIsEditing(false);
        setSaveSuccess(false);
      }, 700);
      if (onTopicUpdated) {
        onTopicUpdated();
      }
    } catch (err) {
      console.error('Failed to update topic content:', err);
      alert('Failed to save topic changes. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-5xl w-full flex flex-col max-h-[92vh] border border-[#E5E7EB] shadow-2xl overflow-hidden">
        {/* Top Header */}
        <div className="p-4 sm:p-6 border-b border-[#F3F4F6] bg-gray-50/70 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-bold text-[#E52320] bg-[#FFF1F1] px-2.5 py-0.5 rounded-full border border-[#FEE2E2]">
                Module {moduleNumber} &bull; {cleanModuleDisplayName(moduleName, moduleNumber)}
              </span>
              <span className="text-[11px] text-[#6B7280] font-semibold">
                {courseTitle}
              </span>
            </div>
            <h2 className="text-lg sm:text-2xl font-black text-[#111827] flex items-center gap-2">
              <span className="text-[#E52320] font-mono">
                {moduleNumber}.{topicsList[currentIndex]?.order_number || (currentIndex >= 0 ? currentIndex + 1 : 1)}
              </span>
              <span>{topicTitle}</span>
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Language Selector */}
            <div className="bg-white rounded-xl border border-gray-200 p-0.5 flex items-center shadow-xs">
              {(['en', 'te', 'ta'] as LanguageCode[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setCurrentLanguage(lang)}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition ${
                    currentLanguage === lang
                      ? 'bg-[#111827] text-white shadow-2xs'
                      : 'text-[#6B7280] hover:text-[#111827]'
                  }`}
                >
                  {lang === 'en' ? 'EN' : lang === 'te' ? 'తెలుగు' : 'தமிழ்'}
                </button>
              ))}
            </div>

            {/* Edit Topic Content Button (Admin / Trainer) */}
            {canEdit && (
              <>
                <button
                  type="button"
                  onClick={() => setIsBlockEditorOpen(true)}
                  className="px-3 py-1.5 text-xs font-bold rounded-xl transition flex items-center gap-1.5 shadow-xs border bg-red-600 text-white hover:bg-red-700 border-red-700 cursor-pointer"
                  title="Open interactive modular block editor (W3Schools & GeeksforGeeks style)"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Block Builder</span>
                </button>

                <button
                  type="button"
                  onClick={() => (isEditing ? setIsEditing(false) : handleOpenEdit())}
                  className={`px-3 py-1.5 text-xs font-bold rounded-xl transition flex items-center gap-1.5 shadow-xs border ${
                    isEditing
                      ? 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
                      : 'bg-white text-[#374151] border-gray-200 hover:bg-gray-100'
                  }`}
                  title={isEditing ? 'Cancel editing' : 'Edit topic lesson content'}
                >
                  <Edit3 className="w-3.5 h-3.5 text-[#E52320]" />
                  <span className="hidden sm:inline">{isEditing ? 'Cancel' : 'Edit Quick'}</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-[#9CA3AF] hover:text-[#111827] rounded-xl hover:bg-gray-200 transition"
              title="Close reader"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Sibling Topics Bar / Horizontal Navigator */}
        {topicsList.length > 1 && (
          <div className="px-4 sm:px-6 py-2.5 bg-white border-b border-gray-100 flex items-center gap-2 overflow-x-auto select-none no-scrollbar">
            <span className="text-[10px] uppercase font-bold text-[#9CA3AF] shrink-0 mr-1 flex items-center gap-1">
              <BookOpen className="w-3 h-3 text-[#E52320]" />
              <span>Topics:</span>
            </span>
            {topicsList.map((t, idx) => {
              const isActive =
                String(t.id) === String(currentTopicId) ||
                Number(t.id) === Number(currentTopicId);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleNavigateTopic(t.id)}
                  className={`px-3 py-1 rounded-xl text-xs font-bold shrink-0 transition flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-[#E52320] text-white shadow-xs'
                      : 'bg-gray-100 text-[#4B5563] hover:bg-gray-200'
                  }`}
                >
                  <span>
                    {moduleNumber}.{t.order_number || idx + 1}
                  </span>
                  <span className="max-w-[130px] sm:max-w-[180px] truncate">
                    {t.name}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Content Body */}
        <div className="p-4 sm:p-8 overflow-y-auto space-y-6 flex-1 bg-[#FAFAFA]">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center space-y-3 text-center">
              <Loader2 className="w-8 h-8 text-[#E52320] animate-spin" />
              <p className="text-xs text-[#6B7280] font-semibold">
                Loading lesson notes and code examples...
              </p>
            </div>
          ) : isEditing ? (
            <div className="space-y-6 max-w-4xl mx-auto bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2">
                  <Edit3 className="w-5 h-5 text-[#E52320]" />
                  <h3 className="font-extrabold text-sm text-[#111827]">
                    Editing Topic {moduleNumber}.{topicsList[currentIndex]?.order_number || (currentIndex >= 0 ? currentIndex + 1 : 1)} Content ({currentLanguage.toUpperCase()})
                  </h3>
                </div>
                {saveSuccess && (
                  <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-bold bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Saved successfully!</span>
                  </div>
                )}
              </div>

              {/* Field 1: Topic Title */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[#374151]">Topic Title</label>
                <input
                  type="text"
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  className="w-full text-xs font-semibold px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#E52320] focus:bg-white focus:outline-none"
                  placeholder="e.g. Variables and Data Types"
                />
              </div>

              {/* Field 2: Explanation & Concepts */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[#374151]">
                  Topic Overview &amp; Key Concepts (Explanation)
                </label>
                <textarea
                  rows={6}
                  value={editForm.what_and_why}
                  onChange={(e) => setEditForm({ ...editForm, what_and_why: e.target.value })}
                  className="w-full text-xs leading-relaxed p-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#E52320] focus:bg-white focus:outline-none"
                  placeholder="Detailed explanation, definition, why it is important..."
                />
              </div>

              {/* Field 3: Syntax Code */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[#374151]">
                  Executable Syntax Sample (Code)
                </label>
                <textarea
                  rows={6}
                  value={editForm.syntax_sample}
                  onChange={(e) => setEditForm({ ...editForm, syntax_sample: e.target.value })}
                  className="w-full font-mono text-xs text-emerald-300 bg-[#111827] border border-gray-800 rounded-xl p-3.5 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  placeholder="# Write working Python code sample here"
                />
              </div>

              {/* Field 4: Real-World Use Case */}
              <div className="space-y-3 p-4 bg-emerald-50/40 rounded-xl border border-emerald-100">
                <span className="text-xs font-black uppercase text-emerald-800 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Real-World Production Scenario
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-emerald-900">Feature Name</label>
                    <input
                      type="text"
                      value={editForm.use_case_title}
                      onChange={(e) => setEditForm({ ...editForm, use_case_title: e.target.value })}
                      className="w-full text-xs px-3 py-2 bg-white border border-emerald-200 rounded-lg focus:outline-none"
                      placeholder="e.g. Student Fee Calculation System"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-emerald-900">Project Context</label>
                    <input
                      type="text"
                      value={editForm.use_case_desc}
                      onChange={(e) => setEditForm({ ...editForm, use_case_desc: e.target.value })}
                      className="w-full text-xs px-3 py-2 bg-white border border-emerald-200 rounded-lg focus:outline-none"
                      placeholder="e.g. Applied in high-scale billing engines"
                    />
                  </div>
                </div>
              </div>

              {/* Field 5: Hands-on Practice */}
              <div className="space-y-3 p-4 bg-amber-50/50 rounded-xl border border-amber-200">
                <span className="text-xs font-black uppercase text-amber-900 flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-700" />
                  Hands-On Practice Challenge
                </span>
                <div className="space-y-2">
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-amber-950">Exercise Title</label>
                    <input
                      type="text"
                      value={editForm.exercise_title}
                      onChange={(e) => setEditForm({ ...editForm, exercise_title: e.target.value })}
                      className="w-full text-xs px-3 py-2 bg-white border border-amber-200 rounded-lg focus:outline-none"
                      placeholder="e.g. Program 1 · Calculate Total"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-amber-950">Prompt / Task</label>
                    <input
                      type="text"
                      value={editForm.exercise_prompt}
                      onChange={(e) => setEditForm({ ...editForm, exercise_prompt: e.target.value })}
                      className="w-full text-xs px-3 py-2 bg-white border border-amber-200 rounded-lg focus:outline-none"
                      placeholder="e.g. Write a script that inputs 2 numbers..."
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-amber-950">Starter Code</label>
                    <textarea
                      rows={3}
                      value={editForm.exercise_code}
                      onChange={(e) => setEditForm({ ...editForm, exercise_code: e.target.value })}
                      className="w-full font-mono text-xs text-amber-200 bg-[#111827] border border-gray-800 rounded-lg p-2.5 focus:outline-none"
                      placeholder="# Starter code for student to complete"
                    />
                  </div>
                </div>
              </div>

              {/* Form Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold rounded-xl text-xs transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleSaveEdit}
                  className="px-6 py-2.5 bg-[#E52320] hover:bg-[#C51D1A] disabled:opacity-50 text-white font-extrabold rounded-xl shadow-xs text-xs flex items-center gap-2 transition"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving Changes...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Save Topic Content</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6 max-w-4xl mx-auto">
              {/* Concept & Theory Card */}
              <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-xs space-y-3">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#E52320]">
                  <Sparkles className="w-4 h-4" />
                  <span>Topic Overview &amp; Key Concepts</span>
                </div>
                <div className="text-xs sm:text-sm text-[#374151] leading-relaxed whitespace-pre-wrap space-y-2">
                  {explanation ? (
                    <p className="font-normal">{explanation}</p>
                  ) : (
                    <p className="text-gray-400 italic">
                      Lesson explanation is being prepared by the course instructor.
                    </p>
                  )}
                </div>
              </div>

              {/* Code Syntax & Snippet Card */}
              {syntaxSample && (
                <div className="bg-[#111827] rounded-2xl p-5 border border-gray-800 text-white shadow-md space-y-3">
                  <div className="flex items-center justify-between border-b border-gray-800 pb-2.5">
                    <div className="flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs font-mono font-bold text-gray-300">
                        Syntax &amp; Executable Sample
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopyCode(syntaxSample)}
                      className="px-2.5 py-1 bg-gray-800 hover:bg-gray-700 text-gray-300 text-[11px] font-semibold rounded-lg flex items-center gap-1.5 transition"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Code</span>
                        </>
                      )}
                    </button>
                  </div>

                  <pre className="text-xs font-mono text-emerald-300 overflow-x-auto whitespace-pre-wrap leading-relaxed bg-[#0B0F19] p-4 rounded-xl border border-gray-800/80">
                    {syntaxSample}
                  </pre>
                </div>
              )}

              {/* Real-World Use Case Card */}
              {realUseCase && (
                <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-xs space-y-3">
                  <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-emerald-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Real-World Production Use Case</span>
                  </div>
                  <div className="space-y-2 text-xs sm:text-sm text-[#374151]">
                    <h4 className="font-bold text-[#111827]">
                      {realUseCase.feature_name || 'Software Engineering Scenario'}
                    </h4>
                    <p className="text-xs text-[#4B5563] leading-relaxed">
                      {realUseCase.description || realUseCase.project_context || 'Demonstrates implementation in modern enterprise software workflows.'}
                    </p>
                    {realUseCase.sample_code && (
                      <div className="bg-gray-900 text-emerald-300 p-3 rounded-xl font-mono text-[11px] overflow-x-auto mt-2">
                        {realUseCase.sample_code}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Practice Problem */}
              {exercises && exercises.length > 0 && (
                <div className="bg-amber-50/70 border border-amber-200/90 rounded-2xl p-6 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-900">
                    <Lightbulb className="w-4 h-4 text-amber-700" />
                    <span>Hands-On Practice Problem</span>
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-xs sm:text-sm font-bold text-amber-950">
                      {exercises[0].title || `Practice Challenge for ${topicTitle}`}
                    </h4>
                    <p className="text-xs text-amber-900 leading-relaxed">
                      {exercises[0].prompt || exercises[0].description}
                    </p>
                    {exercises[0].starter_code || exercises[0].starterCode ? (
                      <div className="bg-[#111827] text-amber-200 p-3 rounded-xl font-mono text-[11px] overflow-x-auto mt-2">
                        {exercises[0].starter_code || exercises[0].starterCode}
                      </div>
                    ) : null}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Navigation Bar: "One by One Like That" */}
        <div className="p-4 sm:p-5 border-t border-[#F3F4F6] bg-white flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Previous Topic Button */}
          <button
            type="button"
            disabled={!prevTopic}
            onClick={() => prevTopic && handleNavigateTopic(prevTopic.id)}
            className="w-full sm:w-auto px-4 py-2 border border-gray-300 text-[#374151] hover:bg-gray-50 disabled:opacity-30 disabled:hover:bg-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="truncate max-w-[180px]">
              {prevTopic ? `Prev: ${prevTopic.order_display || ''} ${prevTopic.name}` : 'First Topic'}
            </span>
          </button>

          {/* Topic Progress Counter & Interactive Sandbox Link */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-[#6B7280]">
              Topic {currentIndex >= 0 ? currentIndex + 1 : 1} of {topicsList.length || 1}
            </span>
            <a
              href={`/courses/${courseId}/learn/${currentTopicId}`}
              className="text-[11px] font-bold text-[#E52320] hover:text-[#C51D1A] flex items-center gap-1 underline underline-offset-2"
              title="Open full interactive Monaco coding sandbox"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Open in Code Sandbox</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Next Topic Button */}
          <button
            type="button"
            disabled={!nextTopic}
            onClick={() => nextTopic && handleNavigateTopic(nextTopic.id)}
            className="w-full sm:w-auto px-5 py-2.5 bg-[#E52320] hover:bg-[#C51D1A] disabled:opacity-30 disabled:hover:bg-[#E52320] text-white text-xs font-black rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition"
          >
            <span className="truncate max-w-[200px]">
              {nextTopic ? `Next: ${nextTopic.order_display || ''} ${nextTopic.name}` : 'Completed Module'}
            </span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Interactive Modular Block Editor Modal */}
      {isBlockEditorOpen && (
        <TopicLessonEditorModal
          isOpen={isBlockEditorOpen}
          topicId={currentTopicId}
          topicName={topicTitle}
          courseTitle={courseTitle}
          courseId={courseId}
          moduleName={moduleName}
          moduleNumber={moduleNumber}
          onClose={() => setIsBlockEditorOpen(false)}
          onSaved={() => {
            apiClient.get(`/topics/${currentTopicId}/tutorial/?lang=${currentLanguage}`).then((res) => {
              setTopicData(res.data);
            });
            if (onTopicUpdated) onTopicUpdated();
          }}
        />
      )}
    </div>
  );
};
