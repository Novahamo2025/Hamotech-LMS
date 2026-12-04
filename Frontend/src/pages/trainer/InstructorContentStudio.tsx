import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  adminService, 
  CourseManageItem, 
  LearningPathModuleSkeleton, 
  LearningPathTopicSkeleton,
  InstructorTopicContentPayload,
  QuizQuestionDraft
} from '../../services/adminService';
import { ModuleQuizBuilder } from '../../components/trainer/ModuleQuizBuilder';
import { useAuth } from '../../context/AuthContext';
import { 
  BookOpen, 
  CheckCircle, 
  Clock, 
  Save, 
  Send, 
  Code2, 
  Sparkles, 
  Languages, 
  Gamepad2, 
  HelpCircle, 
  ChevronRight, 
  AlertCircle,
  FileText,
  Plus,
  ArrowLeft
} from 'lucide-react';

export const InstructorContentStudio: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { courseId } = useParams<{ courseId: string }>();

  // State
  const [courses, setCourses] = useState<CourseManageItem[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<CourseManageItem | null>(null);
  const [selectedTopicId, setSelectedTopicId] = useState<number | null>(null);
  const [currentModuleId, setCurrentModuleId] = useState<number | null>(null);
  const [currentModuleName, setCurrentModuleName] = useState<string>('Current Module');
  const [activeTab, setActiveTab] = useState<'lesson' | 'coding' | 'quiz'>('lesson');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Topic Content Form State
  const [contentStatus, setContentStatus] = useState<'draft' | 'published'>('draft');
  const [topicSummary, setTopicSummary] = useState('');
  
  // Lesson English
  const [lessonEnTitle, setLessonEnTitle] = useState('');
  const [lessonEnWhatWhy, setLessonEnWhatWhy] = useState('');
  const [lessonEnSyntax, setLessonEnSyntax] = useState('');
  const [lessonEnLineByLine, setLessonEnLineByLine] = useState('');
  const [lessonEnMistakes, setLessonEnMistakes] = useState('');

  // Lesson Regional
  const [lessonTeTitle, setLessonTeTitle] = useState('');
  const [lessonTaTitle, setLessonTaTitle] = useState('');
  const [lessonMsTitle, setLessonMsTitle] = useState('');
  const [lessonTeWhatWhy, setLessonTeWhatWhy] = useState('');
  const [lessonTaWhatWhy, setLessonTaWhatWhy] = useState('');
  const [lessonMsWhatWhy, setLessonMsWhatWhy] = useState('');
  const [isAutoTranslating, setIsAutoTranslating] = useState(false);

  // Real Use Case
  const [rucFeature, setRucFeature] = useState('');
  const [rucContext, setRucContext] = useState('');
  const [rucCode, setRucCode] = useState('');

  // Practice Programs (up to 5)
  const [activeExerciseIndex, setActiveExerciseIndex] = useState(0);
  const [exercises, setExercises] = useState([
    { sequence_number: 1, title: 'Program 1 · Basic Syntax & Output', prompt: 'Print student greeting and course name.', starter_code: 'print("Welcome to Hamotech LMS")', sample_input: '', sample_output: 'Welcome to Hamotech LMS', hint: 'Use print() statement' },
    { sequence_number: 2, title: 'Program 2 · Add Two Variables', prompt: 'Read two numbers and calculate total.', starter_code: 'a = int(input())\nb = int(input())\nprint(a + b)', sample_input: '40 35', sample_output: '75', hint: 'Convert input using int()' },
    { sequence_number: 3, title: 'Program 3 · Calculate Fee Balance', prompt: 'Calculate balance payable after initial deposit.', starter_code: 'total = 35000\npaid = int(input())\nbalance = total - paid\nprint(balance)', sample_input: '15000', sample_output: '20000', hint: 'Subtract paid from total' },
    { sequence_number: 4, title: 'Program 4 · String Formatting', prompt: 'Print student report in clean format.', starter_code: 'name = input()\nscore = int(input())\nprint(f"Student {name} achieved {score}%")', sample_input: 'Ravi 92', sample_output: 'Student Ravi achieved 92%', hint: 'Use formatted f-string' },
    { sequence_number: 5, title: 'Program 5 · Real-world Validation', prompt: 'Validate user mobile number length.', starter_code: 'mobile = input()\nif len(mobile) == 10:\n    print("Valid")\nelse:\n    print("Invalid")', sample_input: '9876543210', sample_output: 'Valid', hint: 'Check len(mobile) == 10' },
  ]);

  // Module Quiz Questions (replaces Predict-Output Mini Game; dumped to End-of-Module Student Quiz)
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestionDraft[]>([]);
  const [savingQuiz, setSavingQuiz] = useState(false);

  useEffect(() => {
    loadAssignedCourses();
  }, [courseId]);

  const loadAssignedCourses = async () => {
    setLoading(true);
    try {
      const res = await adminService.getInstructorAssignedCourses();
      setCourses(res.assigned_courses);
      if (res.assigned_courses.length > 0) {
        const found = courseId ? res.assigned_courses.find(c => c.id === Number(courseId) || c.slug === courseId) : res.assigned_courses[0];
        const selected = found || res.assigned_courses[0];
        setSelectedCourse(selected);

        // Pick first topic in learning path
        const firstModule = selected.learning_path?.[0] || (selected as any).modules?.[0];
        const firstTopic = firstModule?.topics?.[0];
        if (firstTopic?.id) {
          loadTopicContent(firstTopic.id);
        }
      }
    } catch (err) {
      console.error("Failed to load instructor assigned courses:", err);
    } finally {
      setLoading(false);
    }
  };

  const loadTopicContent = async (topicId: number) => {
    setSelectedTopicId(topicId);
    try {
      const data = await adminService.getInstructorTopicContent(topicId);
      setContentStatus(data.content_status || 'draft');
      setTopicSummary(data.summary || '');
      
      const en = data.lessons?.en;
      if (en) {
        setLessonEnTitle(en.title || '');
        setLessonEnWhatWhy(en.what_and_why || '');
        setLessonEnSyntax(en.syntax_sample || '');
        setLessonEnLineByLine(en.line_by_line_explanation || '');
        setLessonEnMistakes(en.common_mistakes || '');
      } else {
        setLessonEnTitle(data.topic_name || '');
        setLessonEnWhatWhy('');
        setLessonEnSyntax('');
        setLessonEnLineByLine('');
        setLessonEnMistakes('');
      }

      setLessonTeTitle(data.lessons?.te?.title || '');
      setLessonTaTitle(data.lessons?.ta?.title || '');
      setLessonMsTitle(data.lessons?.ms?.title || '');
      setLessonTeWhatWhy(data.lessons?.te?.what_and_why || '');
      setLessonTaWhatWhy(data.lessons?.ta?.what_and_why || '');
      setLessonMsWhatWhy(data.lessons?.ms?.what_and_why || '');

      if (data.real_use_case) {
        setRucFeature(data.real_use_case.feature_name || '');
        setRucContext(data.real_use_case.project_context || '');
        setRucCode(data.real_use_case.sample_code || '');
      }

      if (data.exercises && data.exercises.length > 0) {
        setExercises(data.exercises);
      }

      if (data.module_id) setCurrentModuleId(data.module_id);
      if (data.module_name) setCurrentModuleName(data.module_name);
      setQuizQuestions(Array.isArray(data.quiz_questions) ? data.quiz_questions : (Array.isArray(data.questions) ? data.questions : []));
    } catch (e) {
      console.error("Error loading topic content:", e);
    }
  };

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleAutoTranslate = async () => {
    if (!selectedTopicId) return;
    if (!lessonEnWhatWhy.trim() && !lessonEnTitle.trim()) {
      showToast("Please enter an English title or lesson explanation first.", "error");
      return;
    }
    setIsAutoTranslating(true);
    try {
      const res = await adminService.autoTranslateTopic(selectedTopicId, {
        title: lessonEnTitle,
        what_and_why: lessonEnWhatWhy,
        line_by_line_explanation: lessonEnLineByLine,
        common_mistakes: lessonEnMistakes,
        syntax_sample: lessonEnSyntax,
        persist: true,
      });
      if (res && res.translations) {
        if (res.translations.te?.title) setLessonTeTitle(res.translations.te.title);
        if (res.translations.ta?.title) setLessonTaTitle(res.translations.ta.title);
        if (res.translations.ms?.title) setLessonMsTitle(res.translations.ms.title);
        if (res.translations.te?.what_and_why) setLessonTeWhatWhy(res.translations.te.what_and_why);
        if (res.translations.ta?.what_and_why) setLessonTaWhatWhy(res.translations.ta.what_and_why);
        if (res.translations.ms?.what_and_why) setLessonMsWhatWhy(res.translations.ms.what_and_why);
        showToast("✨ Multilingual explanations automatically generated for Telugu, Tamil, and Melayu!", "success");
      }
    } catch (err) {
      console.error("Auto translation failed:", err);
      showToast("Automatic translation service encountered an error.", "error");
    } finally {
      setIsAutoTranslating(false);
    }
  };

  const handleSaveContent = async (targetStatus: 'draft' | 'published') => {
    if (!selectedTopicId) return;
    setSaving(true);

    const payload: InstructorTopicContentPayload = {
      content_status: targetStatus,
      summary: topicSummary,
      lesson_en: {
        title: lessonEnTitle,
        what_and_why: lessonEnWhatWhy,
        syntax_sample: lessonEnSyntax,
        line_by_line_explanation: lessonEnLineByLine,
        common_mistakes: lessonEnMistakes
      },
      lesson_te: lessonTeWhatWhy ? { ...(lessonTeTitle ? { title: lessonTeTitle } : {}), what_and_why: lessonTeWhatWhy } : undefined,
      lesson_ta: lessonTaWhatWhy ? { ...(lessonTaTitle ? { title: lessonTaTitle } : {}), what_and_why: lessonTaWhatWhy } : undefined,
      ...(lessonMsWhatWhy ? { lesson_ms: { ...(lessonMsTitle ? { title: lessonMsTitle } : {}), what_and_why: lessonMsWhatWhy } } : {}),
      real_use_case: rucFeature ? {
        feature_name: rucFeature,
        project_context: rucContext,
        sample_code: rucCode
      } : undefined,
      exercises: exercises,
      quiz_questions: quizQuestions.filter((q) => q.question_text.trim().length > 0),
    };

    try {
      const res = await adminService.saveInstructorTopicContent(selectedTopicId, payload);
      setContentStatus(targetStatus);
      showToast(
        targetStatus === 'published' 
          ? "🎉 Content & Quiz successfully published! Enrolled students can now study this topic and take the module quiz." 
          : "Draft content saved successfully.",
        "success"
      );
      // Reload courses to update readiness percentage
      adminService.getInstructorAssignedCourses().then(r => setCourses(r.assigned_courses));
    } catch (e) {
      showToast("Failed to save content.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveQuizOnly = async () => {
    if (!currentModuleId) return;
    setSavingQuiz(true);
    try {
      const res = await adminService.saveInstructorModuleQuiz(currentModuleId, {
        questions: quizQuestions.filter((q) => q.question_text.trim().length > 0),
      });
      setQuizQuestions(res.questions || quizQuestions);
      showToast(`✅ ${res.message || 'Quiz questions saved and published to students!'}`, 'success');
    } catch {
      showToast('Failed to save module quiz questions.', 'error');
    } finally {
      setSavingQuiz(false);
    }
  };

  const currentExercise = exercises[activeExerciseIndex] || exercises[0];

  const updateCurrentExercise = (key: string, val: any) => {
    const updated = [...exercises];
    updated[activeExerciseIndex] = { ...updated[activeExerciseIndex], [key]: val };
    setExercises(updated);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Toast Alert */}
      {toast && (
        <div className={`p-4 rounded-xl text-xs font-semibold flex items-center justify-between shadow-md transition-all ${
          toast.type === 'success' 
            ? 'bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46]' 
            : 'bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B]'
        }`}>
          <span>{toast.message}</span>
          <button onClick={() => setToast(null)} className="ml-4 opacity-70 hover:opacity-100">✕</button>
        </div>
      )}

      {/* Top Banner: Instructor Course Overview */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-[#E5E7EB] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Link to="/trainer/dashboard" className="text-xs font-semibold text-[#6B7280] hover:text-[#E52320] flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Mentor Overview
            </Link>
            <span className="text-xs text-gray-300">•</span>
            <span className="text-xs font-bold text-[#E52320] bg-[#FFF1F1] px-2.5 py-0.5 rounded-full border border-[#FEE2E2]">
              Assigned Instructor Workspace
            </span>
          </div>

          <h1 className="text-2xl md:text-3xl font-extrabold text-[#111827]">
            {selectedCourse?.title || "Course Content Studio"}
          </h1>
          <p className="text-xs text-[#6B7280] mt-1">
            Super Admin uploaded learning path • Author granular tutorials, coding practice, and tests
          </p>
        </div>

        {/* Course Switcher & Readiness Ring */}
        <div className="flex items-center gap-4">
          <div className="text-right">
            <span className="text-xs text-[#6B7280] block">Content Readiness</span>
            <span className="text-xl font-extrabold text-[#111827]">
              {selectedCourse?.readiness_percentage ?? 25}% Published
            </span>
          </div>

          <select
            value={selectedCourse?.id}
            onChange={(e) => {
              const c = courses.find(item => item.id === Number(e.target.value));
              if (c) {
                setSelectedCourse(c);
                const firstMod = c.learning_path?.[0] || (c as any).modules?.[0];
                const firstTop = firstMod?.topics?.[0];
                if (firstTop?.id) loadTopicContent(firstTop.id);
              }
            }}
            className="px-4 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs font-bold text-[#374151] focus:outline-none focus:border-[#E52320]"
          >
            {courses.map(c => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Studio Grid: Left Sidebar (Learning Path) + Right Area (Content Authoring Tabs) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Learning Path Tree (3 cols) */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-[#E5E7EB] shadow-sm space-y-4">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#111827]">
              Learning Path (Outline)
            </h2>
            <p className="text-[11px] text-[#6B7280]">
              Defined by Super Admin • Select a topic to author content
            </p>
          </div>

          <div className="divide-y divide-[#F3F4F6] max-h-[600px] overflow-y-auto pr-1">
            {((selectedCourse?.learning_path as any) || (selectedCourse as any)?.modules || []).map((mod: any, mIdx: number) => (
              <div key={mod.id || mIdx} className="py-3 space-y-2">
                <span className="font-bold text-xs text-[#1F2937] block">
                  {mod.name}
                </span>

                <div className="space-y-1 pl-2">
                  {(mod.topics || []).map((top: any, tIdx: number) => {
                    const isSelected = selectedTopicId === top.id;
                    const isPub = top.content_status === 'published';

                    return (
                      <button
                        key={top.id || tIdx}
                        onClick={() => top.id && loadTopicContent(top.id)}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition ${
                          isSelected
                            ? 'bg-[#FFF1F1] text-[#E52320] font-bold border border-[#FEE2E2]'
                            : 'text-[#4B5563] hover:bg-[#F9FAFB]'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <span className="w-5 text-[11px] text-[#9CA3AF]">
                            {mIdx + 1}.{top.order_number || tIdx + 1}
                          </span>
                          <span className="truncate">{top.name}</span>
                        </div>

                        <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase shrink-0 ${
                          isPub
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {isPub ? 'Published' : 'Skeleton'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Content Authoring Workspace (8 cols) */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 md:p-8 border border-[#E5E7EB] shadow-sm space-y-6">
          {/* Header & Status Control */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#F3F4F6]">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#E52320] block mb-1">
                Authoring Topic Content
              </span>
              <h2 className="text-xl font-extrabold text-[#111827]">
                {lessonEnTitle || "Select a topic"}
              </h2>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleSaveContent('draft')}
                disabled={saving}
                className="px-4 py-2 bg-white border border-[#D1D5DB] hover:border-[#9CA3AF] text-[#374151] text-xs font-bold rounded-xl transition flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                Save Draft
              </button>

              <button
                type="button"
                onClick={() => handleSaveContent('published')}
                disabled={saving}
                className="px-5 py-2 bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                Publish to Students 🚀
              </button>
            </div>
          </div>

          {/* Studio Sub-Tabs */}
          <div className="flex items-center gap-2 border-b border-[#E5E7EB] pb-2 text-xs font-bold">
            <button
              onClick={() => setActiveTab('lesson')}
              className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
                activeTab === 'lesson'
                  ? 'bg-[#FFF1F1] text-[#E52320] border border-[#FEE2E2]'
                  : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              1. Lesson &amp; Multilingual Notes
            </button>
            <button
              onClick={() => setActiveTab('coding')}
              className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
                activeTab === 'coding'
                  ? 'bg-[#FFF1F1] text-[#E52320] border border-[#FEE2E2]'
                  : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              2. 5 Guided Programs ({exercises.length})
            </button>
            <button
              onClick={() => setActiveTab('quiz')}
              className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'quiz'
                  ? 'bg-[#FFF1F1] text-[#E52320] border border-[#FEE2E2]'
                  : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              3. Module Quiz ({quizQuestions.filter((q) => q.question_text.trim().length > 0).length})
            </button>
          </div>

          {/* TAB 1: LESSON & MULTILINGUAL NOTES */}
          {activeTab === 'lesson' && (
            <div className="space-y-6 text-xs">
              <div>
                <label className="block font-bold text-[#374151] mb-1">Topic Title</label>
                <input
                  type="text"
                  value={lessonEnTitle}
                  onChange={(e) => setLessonEnTitle(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs font-medium focus:outline-none focus:border-[#E52320]"
                />
              </div>

              <div className="p-5 bg-[#F9FAFB] border-2 border-[#E5E7EB] focus-within:border-[#E52320] rounded-2xl transition-colors space-y-2.5 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label className="block font-extrabold text-sm text-[#111827]">
                    English Lesson: What It Is and Why It Matters *
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      ✨ Auto-Bold Enabled
                    </span>
                    <span className="text-[11px] font-semibold text-gray-500">
                      {lessonEnWhatWhy.trim().length} characters &bull; Headings, labels &amp; key terms auto-bold for students
                    </span>
                  </div>
                </div>
                <textarea
                  rows={10}
                  placeholder="Define the concept thoroughly, explain why it matters in practical software engineering, add bullet points, examples, and step-by-step concepts for students..."
                  value={lessonEnWhatWhy}
                  onChange={(e) => setLessonEnWhatWhy(e.target.value)}
                  className="w-full min-h-[240px] resize-y px-4 py-3.5 bg-white border border-[#D1D5DB] rounded-xl text-sm leading-relaxed text-[#111827] focus:outline-none focus:border-[#E52320]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#374151] mb-1">
                  Code Syntax Sample *
                </label>
                <textarea
                  rows={4}
                  placeholder="e.g. name = input('Name: ')\nprint('Hello', name)"
                  value={lessonEnSyntax}
                  onChange={(e) => setLessonEnSyntax(e.target.value)}
                  className="w-full font-mono px-4 py-2.5 bg-[#1E293B] text-[#E2E8F0] rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#E52320]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-[#374151] mb-1">
                    Line-by-Line Explanation
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Breakdown of syntax lines..."
                    value={lessonEnLineByLine}
                    onChange={(e) => setLessonEnLineByLine(e.target.value)}
                    className="w-full px-4 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs focus:outline-none focus:border-[#E52320]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#374151] mb-1">
                    Common Mistakes to Avoid
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Typical beginner bugs..."
                    value={lessonEnMistakes}
                    onChange={(e) => setLessonEnMistakes(e.target.value)}
                    className="w-full px-4 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs focus:outline-none focus:border-[#E52320]"
                  />
                </div>
              </div>

              {/* Regional Explanations */}
              <div className="p-5 bg-gradient-to-r from-red-50/60 via-gray-50 to-amber-50/50 rounded-2xl border border-[#E5E7EB] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="font-extrabold text-[#111827] text-sm flex items-center gap-2">
                      <Languages className="w-4 h-4 text-[#E52320]" />
                      Automatic Multilingual Explanations (Telugu, Tamil &amp; Melayu)
                    </span>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Automatically generated on notes upload or editorial saving, with one-click preview and manual edits.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAutoTranslate}
                    disabled={isAutoTranslating || (!lessonEnWhatWhy.trim() && !lessonEnTitle.trim())}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#E52320] hover:bg-[#C51D1A] text-white shadow-xs transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
                    title="Auto-generate explanations in Telugu, Tamil, and Melayu"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isAutoTranslating ? 'Generating Translations...' : '⚡ Auto-Translate Multilingual'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-gray-700 font-bold text-xs">Andhra Telugu Note</label>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-100 text-[#E52320] font-semibold">తెలుగు</span>
                    </div>
                    <textarea
                      rows={3}
                      placeholder="తెలుగు వివరణ ఆటోమేటిక్‌గా రూపొందించబడుతుంది..."
                      value={lessonTeWhatWhy}
                      onChange={(e) => setLessonTeWhatWhy(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-xl text-xs focus:outline-none focus:border-[#E52320]"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-gray-700 font-bold text-xs">Chennai Tamil Note</label>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">தமிழ்</span>
                    </div>
                    <textarea
                      rows={3}
                      placeholder="தமிழ் விளக்கம் தானாக உருவாக்கப்படும்..."
                      value={lessonTaWhatWhy}
                      onChange={(e) => setLessonTaWhatWhy(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-xl text-xs focus:outline-none focus:border-[#E52320]"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-gray-700 font-bold text-xs">Melayu Note</label>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">Melayu</span>
                    </div>
                    <textarea
                      rows={3}
                      placeholder="Penerangan Bahasa Melayu dijana secara automatik..."
                      value={lessonMsWhatWhy}
                      onChange={(e) => setLessonMsWhatWhy(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-xl text-xs focus:outline-none focus:border-[#E52320]"
                    />
                  </div>
                </div>
              </div>

              {/* Real World Use Case */}
              <div className="p-4 bg-[#FFF5F5] rounded-2xl border border-[#FEE2E2] space-y-3">
                <span className="font-bold text-[#E52320] block">
                  Real-World Use Case for this Topic
                </span>
                <div>
                  <label className="block text-[#374151] font-semibold mb-1">Feature Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Billing app: input item price -> add tax -> print the bill"
                    value={rucFeature}
                    onChange={(e) => setRucFeature(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[#374151] font-semibold mb-1">Sample Python Code</label>
                  <textarea
                    rows={3}
                    placeholder="Practical feature snippet..."
                    value={rucCode}
                    onChange={(e) => setRucCode(e.target.value)}
                    className="w-full font-mono px-3 py-2 bg-[#1E293B] text-[#E2E8F0] rounded-xl text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: 5 GUIDED CODING PRACTICE */}
          {activeTab === 'coding' && (
            <div className="space-y-6 text-xs">
              {/* Program Selector Pills 1 to 5 */}
              <div className="flex items-center gap-2">
                {exercises.map((ex, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveExerciseIndex(idx)}
                    className={`px-4 py-2 rounded-xl font-bold transition ${
                      activeExerciseIndex === idx
                        ? 'bg-[#E52320] text-white shadow-sm'
                        : 'bg-[#F9FAFB] border border-[#E5E7EB] text-[#4B5563] hover:bg-gray-100'
                    }`}
                  >
                    Program {idx + 1}
                  </button>
                ))}
              </div>

              <div className="space-y-4 p-5 bg-[#F9FAFB] rounded-2xl border border-[#E5E7EB]">
                <div>
                  <label className="block font-bold text-[#374151] mb-1">Program Title *</label>
                  <input
                    type="text"
                    value={currentExercise.title}
                    onChange={(e) => updateCurrentExercise('title', e.target.value)}
                    className="w-full px-4 py-2.5 bg-white border border-[#E5E7EB] rounded-xl text-xs"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#374151] mb-1">Problem Statement / Context *</label>
                  <textarea
                    rows={2}
                    value={currentExercise.prompt}
                    onChange={(e) => updateCurrentExercise('prompt', e.target.value)}
                    className="w-full px-4 py-2.5 bg-white border border-[#E5E7EB] rounded-xl text-xs"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#374151] mb-1">Starter Code for Student Editor *</label>
                  <textarea
                    rows={4}
                    value={currentExercise.starter_code}
                    onChange={(e) => updateCurrentExercise('starter_code', e.target.value)}
                    className="w-full font-mono px-4 py-2.5 bg-[#1E293B] text-[#E2E8F0] rounded-xl text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-[#374151] mb-1">Sample Input</label>
                    <input
                      type="text"
                      value={currentExercise.sample_input}
                      onChange={(e) => updateCurrentExercise('sample_input', e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#374151] mb-1">Expected Output</label>
                    <input
                      type="text"
                      value={currentExercise.sample_output}
                      onChange={(e) => updateCurrentExercise('sample_output', e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-xl text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-[#374151] mb-1">Hint for Struggling Students</label>
                  <input
                    type="text"
                    value={currentExercise.hint}
                    onChange={(e) => updateCurrentExercise('hint', e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-xl text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: MODULE QUIZ UPLOAD (REPLACED MINI GAME) */}
          {activeTab === 'quiz' && (
            <ModuleQuizBuilder
              moduleName={currentModuleName}
              moduleId={currentModuleId}
              topicId={selectedTopicId}
              questions={quizQuestions}
              onChange={setQuizQuestions}
              onSaveQuiz={handleSaveQuizOnly}
              saving={savingQuiz}
            />
          )}
        </div>
      </div>
    </div>
  );
};
