import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useLearning } from '../../context/LearningContext';
import { lessonService } from '../../services/lessonService';
import { codingService } from '../../services/codingService';
import { moduleService } from '../../services/moduleService';
import { TopicTutorial, PracticalExercise, ExecutionResult, Module, CodeAttempt } from '../../types';
import { LanguageSwitcher } from '../../components/navigation/LanguageSwitcher';
import { MonacoCodeEditor } from '../../components/editor/MonacoCodeEditor';
import { OutputConsole } from '../../components/editor/OutputConsole';
import { TestResultsPanel } from '../../components/editor/TestResultsPanel';
import { AttemptHistoryModal } from '../../components/editor/AttemptHistoryModal';
import { MiniGamesHub } from '../../components/games/MiniGamesHub';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Spinner } from '../../components/common/Spinner';
import {
  Play,
  RotateCcw,
  Lightbulb,
  CheckCircle2,
  Circle,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Video,
  Terminal,
  Sparkles,
  Code2,
  AlertTriangle,
  Gamepad2,
  FileText,
  Lock,
  ArrowRight,
  Search,
  PanelLeftClose,
  PanelLeft,
  Copy,
  Check,
  Layers,
  Award,
  ExternalLink,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { cn } from '../../utils/cn';
import { RichLessonText } from '../../components/common/RichLessonText';

export const TopicTutorialReader: React.FC = () => {
  const { topicId, courseId = 'crs_py_101' } = useParams<{ topicId?: string; courseId?: string }>();
  const navigate = useNavigate();
  const { currentLanguage } = useLanguage();
  const {
    completedTopicIds,
    markTopicCompleted,
    toggleTopicCompleted,
    isTopicCompleted,
    completedExerciseIds,
    markExerciseCompleted,
  } = useLearning();

  // State
  const [tutorial, setTutorial] = useState<TopicTutorial | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'theory' | 'editor' | 'usecase' | 'practice'>('theory');

  // Code editor states
  const [selectedExerciseIndex, setSelectedExerciseIndex] = useState<number>(0);
  const [userCode, setUserCode] = useState<string>('');
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null);
  const [rightPanelTab, setRightPanelTab] = useState<'console' | 'tests' | 'hints' | 'game'>('console');
  const [showHistoryModal, setShowHistoryModal] = useState<boolean>(false);
  const [attemptHistory, setAttemptHistory] = useState<CodeAttempt[]>([]);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [mobileActivePanel, setMobileActivePanel] = useState<'syllabus' | 'content'>('content');

  // Load modules & topic data
  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      setIsLoading(true);
      try {
        const modData = await moduleService.getModulesByCourse(courseId);
        if (!isMounted) return;
        setModules(modData);

        // Determine current topic ID: param topicId, or first topic in course
        let resolvedTopicId = topicId;
        if (!resolvedTopicId && modData.length > 0 && modData[0].topics && modData[0].topics.length > 0) {
          resolvedTopicId = modData[0].topics[0].id;
        }
        if (!resolvedTopicId) {
          resolvedTopicId = 'top_11';
        }

        const tutData = await lessonService.getTopicTutorial(resolvedTopicId, currentLanguage, courseId);
        if (isMounted) {
          setTutorial(tutData);

          // Auto-expand the active module
          const activeMod = modData.find(
            (m) =>
              m.topics &&
              m.topics.some(
                (t) => String(t.id) === String(resolvedTopicId) || String(t.order) === String(tutData.order)
              )
          );
          if (activeMod) {
            setExpandedModules((prev) => ({ ...prev, [activeMod.id]: true }));
          } else if (modData.length > 0) {
            setExpandedModules((prev) => ({ ...prev, [modData[0].id]: true }));
          }

          // Initialize user code
          if (tutData.exercises && tutData.exercises.length > 0) {
            setUserCode(tutData.exercises[selectedExerciseIndex]?.starterCode || tutData.defaultCode);
          } else {
            setUserCode(tutData.defaultCode);
          }
        }
      } catch (err) {
        console.error('Failed to load topic tutorial or modules:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    loadData();
    return () => {
      isMounted = false;
    };
  }, [topicId, currentLanguage, courseId]);

  // Compute all topics flat list for Coursera / NxtWave sequential progress & navigation
  const allTopicsFlat = useMemo(() => {
    return modules.flatMap((m) =>
      (m.topics || []).map((t, idx) => ({
        ...t,
        moduleTitle: m.title,
        moduleOrder: m.order,
        moduleId: m.id,
        displayOrder: `${m.order}.${t.order || idx + 1}`,
      }))
    );
  }, [modules]);

  const currentTopicId = topicId || tutorial?.id || 'top_11';

  const currentTopicIndex = allTopicsFlat.findIndex(
    (t) =>
      String(t.id) === String(currentTopicId) ||
      String((t as any).topic_id) === String(currentTopicId) ||
      (tutorial && (String(t.id) === String(tutorial.id) || (t.order === tutorial.order && String(t.moduleId) === String(tutorial.moduleId))))
  );

  const prevTopicMeta = currentTopicIndex > 0 ? allTopicsFlat[currentTopicIndex - 1] : null;
  const nextTopicMeta =
    currentTopicIndex >= 0 && currentTopicIndex < allTopicsFlat.length - 1
      ? allTopicsFlat[currentTopicIndex + 1]
      : null;

  const totalCourseTopics = allTopicsFlat.length || 1;
  const completedTopicsCount = allTopicsFlat.filter(
    (t) => isTopicCompleted(t.id) || isTopicCompleted((t as any).topic_id) || t.isCompleted
  ).length;
  const courseProgressPercentage = Math.round((completedTopicsCount / totalCourseTopics) * 100);

  const isCurrentTopicDone =
    isTopicCompleted(currentTopicId) ||
    (tutorial && isTopicCompleted(tutorial.id)) ||
    (currentTopicIndex >= 0 && isTopicCompleted(allTopicsFlat[currentTopicIndex].id)) ||
    false;

  // Toggle module expansion
  const toggleModule = (modId: string) => {
    setExpandedModules((prev) => ({
      ...prev,
      [modId]: !prev[modId],
    }));
  };

  // Toggle completion with checkmark tick
  const handleToggleCompletion = async (tid: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const currentlyDone = isTopicCompleted(tid);
    toggleTopicCompleted(tid);

    if (!currentlyDone) {
      confetti({ particleCount: 70, spread: 70, origin: { y: 0.8 } });
    }

    try {
      await lessonService.completeTopic(tid, currentlyDone ? 'uncomplete' : 'complete');
    } catch (err) {
      console.warn('Backend complete sync warning:', err);
    }
  };

  // "Complete & Next Topic" Coursera / NxtWave Action
  const handleCompleteAndNext = async () => {
    if (!tutorial) return;

    if (!isCurrentTopicDone) {
      markTopicCompleted(currentTopicId);
      confetti({ particleCount: 90, spread: 80, origin: { y: 0.8 } });
      try {
        await lessonService.completeTopic(currentTopicId, 'complete');
      } catch (err) {
        console.warn('Backend complete sync:', err);
      }
    }

    if (nextTopicMeta) {
      navigate(`/courses/${courseId}/learn/${nextTopicMeta.id}`);
    } else if (tutorial.nextTopicId) {
      navigate(`/courses/${courseId}/learn/${tutorial.nextTopicId}`);
    }
  };

  // Exercise selection
  const handleSelectExercise = (index: number) => {
    if (!tutorial?.exercises?.[index]) return;
    setSelectedExerciseIndex(index);
    setUserCode(tutorial.exercises[index].starterCode);
    setExecutionResult(null);
    setActiveTab('practice');
  };

  // Run code against sandbox
  const handleRunCode = async () => {
    if (!userCode.trim()) return;
    setIsRunning(true);
    setRightPanelTab('console');

    const activeEx = tutorial?.exercises?.[selectedExerciseIndex];
    try {
      const result = await codingService.executeCode({
        code: userCode,
        language: 'python',
        exerciseId: activeEx?.id,
        testCases: activeEx?.testCases,
      });

      setExecutionResult(result);

      if (activeEx && result.testsPassed === result.totalTests && result.totalTests > 0) {
        markExerciseCompleted(activeEx.id);
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
        setRightPanelTab('tests');
      }
    } finally {
      setIsRunning(false);
    }
  };

  const handleResetCode = () => {
    const activeEx = tutorial?.exercises?.[selectedExerciseIndex];
    if (activeEx) {
      setUserCode(activeEx.starterCode);
    } else if (tutorial) {
      setUserCode(tutorial.defaultCode);
    }
    setExecutionResult(null);
  };

  const handleCopyCode = (code: string) => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const cleanModuleName = (title: string, order: number = 1) => {
    if (!title) return `Module ${order}`;
    return title.replace(new RegExp(`^(?:Module\\s*\\d+[\\s·:.-]*)+`, 'i'), '').trim() || title;
  };

  if (isLoading || !tutorial) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center">
        <Spinner size="lg" text="Loading Coursera-Style Course Player & Learning Track..." />
      </div>
    );
  }

  const activeExercise: PracticalExercise | undefined = tutorial.exercises[selectedExerciseIndex];

  return (
    <div className="flex flex-col gap-3 min-h-[calc(100vh-8rem)]">
      {/* ============================================================== */}
      {/* 1. TOP HEADER & OVERALL COURSE PROGRESS BAR (Coursera Style) */}
      {/* ============================================================== */}
      <div className="bg-white rounded-2xl border border-[#E5E7EB] p-3 sm:p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        {/* Left: Breadcrumbs & Toggle Sidebar */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="p-1.5 rounded-xl border border-gray-200 hover:bg-gray-100 text-[#4B5563] transition flex items-center gap-1.5 text-xs font-bold"
            title={isSidebarCollapsed ? 'Expand Contents Sidebar' : 'Collapse Sidebar for Wide Screen'}
          >
            {isSidebarCollapsed ? (
              <PanelLeft className="w-4 h-4 text-[#E52320]" />
            ) : (
              <PanelLeftClose className="w-4 h-4 text-[#E52320]" />
            )}
            <span className="hidden sm:inline">
              {isSidebarCollapsed ? 'Show Topics' : 'Hide Topics'}
            </span>
          </button>

          <div className="h-4 w-px bg-gray-200 hidden sm:block" />

          <div className="flex items-center gap-1.5 text-xs text-[#6B7280]">
            <Link
              to={`/courses/${courseId}/syllabus`}
              className="hover:text-[#E52320] font-semibold hidden md:inline truncate max-w-[150px]"
            >
              Syllabus
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400 hidden md:inline" />
            <span className="font-bold text-[#E52320] truncate max-w-[180px]">
              {(tutorial.moduleTitle || 'Module 1').split(':')[0]}
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <span className="font-extrabold text-[#111827] truncate max-w-[180px] sm:max-w-xs">
              {tutorial.content?.title || 'Topic Reading'}
            </span>
          </div>
        </div>

        {/* Right: Course Progress, Language, & Instant Complete Button */}
        <div className="flex items-center gap-3">
          {/* Progress Bar */}
          <div className="hidden sm:flex items-center gap-2 text-xs">
            <span className="text-[#6B7280] font-semibold text-[11px]">
              Course Progress: <strong className="text-[#111827]">{completedTopicsCount}/{totalCourseTopics}</strong>
            </span>
            <div className="w-24 bg-gray-200 h-2 rounded-full overflow-hidden">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${courseProgressPercentage}%` }}
              />
            </div>
            <span className="text-[11px] font-bold text-emerald-600">
              {courseProgressPercentage}%
            </span>
          </div>

          <LanguageSwitcher />

          {/* Instant Complete / Tick Button */}
          <button
            type="button"
            onClick={() => handleToggleCompletion(currentTopicId)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-2xs border ${
              isCurrentTopicDone
                ? 'bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100'
                : 'bg-white text-[#374151] border-gray-300 hover:bg-gray-50'
            }`}
            title="Mark topic as completed (Coursera / NxtWave tick)"
          >
            {isCurrentTopicDone ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-600 fill-emerald-100" />
                <span>Completed &check;</span>
              </>
            ) : (
              <>
                <Circle className="w-4 h-4 text-gray-400" />
                <span>Mark as Done</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Tab Switcher (< lg) */}
      <div className="lg:hidden flex items-center bg-white p-1 rounded-xl border border-gray-200 shadow-2xs">
        <button
          onClick={() => setMobileActivePanel('syllabus')}
          className={cn(
            'flex-1 py-1.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all',
            mobileActivePanel === 'syllabus'
              ? 'bg-[#E52320] text-white shadow-xs'
              : 'text-gray-600 hover:text-gray-900'
          )}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Course Topics</span>
        </button>
        <button
          onClick={() => setMobileActivePanel('content')}
          className={cn(
            'flex-1 py-1.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all',
            mobileActivePanel === 'content'
              ? 'bg-[#E52320] text-white shadow-xs'
              : 'text-gray-600 hover:text-gray-900'
          )}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Lesson Player</span>
        </button>
      </div>

      {/* ============================================================== */}
      {/* 2. MAIN LEARNING DASHBOARD WORKSPACE GRID */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start flex-1">
        {/* ========================================================= */}
        {/* LEFT SIDEBAR: "Contents Topics at Side" (Coursera / NxtWave) */}
        {/* ========================================================= */}
        {!isSidebarCollapsed && (
          <div
            className={cn(
              'lg:col-span-4 xl:col-span-3 space-y-3',
              mobileActivePanel !== 'syllabus' && 'hidden lg:block'
            )}
          >
            <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-xs overflow-hidden flex flex-col max-h-[calc(100vh-14rem)]">
              {/* Sidebar Header & Search */}
              <div className="p-3.5 border-b border-gray-100 bg-gray-50/70 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[#E52320]" />
                    <span className="text-xs font-black uppercase tracking-wider text-[#111827]">
                      Course Syllabus
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    {completedTopicsCount}/{totalCourseTopics} &check; Done
                  </span>
                </div>

                {/* Search Bar */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search topics in course..."
                    className="w-full text-xs pl-8 pr-3 py-1.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:border-[#E52320]"
                  />
                </div>
              </div>

              {/* Modules & Topics Accordion List */}
              <div className="overflow-y-auto p-2 space-y-2 flex-1">
                {modules.map((mod, mIdx) => {
                  const isExpanded = expandedModules[mod.id] ?? (mIdx === 0);
                  const rawTopics = mod.topics || [];
                  const filteredTopics = searchQuery.trim()
                    ? rawTopics.filter(
                        (t) =>
                          t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          String(t.order).includes(searchQuery)
                      )
                    : rawTopics;

                  const modDoneCount = rawTopics.filter(
                    (t) => isTopicCompleted(t.id) || t.isCompleted
                  ).length;
                  const isModFullyCompleted = modDoneCount === rawTopics.length && rawTopics.length > 0;

                  return (
                    <div
                      key={mod.id}
                      className="rounded-xl border border-gray-200 overflow-hidden bg-white shadow-2xs"
                    >
                      {/* Module Accordion Header */}
                      <button
                        type="button"
                        onClick={() => toggleModule(mod.id)}
                        className="w-full text-left p-3 bg-gray-50/80 hover:bg-gray-100/80 transition flex items-center justify-between gap-2 border-b border-gray-100 select-none"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#E52320] block">
                            Module {mod.order || mIdx + 1}
                          </span>
                          <h4 className="text-xs font-bold text-[#111827] truncate">
                            {cleanModuleName(mod.title, mod.order || mIdx + 1)}
                          </h4>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                              isModFullyCompleted
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-gray-200 text-gray-700'
                            }`}
                          >
                            {modDoneCount}/{rawTopics.length}
                          </span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5 text-gray-500" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
                          )}
                        </div>
                      </button>

                      {/* Topics List with Coursera / NxtWave Checkmark Ticks */}
                      {isExpanded && (
                        <div className="divide-y divide-gray-50">
                          {filteredTopics.length === 0 ? (
                            <div className="p-3 text-[11px] text-gray-400 italic text-center">
                              No topics match &ldquo;{searchQuery}&rdquo;
                            </div>
                          ) : (
                            filteredTopics.map((top, tIdx) => {
                              const isCurrent =
                                String(top.id) === String(currentTopicId) ||
                                String((top as any).topic_id) === String(currentTopicId) ||
                                (tutorial && (String(top.id) === String(tutorial.id) || (top.order === tutorial.order && String(mod.id).includes(String(tutorial.moduleId)))));
                              const isDone = isTopicCompleted(top.id) || isTopicCompleted((top as any).topic_id) || top.isCompleted;

                              return (
                                <div
                                  key={top.id}
                                  onClick={() => {
                                    navigate(`/courses/${courseId}/learn/${top.id}`);
                                    setMobileActivePanel('content');
                                  }}
                                  className={cn(
                                    'p-2.5 flex items-start gap-2.5 transition cursor-pointer select-none group',
                                    isCurrent
                                      ? 'bg-[#FFF1F1] text-[#E52320] border-l-4 border-[#E52320] shadow-xs'
                                      : 'hover:bg-gray-50 text-[#374151]'
                                  )}
                                  title={`Topic ${mod.order || mIdx + 1}.${top.order || tIdx + 1}: ${top.title}`}
                                >
                                  {/* Tick Checkbox */}
                                  <button
                                    type="button"
                                    onClick={(e) => handleToggleCompletion(top.id, e)}
                                    className="mt-0.5 shrink-0 transition hover:scale-110"
                                    title={isDone ? 'Mark as incomplete' : 'Mark as complete'}
                                  >
                                    {isDone ? (
                                      <CheckCircle2 className="w-4 h-4 text-emerald-500 fill-emerald-100" />
                                    ) : isCurrent ? (
                                      <div className="w-4 h-4 rounded-full bg-[#E52320] text-white font-bold text-[9px] flex items-center justify-center">
                                        ▶
                                      </div>
                                    ) : (
                                      <span className="w-4 h-4 rounded-full border border-gray-300 text-gray-400 text-[10px] font-bold flex items-center justify-center">
                                        {top.order || tIdx + 1}
                                      </span>
                                    )}
                                  </button>

                                  {/* Topic Title & Subtitle */}
                                  <div className="min-w-0 flex-1">
                                    <p
                                      className={cn(
                                        'text-xs leading-snug line-clamp-2',
                                        isCurrent ? 'font-black text-[#111827]' : isDone ? 'font-medium text-gray-600 line-through decoration-gray-300' : 'font-semibold text-[#111827]'
                                      )}
                                    >
                                      <span className="font-mono text-[#E52320] mr-1">
                                        {mod.order || mIdx + 1}.{top.order || tIdx + 1}
                                      </span>
                                      {top.title}
                                    </p>
                                    <div className="flex items-center gap-2 text-[10px] text-[#6B7280] mt-0.5">
                                      <span>15m read</span>
                                      <span>&bull;</span>
                                      <span className="text-emerald-700 font-semibold">Practice Code</span>
                                    </div>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* CENTER / RIGHT: Flagship Player Workspace (Tabs & Content) */}
        {/* ========================================================= */}
        <div
          className={cn(
            isSidebarCollapsed ? 'lg:col-span-12' : 'lg:col-span-8 xl:col-span-9',
            'space-y-4',
            mobileActivePanel !== 'content' && 'hidden lg:block'
          )}
        >
          {/* Topic Title & Tabs Header */}
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-[#E52320] bg-[#FFF1F1] px-2.5 py-0.5 rounded-full border border-[#FEE2E2]">
                    {tutorial.moduleTitle || 'Module 1'}
                  </span>
                  <span className="text-[11px] text-gray-400 font-mono">
                    Topic {allTopicsFlat[currentTopicIndex]?.displayOrder || tutorial.order}
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-[#111827] tracking-tight">
                  {tutorial.content?.title || 'Topic Reading'}
                </h1>
              </div>

              {/* Watch Class Recording Link */}
              {tutorial.recordingUrl && (
                <Link
                  to={`/courses/${courseId}/recordings?topicId=${tutorial.id}`}
                  className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-[#E52320] border border-red-200 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0"
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>Class Recording</span>
                </Link>
              )}
            </div>

            {/* 4 Content Mode Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar border-b border-gray-100 pb-1">
              <button
                type="button"
                onClick={() => setActiveTab('theory')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 shrink-0 ${
                  activeTab === 'theory'
                    ? 'bg-[#111827] text-white shadow-xs'
                    : 'text-[#4B5563] hover:bg-gray-100'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>1. Theory &amp; Concepts</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('editor')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 shrink-0 ${
                  activeTab === 'editor'
                    ? 'bg-[#111827] text-white shadow-xs'
                    : 'text-[#4B5563] hover:bg-gray-100'
                }`}
              >
                <Code2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>2. Monaco Code Sandbox</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('usecase')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 shrink-0 ${
                  activeTab === 'usecase'
                    ? 'bg-[#111827] text-white shadow-xs'
                    : 'text-[#4B5563] hover:bg-gray-100'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>3. Production Use Case</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('practice')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 shrink-0 ${
                  activeTab === 'practice'
                    ? 'bg-[#111827] text-white shadow-xs'
                    : 'text-[#4B5563] hover:bg-gray-100'
                }`}
              >
                <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                <span>4. Guided Practice (5 Programs)</span>
              </button>
            </div>
          </div>

          {/* TAB 1: Theory & Concepts */}
          {activeTab === 'theory' && (
            <div className="space-y-4">
              {/* Learning Objectives */}
              {tutorial.content.learningObjectives && tutorial.content.learningObjectives.length > 0 && (
                <div className="bg-red-50/60 border border-red-100 rounded-2xl p-5 space-y-2.5">
                  <span className="text-xs font-black uppercase tracking-wider text-[#E52320] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#E52320]" />
                    Learning Objectives
                  </span>
                  <ul className="space-y-1.5 text-xs text-[#1F2937]">
                    {tutorial.content.learningObjectives.map((obj, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <RichLessonText text={obj} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Concept in Plain Terms */}
              <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-xs space-y-3">
                <span className="text-xs font-black uppercase tracking-wider text-[#E52320] flex items-center gap-1.5">
                  <FileText className="w-4 h-4" />
                  Concept in Plain Terms
                </span>
                <RichLessonText
                  text={tutorial.content.simpleExplanation}
                  className="text-xs sm:text-sm text-[#374151] leading-relaxed"
                />
              </div>

              {/* Why This Matters */}
              {tutorial.content.whyThisMatters && (
                <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-xs space-y-2.5">
                  <span className="text-xs font-black uppercase tracking-wider text-[#4B5563]">
                    Why This Matters in Software Engineering
                  </span>
                  <div className="text-xs sm:text-sm text-[#4B5563] leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <RichLessonText text={tutorial.content.whyThisMatters} />
                  </div>
                </div>
              )}

              {/* Formal Code Syntax */}
              {tutorial.content.syntaxExplanation && (
                <div className="bg-[#111827] rounded-2xl p-5 border border-gray-800 text-white shadow-md space-y-3">
                  <div className="flex items-center justify-between border-b border-gray-800 pb-2.5">
                    <div className="flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs font-mono font-bold text-gray-300">
                        Formal Executable Syntax
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(tutorial.content.syntaxExplanation)}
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
                          <span>Copy Syntax</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="text-xs font-mono text-emerald-300 overflow-x-auto whitespace-pre-wrap leading-relaxed bg-[#0B0F19] p-4 rounded-xl border border-gray-800/80">
                    {tutorial.content.syntaxExplanation}
                  </pre>
                </div>
              )}

              {/* Line-by-Line Breakdown */}
              {tutorial.content.lineByLineExplanation && tutorial.content.lineByLineExplanation.length > 0 && (
                <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-xs space-y-3">
                  <span className="text-xs font-black uppercase tracking-wider text-[#111827]">
                    Line-by-Line Execution Breakdown
                  </span>
                  <div className="space-y-2">
                    {tutorial.content.lineByLineExplanation.map((item) => (
                      <div
                        key={item.line}
                        className="p-3 bg-gray-50 border border-gray-200 rounded-xl text-xs space-y-1"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] font-bold bg-white text-[#E52320] px-2 py-0.5 rounded border border-gray-200">
                            Line {item.line}
                          </span>
                          <code className="font-mono text-[11px] text-[#111827] font-semibold">
                            {item.code}
                          </code>
                        </div>
                        <p className="text-[#4B5563] pl-1">{item.explanation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Common Mistakes */}
              {tutorial.content.commonMistakes && tutorial.content.commonMistakes.length > 0 && (
                <div className="bg-amber-50/60 border border-amber-200 rounded-2xl p-6 shadow-xs space-y-3">
                  <span className="text-xs font-black uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-700" />
                    Common Mistakes &amp; Pro Tips
                  </span>
                  <div className="space-y-2.5">
                    {tutorial.content.commonMistakes.map((m, idx) => (
                      <div key={idx} className="p-3 bg-white rounded-xl border border-amber-200 text-xs space-y-1">
                        <p className="font-bold text-red-700 flex items-center gap-1">
                          <span>&times;</span> {m.mistake}
                        </p>
                        <p className="text-emerald-700 font-semibold flex items-center gap-1">
                          <span>&check;</span> {m.fix}
                        </p>
                        <p className="text-gray-500 text-[11px] italic">{m.why}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Monaco Coding Sandbox */}
          {activeTab === 'editor' && (
            <div className="space-y-4">
              <Card className="p-4 space-y-3 bg-[#1E1E1E] text-white border-gray-800">
                <div className="flex items-center justify-between border-b border-gray-800 pb-2">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-mono font-bold text-gray-200">
                      main.py &bull; Python Sandbox
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleResetCode}
                      className="text-gray-400 hover:text-white text-xs"
                      leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                    >
                      Reset
                    </Button>
                    <Button
                      onClick={handleRunCode}
                      isLoading={isRunning}
                      size="sm"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                      leftIcon={<Play className="w-3.5 h-3.5 fill-white" />}
                    >
                      Run Code
                    </Button>
                  </div>
                </div>

                <div className="h-72 rounded-xl overflow-hidden border border-gray-800">
                  <MonacoCodeEditor
                    code={userCode}
                    onChange={(val) => setUserCode(val || '')}
                    language="python"
                    height="100%"
                  />
                </div>

                {/* Console Output */}
                <div className="pt-2">
                  <OutputConsole result={executionResult} isLoading={isRunning} />
                </div>
              </Card>
            </div>
          )}

          {/* TAB 3: Production Use Case */}
          {activeTab === 'usecase' && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-xs space-y-3">
                <span className="text-xs font-black uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Real-World Enterprise Application
                </span>
                <h3 className="text-base font-extrabold text-[#111827]">
                  {tutorial.content.realWorldApplication || 'Software Architecture Implementation'}
                </h3>
                <p className="text-xs text-[#4B5563] leading-relaxed">
                  Demonstrates how concepts from {tutorial.content.title} are deployed in production systems at modern tech companies to process student data, automate billing, and secure web services.
                </p>
                <div className="bg-[#111827] text-emerald-300 p-4 rounded-xl font-mono text-xs border border-gray-800">
                  <pre>{tutorial.defaultCode}</pre>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Guided Practice Challenges (5 Programs) */}
          {activeTab === 'practice' && (
            <div className="space-y-4">
              {/* Exercise Selector Pills */}
              {tutorial.exercises && tutorial.exercises.length > 0 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {tutorial.exercises.map((ex, idx) => {
                    const isExDone = completedExerciseIds.has(ex.id);
                    const isSelected = selectedExerciseIndex === idx;
                    return (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => handleSelectExercise(idx)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 ${
                          isSelected
                            ? 'bg-[#E52320] text-white shadow-xs'
                            : 'bg-white border border-gray-200 text-[#374151] hover:bg-gray-100'
                        }`}
                      >
                        {isExDone ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <span className="w-3.5 h-3.5 rounded-full border border-gray-300 text-[10px] flex items-center justify-center">
                            {idx + 1}
                          </span>
                        )}
                        <span>Program {idx + 1}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Active Exercise Card */}
              {activeExercise && (
                <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-xs space-y-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-md border border-amber-200">
                        {activeExercise.difficulty} Challenge
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-[#111827]">
                      {activeExercise.title}
                    </h3>
                    <p className="text-xs text-[#4B5563] leading-relaxed">
                      {activeExercise.description}
                    </p>
                  </div>

                  {/* Monaco Editor for Exercise */}
                  <div className="h-64 rounded-xl overflow-hidden border border-gray-300">
                    <MonacoCodeEditor
                      code={userCode}
                      onChange={(val) => setUserCode(val || '')}
                      language="python"
                      height="100%"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleResetCode}
                      leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                    >
                      Reset Starter Code
                    </Button>
                    <Button
                      onClick={handleRunCode}
                      isLoading={isRunning}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                      leftIcon={<Play className="w-3.5 h-3.5 fill-white" />}
                    >
                      Run &amp; Test Solution
                    </Button>
                  </div>

                  {/* Test Results Output */}
                  <TestResultsPanel result={executionResult} />
                </div>
              )}
            </div>
          )}

          {/* ============================================================== */}
          {/* 3. STICKY BOTTOM ACTION BAR (Coursera / NxtWave Flow) */}
          {/* ============================================================== */}
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 sticky bottom-4 z-20">
            {/* Previous Topic Button */}
            <button
              type="button"
              disabled={!prevTopicMeta}
              onClick={() => prevTopicMeta && navigate(`/courses/${courseId}/learn/${prevTopicMeta.id}`)}
              className="w-full sm:w-auto px-4 py-2 border border-gray-300 text-[#374151] hover:bg-gray-50 disabled:opacity-30 disabled:hover:bg-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="truncate max-w-[180px]">
                {prevTopicMeta ? `Prev: ${prevTopicMeta.displayOrder} ${prevTopicMeta.title}` : 'First Topic'}
              </span>
            </button>

            {/* Middle: Checkmark Status & Index */}
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-[#6B7280]">
                Topic {currentTopicIndex >= 0 ? currentTopicIndex + 1 : 1} of {totalCourseTopics}
              </span>
              <button
                type="button"
                onClick={() => handleToggleCompletion(currentTopicId)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border ${
                  isCurrentTopicDone
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                    : 'bg-gray-100 text-[#374151] border-gray-200 hover:bg-gray-200'
                }`}
              >
                {isCurrentTopicDone ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 fill-emerald-100" />
                    <span>Completed &check;</span>
                  </>
                ) : (
                  <>
                    <Circle className="w-4 h-4 text-gray-400" />
                    <span>Mark Done</span>
                  </>
                )}
              </button>
            </div>

            {/* Next Topic Button: Complete & Continue */}
            <button
              type="button"
              onClick={handleCompleteAndNext}
              className="w-full sm:w-auto px-6 py-2.5 bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-black rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition"
            >
              <span className="truncate max-w-[200px]">
                {nextTopicMeta
                  ? isCurrentTopicDone
                    ? `Next: ${nextTopicMeta.displayOrder} ${nextTopicMeta.title} →`
                    : `Complete & Next: ${nextTopicMeta.displayOrder} →`
                  : 'Complete Module 🎉'}
              </span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Code Attempt History Modal */}
      <AttemptHistoryModal
        isOpen={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
        attempts={attemptHistory}
        onRestoreCode={(code) => setUserCode(code)}
      />
    </div>
  );
};
