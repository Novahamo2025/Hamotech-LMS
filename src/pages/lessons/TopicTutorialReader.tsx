import React, { useState, useEffect } from 'react';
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
import { Badge } from '../../components/common/Badge';
import { Spinner } from '../../components/common/Spinner';
import { 
  Play, 
  RotateCcw, 
  Lightbulb, 
  CheckCircle2, 
  ChevronRight, 
  ChevronLeft, 
  BookOpen, 
  Video, 
  Terminal, 
  HelpCircle, 
  Sparkles, 
  History, 
  Code2, 
  AlertTriangle, 
  Gamepad2, 
  FileText,
  Lock,
  ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { cn } from '../../utils/cn';

export const TopicTutorialReader: React.FC = () => {
  const { topicId = 'top_11', courseId = 'crs_py_101' } = useParams<{ topicId?: string; courseId?: string }>();
  const navigate = useNavigate();
  const { currentLanguage } = useLanguage();
  const { completedExerciseIds, markExerciseCompleted, markTopicCompleted } = useLearning();

  // State
  const [tutorial, setTutorial] = useState<TopicTutorial | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedExerciseIndex, setSelectedExerciseIndex] = useState<number>(0);
  const [userCode, setUserCode] = useState<string>('');
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null);
  const [rightPanelTab, setRightPanelTab] = useState<'console' | 'tests' | 'hints' | 'game'>('console');
  const [showHistoryModal, setShowHistoryModal] = useState<boolean>(false);
  const [attemptHistory, setAttemptHistory] = useState<CodeAttempt[]>([]);
  const [isCompletedSuccess, setIsCompletedSuccess] = useState<boolean>(false);
  const [mobileActivePanel, setMobileActivePanel] = useState<'syllabus' | 'tutorial' | 'editor'>('tutorial');

  // Fetch tutorial data whenever topicId or language changes (preserving code & exercise selection)
  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      setIsLoading(true);
      try {
        const [tutData, modData] = await Promise.all([
          lessonService.getTopicTutorial(topicId, currentLanguage),
          moduleService.getModulesByCourse(courseId)
        ]);

        if (isMounted) {
          setTutorial(tutData);
          setModules(modData);

          // Default user code to active exercise starter code or topic default code
          if (tutData.exercises && tutData.exercises.length > 0) {
            setUserCode(tutData.exercises[selectedExerciseIndex]?.starterCode || tutData.defaultCode);
          } else {
            setUserCode(tutData.defaultCode);
          }
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    loadData();
    return () => { isMounted = false; };
  }, [topicId, currentLanguage, courseId]);

  // When changing exercise, switch code
  const handleSelectExercise = (index: number) => {
    if (!tutorial?.exercises?.[index]) return;
    setSelectedExerciseIndex(index);
    setUserCode(tutorial.exercises[index].starterCode);
    setExecutionResult(null);
    // On small screens, navigate straight to the editor panel for immediate coding
    setMobileActivePanel('editor');
  };

  // Run code against execution sandbox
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

      // If all tests passed, mark exercise completed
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

  const handleOpenHistory = async () => {
    const activeEx = tutorial?.exercises?.[selectedExerciseIndex];
    if (activeEx) {
      const history = await codingService.getAttemptHistory(activeEx.id);
      setAttemptHistory(history);
      setShowHistoryModal(true);
    }
  };

  const handleTopicComplete = async () => {
    if (!tutorial) return;
    setIsCompletedSuccess(true);
    markTopicCompleted(tutorial.id);
    confetti({ particleCount: 100, spread: 90 });
    await lessonService.completeTopic(tutorial.id);
  };

  if (isLoading || !tutorial) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Spinner size="lg" text="Loading 3-Panel Python Learning Workspace..." />
      </div>
    );
  }

  const activeExercise: PracticalExercise | undefined = tutorial.exercises[selectedExerciseIndex];
  const isExerciseDone = activeExercise ? completedExerciseIds.has(activeExercise.id) : false;

  return (
    <div className="flex flex-col gap-4">
      {/* Top Banner Navigation & Breadcrumbs */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white px-4 py-2.5 rounded-xl border border-[#E5E7EB] shadow-2xs">
        <div className="flex items-center gap-2 text-xs">
          <Link to={`/courses/${courseId}/syllabus`} className="text-[#737B88] hover:text-[#D92332] font-medium flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5 text-[#D92332]" />
            Syllabus
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          <Link to={`/courses/${courseId}/modules`} className="text-[#737B88] hover:text-[#D92332] font-medium">
            {tutorial.moduleTitle.split(':')[0]}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          <span className="text-[#20242B] font-bold truncate max-w-xs sm:max-w-md">
            {tutorial.content.title}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          {tutorial.recordingUrl && (
            <Link
              to={`/courses/${courseId}/recordings?topicId=${tutorial.id}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors border border-red-200"
            >
              <Video className="w-3.5 h-3.5 text-[#D92332]" />
              Watch Class Recording
            </Link>
          )}
        </div>
      </div>

      {/* Responsive Viewport Switcher for Mobile & Tablet (< lg) */}
      <div className="lg:hidden flex items-center bg-white p-1 rounded-xl border border-gray-200 shadow-2xs">
        <button
          onClick={() => setMobileActivePanel('syllabus')}
          className={cn(
            'flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all',
            mobileActivePanel === 'syllabus'
              ? 'bg-[#D92332] text-white shadow-xs'
              : 'text-gray-600 hover:text-gray-900'
          )}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Syllabus</span>
        </button>
        <button
          onClick={() => setMobileActivePanel('tutorial')}
          className={cn(
            'flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all',
            mobileActivePanel === 'tutorial'
              ? 'bg-[#D92332] text-white shadow-xs'
              : 'text-gray-600 hover:text-gray-900'
          )}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Tutorial</span>
        </button>
        <button
          onClick={() => setMobileActivePanel('editor')}
          className={cn(
            'flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all',
            mobileActivePanel === 'editor'
              ? 'bg-[#D92332] text-white shadow-xs'
              : 'text-gray-600 hover:text-gray-900'
          )}
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>Code Editor</span>
        </button>
      </div>

      {/* 3-COLUMN LEARNING WORKSPACE GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* ========================================================= */}
        {/* LEFT PANEL: Syllabus, Module Navigation & Topics (Col 3) */}
        {/* ========================================================= */}
        <div className={cn('lg:col-span-3 space-y-4', mobileActivePanel !== 'syllabus' && 'hidden lg:block')}>
          <Card className="p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <span className="text-xs font-bold uppercase tracking-wider text-[#737B88]">
                Module Topics
              </span>
              <span className="text-[10px] bg-red-50 text-[#D92332] font-semibold px-2 py-0.5 rounded-full">
                Module 2
              </span>
            </div>

            {/* List of Module 2 Topics */}
            <div className="space-y-1 max-h-[calc(100vh-16rem)] overflow-y-auto pr-1">
              {modules.find((m) => m.id === 'mod_02')?.topics.map((t, idx) => {
                const isActive = t.id === topicId;
                return (
                  <Link
                    key={t.id}
                    to={`/courses/${courseId}/learn/${t.id}`}
                    className={`flex items-start gap-2.5 p-2.5 rounded-lg text-xs transition-all ${
                      isActive
                        ? 'bg-red-50/90 text-[#D92332] font-bold border-l-3 border-[#D92332] shadow-2xs'
                        : 'text-[#20242B] hover:bg-gray-50'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      {t.isCompleted ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <span className="w-3.5 h-3.5 rounded-full border border-gray-300 flex items-center justify-center text-[9px] text-gray-500 font-bold">
                          {idx + 1}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="line-clamp-2 leading-snug">{t.title}</p>
                      <div className="flex items-center gap-2 text-[10px] text-[#737B88] font-normal mt-1">
                        <span>{t.durationMinutes} mins</span>
                        {t.hasPractice && <span className="text-[#D92332]">&bull; 5 Exercises</span>}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Other Modules Shortcut */}
            <div className="pt-2 border-t border-gray-100">
              <Link
                to={`/courses/${courseId}/modules`}
                className="text-xs font-bold text-[#D92332] hover:underline flex items-center justify-between"
              >
                <span>View All 4 Modules</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </Card>

          {/* Quick Assessment Checklist Card */}
          <Card className="p-4 bg-gradient-to-br from-white to-gray-50 space-y-2.5">
            <h5 className="text-xs font-bold text-[#20242B]">Module 2 Milestones</h5>
            <div className="space-y-1.5 text-xs text-[#737B88]">
              <div className="flex items-center justify-between">
                <span>Topics Mastered</span>
                <strong className="text-[#20242B]">5 / 8</strong>
              </div>
              <div className="flex items-center justify-between">
                <span>5-Program Practice</span>
                <strong className="text-emerald-600">2 / 5 Complete</strong>
              </div>
              <div className="flex items-center justify-between">
                <span>Pass Requirement</span>
                <strong className="text-[#D92332]">70% in Mock Exam</strong>
              </div>
            </div>
          </Card>
        </div>

        {/* ========================================================= */}
        {/* CENTER PANEL: Comprehensive 10-Section Topic Reader (Col 5) */}
        {/* ========================================================= */}
        <div className={cn('lg:col-span-5 space-y-5', mobileActivePanel !== 'tutorial' && 'hidden lg:block')}>
          <Card className="p-6 space-y-6">
            {/* 1. Topic Title & Language Pill */}
            <div className="space-y-2 border-b border-gray-100 pb-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#D92332] uppercase tracking-wider">
                  Lesson 3 &bull; Core Algorithmics
                </span>
                <span className="text-[11px] font-semibold bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full">
                  Lang: {tutorial.language.toUpperCase()}
                </span>
              </div>
              <h2 className="text-xl font-black text-[#20242B] tracking-tight leading-snug">
                {tutorial.content.title}
              </h2>
            </div>

            {/* 2. Learning Objectives */}
            <div className="space-y-2.5 p-4 bg-red-50/50 rounded-xl border border-red-100">
              <h4 className="text-xs font-bold text-[#D92332] uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Learning Objectives
              </h4>
              <ul className="space-y-1.5 text-xs text-[#20242B]">
                {tutorial.content.learningObjectives.map((obj, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 3. Simple Explanation */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[#737B88] uppercase tracking-wider">
                1. Concept in Simple Terms
              </h4>
              <p className="text-sm text-[#20242B] leading-relaxed">
                {tutorial.content.simpleExplanation}
              </p>
            </div>

            {/* 4. Why This Concept Matters */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[#737B88] uppercase tracking-wider">
                2. Why This Concept Matters
              </h4>
              <p className="text-xs text-[#737B88] leading-relaxed bg-gray-50 p-3.5 rounded-xl border border-gray-200">
                {tutorial.content.whyThisMatters}
              </p>
            </div>

            {/* 5. Syntax Structure */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[#737B88] uppercase tracking-wider">
                3. Formal Python Syntax
              </h4>
              <div className="bg-[#1E1E1E] text-gray-200 p-4 rounded-xl font-mono text-xs border border-gray-800 shadow-inner">
                <pre>{tutorial.content.syntaxExplanation}</pre>
              </div>
            </div>

            {/* 6. Line-by-Line Code Walkthrough */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[#737B88] uppercase tracking-wider">
                4. Line-by-Line Execution Breakdown
              </h4>
              <div className="space-y-2">
                {tutorial.content.lineByLineExplanation.map((item) => (
                  <div key={item.line} className="p-3 bg-white border border-[#E5E7EB] rounded-lg text-xs space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-bold bg-gray-100 text-[#D92332] px-1.5 py-0.5 rounded">
                        Line {item.line}
                      </span>
                      <code className="font-mono text-[#20242B] font-semibold">{item.code}</code>
                    </div>
                    <p className="text-[#737B88] text-[11px] pl-2">{item.explanation}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 7. Input / Output Examples */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[#737B88] uppercase tracking-wider">
                5. Input / Output Behavior Matrix
              </h4>
              <div className="border border-gray-200 rounded-xl overflow-hidden text-xs">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 border-b border-gray-200 text-[#737B88] text-[11px]">
                    <tr>
                      <th className="p-2.5">Input Expression</th>
                      <th className="p-2.5">Evaluated Output</th>
                      <th className="p-2.5">Behavioral Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {tutorial.content.inputOutputExamples.map((ex, i) => (
                      <tr key={i} className="hover:bg-gray-50/50">
                        <td className="p-2.5 font-mono text-[#20242B] font-semibold">{ex.input}</td>
                        <td className="p-2.5 font-mono text-emerald-700">{ex.output}</td>
                        <td className="p-2.5 text-[#737B88] text-[11px]">{ex.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 8. Common Traps & Antipatterns */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[#737B88] uppercase tracking-wider flex items-center gap-1.5 text-rose-700">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                6. Common Developer Mistakes & Antipatterns
              </h4>
              <div className="space-y-2">
                {tutorial.content.commonMistakes.map((m, i) => (
                  <div key={i} className="p-3 bg-rose-50/40 border border-rose-200 rounded-lg text-xs space-y-1">
                    <p className="font-bold text-rose-900">Antipattern: {m.mistake}</p>
                    <p className="text-[#20242B] font-medium text-[11px]">Best Practice Fix: {m.fix}</p>
                    <p className="text-rose-700 text-[10px]">Reason: {m.why}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 9. Real-World Enterprise Application */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[#737B88] uppercase tracking-wider">
                7. Real-world Enterprise Application
              </h4>
              <p className="text-xs text-[#20242B] leading-relaxed bg-blue-50/50 p-3.5 rounded-xl border border-blue-200">
                {tutorial.content.realWorldApplication}
              </p>
            </div>

            {/* 10. Five Practical Exercises Selector */}
            <div className="space-y-3 pt-4 border-t border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-[#20242B] uppercase tracking-wider">
                    8. Five Practical Coding Exercises
                  </h4>
                  <p className="text-[11px] text-[#737B88]">
                    Select an exercise below to load it into the right-side Python Monaco sandbox.
                  </p>
                </div>
                <span className="text-xs font-bold text-[#D92332]">
                  {tutorial.exercises.filter((e) => completedExerciseIds.has(e.id)).length} / 5 Done
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                {tutorial.exercises.map((ex, idx) => {
                  const isSelected = selectedExerciseIndex === idx;
                  const isDone = completedExerciseIds.has(ex.id);
                  return (
                    <button
                      key={ex.id}
                      onClick={() => handleSelectExercise(idx)}
                      className={`p-2.5 rounded-xl border text-center transition-all ${
                        isSelected
                          ? 'border-[#D92332] bg-red-50 text-[#D92332] font-bold ring-1 ring-[#D92332]'
                          : isDone
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                          : 'border-gray-200 bg-white hover:border-gray-300 text-gray-700'
                      }`}
                    >
                      <div className="text-[10px] uppercase font-bold text-gray-500">Ex {idx + 1}</div>
                      <div className="text-xs font-bold flex items-center justify-center gap-1 mt-0.5">
                        {isDone && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                        {ex.difficulty}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Topic Completion Footer */}
            <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
              {tutorial.prevTopicId ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => navigate(`/courses/${courseId}/learn/${tutorial.prevTopicId}`)}
                  leftIcon={<ChevronLeft className="w-4 h-4" />}
                >
                  Previous Topic
                </Button>
              ) : <div />}

              <Button
                size="md"
                onClick={handleTopicComplete}
                leftIcon={<CheckCircle2 className="w-4 h-4" />}
              >
                {isCompletedSuccess ? 'Topic Completed!' : 'Mark Topic Complete'}
              </Button>

              {tutorial.nextTopicId ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => navigate(`/courses/${courseId}/learn/${tutorial.nextTopicId}`)}
                  rightIcon={<ChevronRight className="w-4 h-4" />}
                >
                  Next Topic
                </Button>
              ) : <div />}
            </div>
          </Card>
        </div>

        {/* ========================================================= */}
        {/* RIGHT PANEL: Monaco Sandbox & Test Execution Console (Col 4) */}
        {/* ========================================================= */}
        <div className={cn('lg:col-span-4 space-y-4 lg:sticky lg:top-20', mobileActivePanel !== 'editor' && 'hidden lg:block')}>
          <Card className="p-4 space-y-3 bg-white">
            {/* Editor Action Header */}
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-[#D92332]" />
                <span className="text-xs font-bold text-[#20242B] truncate max-w-[160px]">
                  {activeExercise ? activeExercise.title : 'Python Sandbox'}
                </span>
                {isExerciseDone && (
                  <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-1.5 py-0.5 rounded">
                    PASS
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleOpenHistory}
                  title="View Submission Attempts"
                  className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 text-xs"
                >
                  <History className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={handleResetCode}
                  title="Reset to Starter Code"
                  className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 text-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Active Exercise Prompt */}
            {activeExercise && (
              <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#20242B]">Exercise Instructions</span>
                  <Badge size="sm" variant={activeExercise.difficulty === 'Easy' ? 'success' : activeExercise.difficulty === 'Medium' ? 'warning' : 'danger'}>
                    {activeExercise.difficulty}
                  </Badge>
                </div>
                <p className="text-[#737B88] text-[11px] leading-relaxed">{activeExercise.description}</p>
              </div>
            )}

            {/* Monaco Python Editor */}
            <MonacoCodeEditor
              code={userCode}
              onChange={(val) => setUserCode(val || '')}
              height="280px"
            />

            {/* Execution Control Button */}
            <div className="flex items-center gap-2 pt-1">
              <Button
                onClick={handleRunCode}
                isLoading={isRunning}
                className="w-full"
                leftIcon={<Play className="w-4 h-4 fill-white" />}
              >
                Run Code & Test Cases
              </Button>
            </div>

            {/* Right Panel Tabs: Console | Test Cases | Hints | Game */}
            <div className="pt-2 border-t border-gray-100">
              <div className="flex items-center justify-between gap-1 bg-gray-100 p-1 rounded-lg text-xs">
                <button
                  onClick={() => setRightPanelTab('console')}
                  className={`flex-1 py-1 px-2 rounded-md font-semibold transition-all flex items-center justify-center gap-1 ${
                    rightPanelTab === 'console' ? 'bg-white text-[#20242B] shadow-2xs' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Terminal className="w-3 h-3" />
                  Console
                </button>
                <button
                  onClick={() => setRightPanelTab('tests')}
                  className={`flex-1 py-1 px-2 rounded-md font-semibold transition-all flex items-center justify-center gap-1 ${
                    rightPanelTab === 'tests' ? 'bg-white text-[#20242B] shadow-2xs' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  Tests ({executionResult ? `${executionResult.testsPassed}/${executionResult.totalTests}` : '4'})
                </button>
                <button
                  onClick={() => setRightPanelTab('hints')}
                  className={`flex-1 py-1 px-2 rounded-md font-semibold transition-all flex items-center justify-center gap-1 ${
                    rightPanelTab === 'hints' ? 'bg-white text-[#20242B] shadow-2xs' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Lightbulb className="w-3 h-3 text-amber-500" />
                  Hints
                </button>
                <button
                  onClick={() => setRightPanelTab('game')}
                  className={`flex-1 py-1 px-2 rounded-md font-semibold transition-all flex items-center justify-center gap-1 ${
                    rightPanelTab === 'game' ? 'bg-white text-[#20242B] shadow-2xs' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Gamepad2 className="w-3 h-3 text-purple-600" />
                  Game
                </button>
              </div>

              {/* Tab Panels */}
              <div className="pt-3">
                {rightPanelTab === 'console' && (
                  <OutputConsole result={executionResult} isLoading={isRunning} />
                )}

                {rightPanelTab === 'tests' && (
                  <TestResultsPanel result={executionResult} />
                )}

                {rightPanelTab === 'hints' && (
                  <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-xs space-y-2">
                    <div className="flex items-center gap-1.5 font-bold text-amber-900">
                      <Lightbulb className="w-4 h-4 text-amber-600" />
                      Algorithmic Guidance Hints:
                    </div>
                    {activeExercise?.hints && activeExercise.hints.length > 0 ? (
                      <ul className="list-disc pl-4 space-y-1 text-amber-900 text-[11px]">
                        {activeExercise.hints.map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-amber-800 text-[11px]">
                        Check the line-by-line section in the center panel for syntax details.
                      </p>
                    )}
                  </div>
                )}

                {rightPanelTab === 'game' && (
                  <div className="pt-1">
                    <MiniGamesHub />
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Attempt History Modal */}
      <AttemptHistoryModal
        isOpen={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
        attempts={attemptHistory}
        onRestoreCode={(code) => setUserCode(code)}
      />
    </div>
  );
};
