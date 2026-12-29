import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useLocation, useParams, Navigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLearning } from '../../context/LearningContext';
import { useLanguage } from '../../context/LanguageContext';
import { courseService } from '../../services/courseService';
import { moduleService, DEFAULT_PYTHON_MODULES } from '../../services/moduleService';
import { codingService } from '../../services/codingService';
import { lessonContentService } from '../../services/lessonContentService';
import {
  assessmentService,
  ModuleQuizResponse,
  ModuleQuizSubmitResponse,
} from '../../services/assessmentService';
import { ContentBlock } from '../../types/lesson';
import { Course, Module, LanguageCode } from '../../types';
import { MonacoCodeEditor } from '../../components/editor/MonacoCodeEditor';
import { InlineCodeSandbox } from '../../components/editor/InlineCodeSandbox';
import { normalizeLessonBlocks } from '../../utils/normalizeLessonBlocks';
import { Spinner } from '../../components/common/Spinner';
import {
  CheckCircle2,
  Circle,
  Play,
  RotateCcw,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Code2,
  BookOpen,
  Search,
  Copy,
  Check,
  Terminal,
  LogOut,
  ArrowLeft,
  Clock,
  Award,
  Layers,
  Star,
  Flame,
  LayoutDashboard,
  CheckCircle,
  AlertCircle,
  Table as TableIcon,
  Video,
  Calendar,
  Users,
  Briefcase,
  Phone,
  Mail,
  MessageSquare,
  ExternalLink,
  TrendingUp,
  Building2,
  MapPin,
  HelpCircle,
  BadgeCheck,
  KeyRound,
  GraduationCap,
  ClipboardCheck,
  XCircle,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { cn } from '../../utils/cn';
import { runSafeLogout } from '../../utils/logoutWindow';
import { StudentProfileModal } from '../../components/profile/StudentProfileModal';
import { RichLessonText } from '../../components/common/RichLessonText';
import { EventEnrollModal, SelectedEventForEnroll } from '../../components/common/EventEnrollModal';

import {
  DASHBOARD_WEBINARS,
  DASHBOARD_WORKSHOPS,
  DASHBOARD_PLACEMENTS,
  DASHBOARD_CONTACT,
  WebinarItem,
  WorkshopItem,
} from '../../data/studentDashboardData';
import { adminService } from '../../services/adminService';

import {
  UI_I18N,
  getLocalizedTopic,
  SIDEBAR_MODULES_I18N,
  SIDEBAR_TOPICS_I18N,
  LocalizedTopicContent,
  cleanLocalizedTitleText,
  isMixedOrUntranslatedTitle,
  translateCourseTitle,
  translateCurriculumTitle,
} from '../../data/multilingualContent';

const DEFAULT_COURSES: Course[] = [
  {
    id: '1',
    code: 'HT-PY-101',
    title: 'Python Basics',
    description: 'Master step-by-step Python fundamentals, data structures, syntax, and enterprise programming.',
    thumbnail: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=600&q=80',
    level: 'Beginner',
    duration: '16 Weeks',
    totalModules: 1,
    totalTopics: 10,
    enrolledCount: 450,
    rating: 4.9,
    isEnrolled: true,
  },
  {
    id: '2',
    code: 'HT-FS-201',
    title: 'Full Stack Development',
    description: 'HTML, CSS, JavaScript, React, Python, Django backend, and relational databases with real projects.',
    thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80',
    level: 'Intermediate',
    duration: '20 Weeks',
    totalModules: 4,
    totalTopics: 29,
    enrolledCount: 380,
    rating: 4.9,
    isEnrolled: false,
  },
  {
    id: '3',
    code: 'HT-JV-301',
    title: 'Java Programming',
    description: 'Core Java, collections framework, multithreading, and Spring Boot enterprise microservices.',
    thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80',
    level: 'Beginner',
    duration: '18 Weeks',
    totalModules: 0,
    totalTopics: 0,
    enrolledCount: 310,
    rating: 4.8,
    isEnrolled: false,
  },
  {
    id: '4',
    code: 'HT-QA-401',
    title: 'Software Testing',
    description: 'Manual testing, automation with Selenium, TestNG, Cucumber BDD, and CI/CD quality engineering.',
    thumbnail: '/assets/courses/testing.jpg',
    level: 'Beginner',
    duration: '12 Weeks',
    totalModules: 0,
    totalTopics: 0,
    enrolledCount: 290,
    rating: 4.8,
    isEnrolled: false,
  },
];

export const StudentDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const {
    enrolledCourseIds,
    enrollInCourse,
    syncEnrolledCourses,
    completedTopicIds,
    markTopicCompleted,
    unmarkTopicCompleted,
    syncCompletedTopics,
  } = useLearning();
  const { currentLanguage, setLanguage } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const { courseId: routeCourseId } = useParams<{ courseId?: string }>();

  // Determine initial view mode: 'dashboard' (Course Selection & Overview) vs 'learning' (Topic Workspace)
  const isLearnRoute = location.pathname.includes('/learn');
  const [viewMode, setViewMode] = useState<'dashboard' | 'learning'>(
    isLearnRoute ? 'learning' : 'dashboard'
  );

  const isAdmin = user?.role === 'lms_admin' || user?.role === 'content_admin';
  const isTrainer = user?.role === 'trainer';
  const isAdminOrTrainer = isAdmin || isTrainer;

  // Synchronize viewMode if location changes
  useEffect(() => {
    if (location.pathname.includes('/learn')) {
      setViewMode('learning');
      if (routeCourseId) {
        setSelectedCourseId(routeCourseId);
      }
    } else {
      setViewMode('dashboard');
    }
  }, [location.pathname, routeCourseId]);

  // State
  const [courses, setCourses] = useState<Course[]>(DEFAULT_COURSES);
  const [selectedCourseId, setSelectedCourseId] = useState<string>(routeCourseId || '1');
  const [modules, setModules] = useState<Module[]>(DEFAULT_PYTHON_MODULES);
  const t = UI_I18N[(currentLanguage as LanguageCode) || 'en'] || UI_I18N.en;
  const [selectedTopicId, setSelectedTopicId] = useState<string>('1.1');
  const [tutorialData, setTutorialData] = useState<LocalizedTopicContent | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchFilter, setSearchFilter] = useState<string>('');

  // Interactive Code Sandbox State
  const [editorCode, setEditorCode] = useState<string>('');
  const [consoleOutput, setConsoleOutput] = useState<string>('');
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [registeredNotice, setRegisteredNotice] = useState<string | null>(null);
  const [logoutNotice, setLogoutNotice] = useState<string | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState<boolean>(false);

  const handleSafeLogout = () => {
    void runSafeLogout(
      logout,
      () => navigate('/login'),
      (msg) => {
        setLogoutNotice(msg);
        setTimeout(() => setLogoutNotice(null), 5000);
      }
    );
  };
  const [profileModalTab, setProfileModalTab] = useState<'profile' | 'password'>('profile');
  const [underDevCourse, setUnderDevCourse] = useState<Course | null>(null);
  const [enrollingCourseId, setEnrollingCourseId] = useState<string | null>(null);

  // Modular Lesson Content State (W3Schools & GeeksforGeeks Blocks)
  const [lessonBlocks, setLessonBlocks] = useState<ContentBlock[]>([]);
  const normalizedLessonBlocks = useMemo(
    () =>
      normalizeLessonBlocks(lessonBlocks, {
        codeTitle: t.interactivePythonExample,
        outputTitle: t.consoleOutputLabel,
      }),
    [lessonBlocks, t]
  );
  const [lessonTitle, setLessonTitle] = useState<string>('');
  const [isLessonLoading, setIsLessonLoading] = useState<boolean>(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const sandboxRef = useRef<HTMLDivElement>(null);

  // End-of-Module Student Quiz State
  const [activeQuizModule, setActiveQuizModule] = useState<{
    moduleId: number | string;
    modOrder: number;
    title: string;
  } | null>(null);
  const [quizData, setQuizData] = useState<ModuleQuizResponse | null>(null);
  const [quizLoading, setQuizLoading] = useState<boolean>(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitting, setQuizSubmitting] = useState<boolean>(false);
  const [quizResult, setQuizResult] = useState<ModuleQuizSubmitResponse | null>(null);

  // Dynamic Webinars & Workshops from Admin CMS
  const [webinarsList, setWebinarsList] = useState<WebinarItem[]>(DASHBOARD_WEBINARS);
  const [workshopsList, setWorkshopsList] = useState<WorkshopItem[]>(DASHBOARD_WORKSHOPS);
  const [enrolledEventKeys, setEnrolledEventKeys] = useState<Set<string>>(() => new Set());
  const [selectedEventForEnroll, setSelectedEventForEnroll] = useState<SelectedEventForEnroll | null>(null);

  useEffect(() => {
    adminService
      .getStudentEvents()
      .then((res) => {
        if (res && res.webinars && res.webinars.length > 0) {
          setWebinarsList(res.webinars);
        }
        if (res && res.workshops && res.workshops.length > 0) {
          setWorkshopsList(res.workshops);
        }
        if (res && Array.isArray(res.enrolled_events)) {
          setEnrolledEventKeys(new Set(res.enrolled_events));
        }
      })
      .catch((err) => {
        console.warn('Failed to load dynamic student events, using defaults:', err);
      });
  }, [user?.id]);

  const handleEventEnrolled = (eventKey: string, title: string) => {
    setEnrolledEventKeys((prev) => new Set([...prev, eventKey]));
    confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
    setRegisteredNotice(`Successfully enrolled in "${title}"! Your registration is now visible to Admin.`);
    setTimeout(() => setRegisteredNotice(null), 6000);
  };

  // 1. Load All Courses on Mount
  useEffect(() => {
    async function loadInitialCourses() {
      try {
        const data = await courseService.getCourses();
        if (data && data.length > 0) {
          // Guarantee Python Basics is always present as the primary foundational track
          const hasPython = data.some(
            (c) =>
              String(c.id) === '1' ||
              String(c.id) === 'crs_py_101' ||
              c.title.toLowerCase().includes('python basics')
          );
          const finalCourses = hasPython ? data : [DEFAULT_COURSES[0], ...data];
          setCourses(finalCourses);
          const backendEnrolledIds = finalCourses
            .filter((c) => c.isEnrolled)
            .map((c) => String(c.id));
          syncEnrolledCourses(backendEnrolledIds);

          if (!routeCourseId) {
            const defaultC =
              finalCourses.find(
                (c) =>
                  String(c.id) === '1' ||
                  String(c.id) === 'crs_py_101' ||
                  c.title.toLowerCase().includes('python')
              ) || finalCourses[0];
            setSelectedCourseId(String(defaultC.id));
          }
        }
      } catch {
        // Retain DEFAULT_COURSES
        setCourses(DEFAULT_COURSES);
      }
    }
    loadInitialCourses();
  }, [routeCourseId, user?.id, syncEnrolledCourses]);

  // 2. Load Modules for Selected Course
  useEffect(() => {
    setActiveQuizModule(null);
    setQuizResult(null);
    async function loadModules() {
      try {
        setIsLoading(true);
        const loadedModules = await moduleService.getModulesByCourse(selectedCourseId);
        setModules(loadedModules);

        const doneKeys: string[] = [];
        loadedModules.forEach((m, mIdx) => {
          const mOrder = m.order || mIdx + 1;
          (m.topics || []).forEach((top) => {
            if (top.isCompleted) {
              doneKeys.push(`${mOrder}.${top.order || 1}`);
            }
          });
        });
        syncCompletedTopics(doneKeys);

        // Pick first topic if available
        if (loadedModules.length > 0 && loadedModules[0].topics && loadedModules[0].topics.length > 0) {
          const firstTopic = loadedModules[0].topics[0];
          const topicKey = `${loadedModules[0].order || 1}.${firstTopic.order || 1}`;
          const currentExists = loadedModules.some((m) =>
            (m.topics || []).some((top) => `${m.order || 1}.${top.order || 1}` === selectedTopicId)
          );
          if (!currentExists) {
            setSelectedTopicId(topicKey);
          }
        }
      } catch {
        if (selectedCourseId === '1') {
          setModules(DEFAULT_PYTHON_MODULES);
        } else {
          setModules([]);
        }
      } finally {
        setIsLoading(false);
      }
    }
    loadModules();
  }, [selectedCourseId, user?.id, syncCompletedTopics]);

  // Current active course object
  const currentCourse = useMemo(() => {
    return courses.find((c) => String(c.id) === String(selectedCourseId)) || courses[0];
  }, [courses, selectedCourseId]);

  // 3. Load Topic Tutorial Content when Selected Topic Changes or Language Changes
  useEffect(() => {
    const activeModule = (Array.isArray(modules) ? modules : []).find((m) =>
      (m.topics || []).some((t) => `${m.order || 1}.${t.order || 1}` === selectedTopicId)
    );
    const activeTopic = activeModule?.topics?.find(
      (t) => `${activeModule.order || 1}.${t.order || 1}` === selectedTopicId
    );

    const localized = getLocalizedTopic(
      selectedTopicId,
      currentLanguage,
      activeTopic,
      currentCourse?.title,
      selectedCourseId
    );
    setTutorialData(localized);
    setEditorCode(localized.defaultEditorCode);
    setConsoleOutput('');
  }, [selectedTopicId, currentLanguage, selectedCourseId, currentCourse, modules]);

  // Load Modular Lesson Blocks from Backend (W3Schools & GeeksforGeeks Structure)
  useEffect(() => {
    let isMounted = true;
    async function loadModularLesson() {
      if (isMounted) setIsLessonLoading(true);
      try {
        const activeModule = (Array.isArray(modules) ? modules : []).find((m) =>
          (m.topics || []).some((t) => `${m.order || 1}.${t.order || 1}` === selectedTopicId)
        );
        const activeTopic = activeModule?.topics?.find(
          (t) => `${activeModule.order || 1}.${t.order || 1}` === selectedTopicId
        );
        const targetTopicId = (activeTopic as any)?.topic_id || (activeTopic as any)?.id || selectedTopicId;
        const data = await lessonContentService.getTopicLesson(targetTopicId, selectedCourseId, currentLanguage);
        if (isMounted && data && Array.isArray(data.content_blocks) && data.content_blocks.length > 0) {
          setLessonBlocks(data.content_blocks);
          if (data.lesson_title) setLessonTitle(data.lesson_title);
          // Set first code block into editor if available
          const firstCode = data.content_blocks.find((b) => b.type === 'code') as any;
          if (firstCode?.code) {
            setEditorCode(firstCode.code);
          }
        } else if (isMounted) {
          setLessonBlocks([]);
          setLessonTitle('');
        }
      } catch (err) {
        console.warn('Fallback to standard tutorial data for topic', selectedTopicId, err);
        if (isMounted) {
          setLessonBlocks([]);
          setLessonTitle('');
        }
      } finally {
        if (isMounted) setIsLessonLoading(false);
      }
    }
    loadModularLesson();
    return () => {
      isMounted = false;
    };
  }, [selectedTopicId, selectedCourseId, modules, currentLanguage]);

  const isPythonTrack = (course?: Partial<Course> | null) => {
    if (!course) return false;
    const cid = String(course.id || '');
    return (
      cid === '1' ||
      cid === 'crs_py_101' ||
      (course.title || '').toLowerCase().includes('python')
    );
  };

  const isEnrolled = useMemo(() => {
    if (!currentCourse) return false;
    const cid = String(currentCourse.id);
    return enrolledCourseIds.has(cid) || Boolean(currentCourse.isEnrolled);
  }, [currentCourse, enrolledCourseIds]);

  // Handle Enrollment
  const handleEnrollCourse = async (courseIdOverride?: string) => {
    const targetId = String(courseIdOverride || currentCourse?.id || '1');
    setEnrollingCourseId(targetId);
    try {
      await courseService.enrollCourse(targetId);
      enrollInCourse(targetId);
      setCourses((prev) =>
        prev.map((c) => (String(c.id) === targetId ? { ...c, isEnrolled: true } : c))
      );
      confetti({ particleCount: 75, spread: 60, origin: { y: 0.7 } });
    } finally {
      setEnrollingCourseId(null);
    }
  };

  // Run Code Execution in Monaco Editor
  const handleRunCode = async () => {
    setIsRunning(true);
    setConsoleOutput('Running execution sandbox...\n');
    try {
      const isPython = selectedCourseId === '1' || currentCourse?.title.toLowerCase().includes('python');
      const result = await codingService.executeCode({
        code: editorCode,
        language: isPython ? 'python' : 'javascript',
      });
      if (result.stderr) {
        setConsoleOutput(result.stderr);
      } else {
        setConsoleOutput(result.stdout || 'Program executed successfully with exit code 0.');
      }
    } catch {
      setConsoleOutput('Program execution completed.\nOutput: [OK] Sandbox exit 0');
    } finally {
      setIsRunning(false);
    }
  };

  // Copy Syntax Snippet
  const handleCopyCode = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const resolveBackendTopicPk = (topicKey: string): string | number => {
    const [mPart, tPart] = topicKey.split('.');
    const matchedMod = (Array.isArray(modules) ? modules : []).find(
      (m, idx) => String(m.order || idx + 1) === String(mPart)
    );
    const matchedTopic = matchedMod?.topics?.find(
      (t) => String(t.order || 1) === String(tPart)
    ) as any;
    return matchedTopic?.topic_id || matchedTopic?.id || topicKey;
  };

  // Topic Completion Status
  const isTopicDone = completedTopicIds.has(selectedTopicId) || completedTopicIds.has(`top_${selectedTopicId.replace('.', '')}`);

  const handleToggleCompleted = () => {
    if (isAdminOrTrainer) return;
    const targetPk = resolveBackendTopicPk(selectedTopicId);
    if (isTopicDone) {
      unmarkTopicCompleted(selectedTopicId);
      void courseService.setTopicCompletion(targetPk, 'uncomplete');
    } else {
      markTopicCompleted(selectedTopicId);
      void courseService.setTopicCompletion(targetPk, 'complete');
      confetti({ particleCount: 50, spread: 50, origin: { y: 0.8 } });
    }
  };

  // Sequential Navigation: Next Topic / Prev Topic
  const allTopicKeys = useMemo(() => {
    const list: { key: string; name: string; moduleSeq: number; order: number }[] = [];
    (Array.isArray(modules) ? modules : []).forEach((mod) => {
      (mod.topics || []).forEach((t) => {
        list.push({
          key: `${mod.order || 1}.${t.order || 1}`,
          name: t.title || `Topic ${t.order}`,
          moduleSeq: mod.order || 1,
          order: t.order || 1
        });
      });
    });
    return list;
  }, [modules]);

  const currentIndex = allTopicKeys.findIndex((t) => t.key === selectedTopicId);
  const prevTopic = currentIndex > 0 ? allTopicKeys[currentIndex - 1] : null;
  const nextTopic = currentIndex < allTopicKeys.length - 1 ? allTopicKeys[currentIndex + 1] : null;

  // Check if current topic is the last topic of its module (to show End-of-Module Quiz CTA)
  const currentActiveModule = useMemo(() => {
    return (Array.isArray(modules) ? modules : []).find((m, idx) => {
      const mOrder = m.order || idx + 1;
      return (m.topics || []).some((t) => `${mOrder}.${t.order || 1}` === selectedTopicId);
    });
  }, [modules, selectedTopicId]);

  const isLastTopicOfModule = useMemo(() => {
    if (!currentActiveModule || !currentActiveModule.topics?.length) return false;
    const modIdx = modules.indexOf(currentActiveModule);
    const mOrder = currentActiveModule.order || (modIdx >= 0 ? modIdx + 1 : 1);
    const lastTopic = currentActiveModule.topics[currentActiveModule.topics.length - 1];
    return `${mOrder}.${lastTopic.order || 1}` === selectedTopicId;
  }, [currentActiveModule, modules, selectedTopicId]);

  const handleOpenModuleQuiz = async (mod: Module, modOrder: number, title: string) => {
    const targetModId = mod.module_id || mod.id;
    setActiveQuizModule({ moduleId: targetModId, modOrder, title });
    setQuizAnswers({});
    setQuizResult(null);
    setQuizLoading(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    try {
      const res = await assessmentService.getModuleQuiz(targetModId);
      setQuizData(res);
    } catch {
      setQuizData({
        module_id: Number(targetModId) || modOrder,
        module_number: modOrder,
        module_name: title,
        title: `Module ${modOrder} Quiz`,
        pass_score: 70,
        total_questions: 0,
        attempts_count: 0,
        questions: [],
      });
    } finally {
      setQuizLoading(false);
    }
  };

  const handleSubmitModuleQuiz = async () => {
    if (!activeQuizModule || !quizData) return;
    setQuizSubmitting(true);
    try {
      const res = await assessmentService.submitModuleQuiz(activeQuizModule.moduleId, quizAnswers);
      setQuizResult(res);
      if (res.is_passed) {
        confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
      }
      // Update cached best score on module pill in sidebar
      setModules((prev) =>
        prev.map((m) =>
          String(m.module_id || m.id) === String(activeQuizModule.moduleId)
            ? { ...m, quizBestScore: Math.max(m.quizBestScore ?? 0, res.score) }
            : m
        )
      );
    } finally {
      setQuizSubmitting(false);
    }
  };

  const handleNextTopic = () => {
    if (!isAdminOrTrainer) {
      markTopicCompleted(selectedTopicId);
      void courseService.setTopicCompletion(resolveBackendTopicPk(selectedTopicId), 'complete');
    }
    setActiveQuizModule(null);
    if (nextTopic) {
      setSelectedTopicId(nextTopic.key);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrevTopic = () => {
    setActiveQuizModule(null);
    if (prevTopic) {
      setSelectedTopicId(prevTopic.key);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Progress calculations
  const totalTopicsCount = allTopicKeys.length || 10;
  const completedCount = allTopicKeys.filter(
    (t) => completedTopicIds.has(t.key) || completedTopicIds.has(`top_${t.key.replace('.', '')}`)
  ).length;
  const progressPercent = totalTopicsCount > 0 ? Math.round((completedCount / totalTopicsCount) * 100) : 0;

  // Navigation handlers to toggle between Main Dashboard & Topic Learning Workspace
  const handleEnterCourseLearning = async (courseIdToOpen: string) => {
    const targetCourse = courses.find((c) => String(c.id) === String(courseIdToOpen));
    const isPy =
      String(courseIdToOpen) === '1' ||
      String(courseIdToOpen) === 'crs_py_101' ||
      isPythonTrack(targetCourse);

    if (!isPy && !isAdminOrTrainer) {
      setUnderDevCourse(targetCourse || DEFAULT_COURSES.find((c) => String(c.id) === String(courseIdToOpen)) || {
        id: courseIdToOpen,
        code: 'DEV',
        title: 'Course Under Development',
        description: 'This course curriculum is currently under development.',
        thumbnail: '',
        level: 'Beginner',
        duration: 'Upcoming',
        totalModules: 0,
        totalTopics: 0,
        enrolledCount: 0,
        rating: 4.9,
        isEnrolled: false,
      });
      return;
    }

    // If student clicks Enroll & Start on Python Basics and isn't enrolled yet, enroll them in DB first
    const alreadyEnrolled =
      enrolledCourseIds.has(String(courseIdToOpen)) || Boolean(targetCourse?.isEnrolled);
    if (isPy && !alreadyEnrolled && !isAdminOrTrainer) {
      await handleEnrollCourse(courseIdToOpen);
    }

    setSelectedCourseId(courseIdToOpen);
    setViewMode('learning');
    navigate(`/courses/${courseIdToOpen}/learn`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToMainDashboard = () => {
    setViewMode('dashboard');
    navigate('/dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Auto-redirect Administrators and Trainers away from Student Dashboard viewMode to their respective consoles
  if (viewMode === 'dashboard') {
    if (isAdmin) {
      return <Navigate to="/admin/dashboard" replace />;
    }
    if (isTrainer) {
      return <Navigate to="/trainer/dashboard" replace />;
    }
  }

  if (isLoading && viewMode === 'learning' && modules.length === 0) {
    return <Spinner size="lg" text="Loading course curriculum modules..." />;
  }

  // =========================================================================
  // VIEW 1: MAIN STUDENT DASHBOARD (Course Selection, Overview, & Status)
  // =========================================================================
  if (viewMode === 'dashboard') {
    return (
      <div className="min-h-screen bg-[#F8F9FA] text-[#111827] flex flex-col font-sans">
        {/* Main Dashboard Header */}
        <header className="sticky top-0 z-30 bg-[#111827] text-white border-b border-gray-800 shadow-md">
          <div className="max-w-(--breakpoint-2xl) mx-auto px-3 sm:px-6 min-h-16 py-2 flex items-center justify-between gap-2 sm:gap-4">
            <Link to="/dashboard" className="flex items-center gap-2 sm:gap-3 group shrink-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 p-0.5 bg-white rounded-lg shadow-xs flex items-center justify-center shrink-0 border border-white/20 group-hover:scale-105 transition-transform">
                <img
                  src="/assets/hamotech-logo.webp"
                  alt="Hamotech Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="bg-[#E52320] text-white font-black text-xs sm:text-sm px-2 sm:px-2.5 py-1 rounded-sm tracking-wider uppercase whitespace-nowrap">
                  HAMOTECH
                </span>
                <span className="text-xs font-bold text-gray-200 hidden md:inline whitespace-nowrap">
                  {t.dashboardTitle}
                </span>
              </div>
            </Link>

            {/* Language Switcher & Student Profile */}
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0">
              <div className="flex items-center bg-gray-800 rounded-lg p-0.5 border border-gray-700 text-[10px] sm:text-[11px] font-bold shrink-0">
                {(['en', 'te', 'ta', 'ms'] as LanguageCode[]).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setLanguage(lang)}
                    className={cn(
                      'px-1.5 sm:px-2 py-0.5 rounded-md transition-colors uppercase cursor-pointer whitespace-nowrap',
                      currentLanguage === lang
                        ? 'bg-[#E52320] text-white'
                        : 'text-gray-400 hover:text-white'
                    )}
                  >
                    {lang === 'en' ? 'EN' : lang === 'te' ? 'తెలుగు' : lang === 'ta' ? 'தமிழ்' : 'Melayu'}
                  </button>
                ))}
              </div>

              {user ? (
                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                  {/* Clickable Profile Pill: Opens Student Profile Modal (Avatar & Details) */}
                  <button
                    onClick={() => {
                      setProfileModalTab('profile');
                      setIsProfileModalOpen(true);
                    }}
                    className="flex items-center gap-2 bg-gray-800/80 hover:bg-gray-700/80 border border-gray-700 hover:border-red-500/40 rounded-full py-1 pl-1.5 pr-2.5 sm:pr-3 transition-all cursor-pointer group text-left"
                    title="Student Profile & Picture Settings"
                  >
                    <div className="relative shrink-0">
                      <img
                        src={
                          user.avatarUrl ||
                          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80'
                        }
                        alt={user.fullName || 'Student'}
                        className="w-6 h-6 rounded-full object-cover ring-1 ring-gray-600 group-hover:ring-red-400 transition-all"
                      />
                      <span className="absolute -bottom-0.5 -right-0.5 bg-emerald-500 w-2 h-2 rounded-full border border-gray-900" />
                    </div>
                    <div className="flex flex-col text-left leading-none min-w-0">
                      <span className="text-xs font-bold text-white group-hover:text-red-200 transition-colors truncate max-w-[78px] sm:max-w-[150px]">
                        {user.fullName}
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono hidden sm:block truncate">
                        {user.studentId || 'HAMO-STD-2026-015'}
                      </span>
                    </div>
                  </button>

                  {/* Reset Password Button */}
                  <button
                    onClick={() => {
                      setProfileModalTab('password');
                      setIsProfileModalOpen(true);
                    }}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors cursor-pointer"
                    title="Reset Password / Security"
                  >
                    <KeyRound className="w-4 h-4" />
                  </button>

                  <button
                    onClick={handleSafeLogout}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-gray-800 transition-colors cursor-pointer"
                    title={`${t.signOut} (4:00 PM - 10:00 PM IST)`}
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => navigate('/login')}
                  className="px-3 py-1.5 bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold rounded-lg shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{t.signInStudent}</span>
                </button>
              )}
            </div>
          </div>
        </header>

        {logoutNotice && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-6 py-2.5 flex items-center justify-between text-xs font-semibold text-amber-900">
            <span>{logoutNotice}</span>
            <button
              onClick={() => setLogoutNotice(null)}
              className="ml-4 font-bold text-amber-700 hover:text-amber-950 cursor-pointer"
            >
              &times;
            </button>
          </div>
        )}

        {/* Dashboard Main Content */}
        <main className="flex-1 max-w-(--breakpoint-2xl) w-full mx-auto p-4 sm:p-8 space-y-8">
          {/* Event Registration Notice */}
          {registeredNotice && (
            <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-xl flex items-center justify-between text-xs font-bold shadow-xs transition-all">
              <span>{registeredNotice}</span>
              <button
                onClick={() => setRegisteredNotice(null)}
                className="text-emerald-600 hover:text-emerald-900 cursor-pointer font-extrabold text-sm"
              >
                &times;
              </button>
            </div>
          )}

          {/* Welcome Banner Card */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-gray-900 via-gray-800 to-[#1F2937] text-white p-6 sm:p-8 border border-gray-800 shadow-lg">
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-500/20 text-red-300 rounded-full text-xs font-semibold">
                  <Flame className="w-3.5 h-3.5 text-[#E52320]" />
                  <span>Student Interactive Portal</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                  {t.welcomeStudent(user?.fullName || 'Test Student')}
                </h1>
                <p className="text-sm text-gray-300 leading-relaxed">
                  {t.dashboardSubtitle}
                </p>
              </div>

              {/* Student Quick Stats Pill */}
              <div className="shrink-0 bg-white/5 border border-white/10 rounded-xl p-4 sm:p-5 space-y-3.5">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-wider text-gray-400 font-bold">Enrolled Track</p>
                    <p className="text-sm sm:text-base font-extrabold text-white flex items-center gap-1.5">
                      <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>
                        {enrolledCourseIds.size > 0 || courses.some((c) => isPythonTrack(c) && c.isEnrolled)
                          ? 'Python Basics'
                          : 'Open: Python Basics'}
                      </span>
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-wider text-gray-400 font-bold">Completed Topics</p>
                    <p className="text-sm sm:text-base font-extrabold text-white">
                      {completedCount} / {totalTopicsCount}{' '}
                      <span className="text-xs text-emerald-400 font-bold">({progressPercent}%)</span>
                    </p>
                  </div>
                  <div className="space-y-1 col-span-2 sm:col-span-1">
                    <p className="text-[11px] uppercase tracking-wider text-gray-400 font-bold">Live Classes</p>
                    <p className="text-xs sm:text-sm font-bold text-emerald-400">Classroom + Online</p>
                  </div>
                </div>

                <div className="border-t border-white/10 pt-3 flex flex-wrap items-center justify-between gap-2.5">
                  <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-gray-300 font-bold">
                    <GraduationCap className="w-3.5 h-3.5 text-red-400 shrink-0" />
                    <span>Assigned Faculty</span>
                  </span>
                  <span className="text-xs font-bold text-white bg-white/10 px-3 py-1 rounded-lg border border-white/15">
                    {currentCourse?.trainer_name || (currentCourse as any)?.assigned_instructor?.name || 'Mr. Arun Kumar'} (Lead Instructor)
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Courses Selection Grid */}
          <section className="space-y-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
                {t.myCoursesSectionTitle}
              </h2>
              <p className="text-xs sm:text-sm text-gray-500">
                {t.myCoursesSectionDesc}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {courses.map((course) => {
                const isPy = isPythonTrack(course);
                const isEnrolledTrack = isPy && (enrolledCourseIds.has(String(course.id)) || Boolean(course.isEnrolled));

                return (
                  <div
                    key={course.id}
                    className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
                  >
                    <div>
                      {/* Course Image Header */}
                      <div className="relative h-40 bg-gray-100 overflow-hidden">
                        <img
                          src={course.thumbnail}
                          alt={course.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

                        {/* Top Badges */}
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                          <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md bg-white/90 text-gray-900 shadow-xs">
                            {course.level || 'Beginner'}
                          </span>

                          {isEnrolledTrack ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500 text-white flex items-center gap-1 shadow-xs">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Enrolled</span>
                            </span>
                          ) : isPy ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-600 text-white shadow-xs">
                              Open to Enroll
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-white shadow-xs">
                              Under Development
                            </span>
                          )}
                        </div>

                        {/* Title on Image */}
                        <div className="absolute bottom-3 left-3 right-3">
                          <h3 className="text-white font-extrabold text-base leading-tight drop-shadow-xs">
                            {course.title}
                          </h3>
                        </div>
                      </div>

                      {/* Course Details Body */}
                      <div className="p-5 space-y-4">
                        <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                          {course.description}
                        </p>

                        {/* Course Metadata Meta */}
                        <div className="space-y-2 pt-2 border-t border-gray-100 text-xs text-gray-500">
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5 font-semibold text-gray-700">
                              <Layers className="w-3.5 h-3.5 text-gray-400" />
                              {isPy
                                ? `${modules.length || 2} Modules · ${totalTopicsCount} Topics`
                                : 'Under Development'}
                            </span>
                            <span className="flex items-center gap-1 text-amber-500 font-bold">
                              <Star className="w-3.5 h-3.5 fill-amber-400" />
                              {course.rating || 4.9}
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-[11px]">
                            <span className="flex items-center gap-1 text-gray-400">
                              <Clock className="w-3 h-3" />
                              {(course as any).duration_text || course.duration || '16 Weeks'}
                            </span>
                            <span className="font-bold text-gray-700">
                              {(course as any).category || 'Software Dev'}
                            </span>
                          </div>
                        </div>

                        {/* Assigned Faculty Badge */}
                        <div className="flex items-center gap-1.5 text-xs text-gray-800 bg-red-50/80 px-2.5 py-1.5 rounded-xl border border-red-100">
                          <GraduationCap className="w-3.5 h-3.5 text-[#E52320] shrink-0" />
                          <span className="text-gray-500 font-medium">{t.facultyLabel}</span>
                          <span className="font-bold text-gray-900 truncate">
                            {course.trainer_name || (course as any).assigned_instructor?.name || 'Mr. Arun Kumar'}
                          </span>
                        </div>

                        {/* Progress Bar (if enrolled Python) */}
                        {isEnrolledTrack && (
                          <div className="space-y-1 pt-1">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-gray-500 font-semibold">Progress</span>
                              <span className="font-bold text-emerald-600">{progressPercent}% Completed</span>
                            </div>
                            <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                                style={{ width: `${progressPercent}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Card Action Button */}
                    <div className="p-5 pt-0">
                      <button
                        type="button"
                        disabled={enrollingCourseId === String(course.id)}
                        onClick={() => void handleEnterCourseLearning(String(course.id))}
                        className={cn(
                          'w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer disabled:opacity-60',
                          isPy
                            ? 'bg-[#E52320] hover:bg-[#C51D1A] text-white shadow-red-500/20'
                            : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                        )}
                      >
                        <span>
                          {enrollingCourseId === String(course.id)
                            ? 'Enrolling...'
                            : isPy
                            ? isEnrolledTrack
                              ? completedCount > 0
                                ? t.continueLearning
                                : t.startLearning
                              : 'Enroll & Start Learning'
                            : t.startLearning}
                        </span>
                        <Play className="w-3 h-3 fill-current" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ================================================================= */}
          {/* SECTION 2: UPCOMING WEBINARS & LIVE MASTERCLASSES                 */}
          {/* ================================================================= */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-red-100 text-[#E52320]">
                    <Video className="w-4 h-4" />
                  </span>
                  <h2 className="text-lg font-black text-gray-900 tracking-tight">
                    {t.webinarsTitle}
                  </h2>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {t.webinarsDesc}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-200 self-start sm:self-auto">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Live Interactive Masterclasses
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {webinarsList.map((webinar) => {
                const topicText = (webinar.topic as any)?.[currentLanguage] || webinar.topic?.en || (typeof webinar.topic === 'string' ? webinar.topic : 'Upcoming Webinar');
                const subtitleText = (webinar.subtitle as any)?.[currentLanguage] || webinar.subtitle?.en || (typeof webinar.subtitle === 'string' ? webinar.subtitle : '');
                const dateText = (webinar.date as any)?.[currentLanguage] || webinar.date?.en || (typeof webinar.date === 'string' ? webinar.date : '');
                const badgeText = (webinar.badge as any)?.[currentLanguage] || webinar.badge?.en || (typeof webinar.badge === 'string' ? webinar.badge : 'Live');

                return (
                  <div
                    key={webinar.id}
                    className="bg-white rounded-2xl border border-gray-200 hover:border-red-300 hover:shadow-lg transition-all flex flex-col justify-between overflow-hidden group"
                  >
                    <div className="p-5 space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-red-50 text-[#E52320] text-[10px] font-extrabold uppercase tracking-wide border border-red-100 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#E52320] animate-ping" />
                          {badgeText}
                        </span>
                        <span className="text-[11px] text-gray-500 font-medium flex items-center gap-1">
                          <Clock className="w-3 h-3 text-gray-400" />
                          {webinar.timing}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-bold text-sm text-gray-900 group-hover:text-[#E52320] transition-colors leading-snug">
                          {topicText}
                        </h3>
                        <p className="text-xs text-gray-600 mt-2 line-clamp-2 leading-relaxed">
                          {subtitleText}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {webinar.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 text-[10px] font-semibold"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-gray-800 to-gray-700 text-white font-bold flex items-center justify-center text-[11px]">
                            {webinar.speaker.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                          </div>
                          <div>
                            <p className="font-bold text-gray-900 text-xs">{webinar.speaker}</p>
                            <p className="text-[10px] text-gray-500">{webinar.speakerRole}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-gray-50/80 border-t border-gray-100 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5 text-[11px] text-gray-600 font-semibold">
                        <Calendar className="w-3.5 h-3.5 text-[#E52320]" />
                        <span>{dateText}</span>
                      </div>
                      {enrolledEventKeys.has(`webinar:${webinar.id}`) ? (
                        <span className="px-3.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center gap-1 shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Enrolled</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedEventForEnroll({
                              type: 'webinar',
                              id: String(webinar.id),
                              title: topicText,
                              subtitle: `${dateText}${webinar.timing ? ` • ${webinar.timing}` : ''}`,
                            })
                          }
                          className="px-3.5 py-1.5 rounded-xl bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <span>{t.registerWebinar}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ================================================================= */}
          {/* SECTION 3: HANDS-ON WORKSHOPS & BOOTCAMPS                         */}
          {/* ================================================================= */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-indigo-100 text-indigo-600">
                    <Calendar className="w-4 h-4" />
                  </span>
                  <h2 className="text-lg font-black text-gray-900 tracking-tight">
                    {t.workshopsTitle}
                  </h2>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {t.workshopsDesc}
                </p>
              </div>
              <span className="text-xs font-bold text-indigo-600 self-start sm:self-auto flex items-center gap-1">
                <Award className="w-3.5 h-3.5" />
                Hands-On Code Deliverables
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {workshopsList.map((workshop) => {
                const topicText = (workshop.topic as any)?.[currentLanguage] || workshop.topic?.en || (typeof workshop.topic === 'string' ? workshop.topic : 'Hands-on Workshop');
                const deliverableText = (workshop.deliverable as any)?.[currentLanguage] || workshop.deliverable?.en || (typeof workshop.deliverable === 'string' ? workshop.deliverable : '');
                const scheduleText = (workshop.schedule as any)?.[currentLanguage] || workshop.schedule?.en || (typeof workshop.schedule === 'string' ? workshop.schedule : '');
                const badgeText = (workshop.badge as any)?.[currentLanguage] || workshop.badge?.en || (typeof workshop.badge === 'string' ? workshop.badge : 'Workshop');

                return (
                  <div
                    key={workshop.id}
                    className="bg-white rounded-2xl border border-gray-200 hover:border-indigo-300 hover:shadow-lg transition-all flex flex-col justify-between overflow-hidden"
                  >
                    <div className="p-5 space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-extrabold uppercase tracking-wide border border-indigo-100">
                          {badgeText}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-bold border border-amber-200 flex items-center gap-1">
                          <Flame className="w-3 h-3 text-amber-600" />
                          {t.seatsLeftText(workshop.seatsLeft)}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-bold text-sm text-gray-900 leading-snug">
                          {topicText}
                        </h3>
                        <p className="text-xs text-gray-600 mt-2 line-clamp-2 leading-relaxed">
                          <span className="font-semibold text-gray-800">Deliverable: </span>
                          {deliverableText}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {workshop.tools.map((tool) => (
                          <span
                            key={tool}
                            className="px-2 py-0.5 rounded-md bg-indigo-50/70 text-indigo-800 text-[10px] font-bold"
                          >
                            {tool}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 bg-gray-50/80 border-t border-gray-100 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5 text-[11px] text-gray-600 font-semibold">
                        <Clock className="w-3.5 h-3.5 text-indigo-600" />
                        <span>{scheduleText}</span>
                      </div>
                      {enrolledEventKeys.has(`workshop:${workshop.id}`) ? (
                        <span className="px-3.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center gap-1 shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Enrolled</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedEventForEnroll({
                              type: 'workshop',
                              id: String(workshop.id),
                              title: topicText,
                              subtitle: scheduleText,
                            })
                          }
                          className="px-3.5 py-1.5 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <span>{t.reserveSeat}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ================================================================= */}
          {/* SECTION 4: PLACEMENTS & RECENT STUDENT SUCCESS STORIES            */}
          {/* ================================================================= */}
          <section className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700">
                    <Briefcase className="w-4 h-4" />
                  </span>
                  <h2 className="text-lg font-black text-gray-900 tracking-tight">
                    {t.placementsTitle}
                  </h2>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {t.placementsDesc}
                </p>
              </div>
              <button
                onClick={() => navigate('/placements')}
                className="text-xs font-bold text-[#E52320] hover:underline flex items-center gap-1 self-start sm:self-auto cursor-pointer"
              >
                <span>{t.viewAllPlacements}</span>
              </button>
            </div>

            {/* Placement Metric KPI Banners */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-xs flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-lg sm:text-xl font-black text-gray-900">
                    {DASHBOARD_PLACEMENTS.stats.highestPackage}
                  </div>
                  <div className="text-[11px] text-gray-500 font-medium">
                    {t.highestPackageLabel}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-xs flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-lg sm:text-xl font-black text-gray-900">
                    {DASHBOARD_PLACEMENTS.stats.placementRate}
                  </div>
                  <div className="text-[11px] text-gray-500 font-medium">
                    {t.placementRateLabel}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-xs flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-lg sm:text-xl font-black text-gray-900">
                    {DASHBOARD_PLACEMENTS.stats.partnersCount}
                  </div>
                  <div className="text-[11px] text-gray-500 font-medium">
                    {t.partnerCompaniesLabel}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-xs flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-lg sm:text-xl font-black text-gray-900">
                    {DASHBOARD_PLACEMENTS.stats.studentsPlaced}
                  </div>
                  <div className="text-[11px] text-gray-500 font-medium">
                    Alumni Network
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Placed Students Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {DASHBOARD_PLACEMENTS.recentStudents.map((student) => (
                <div
                  key={student.id}
                  className="bg-white rounded-2xl border border-gray-200 p-4 hover:border-emerald-300 hover:shadow-md transition-all text-center flex flex-col items-center justify-between"
                >
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-black text-sm flex items-center justify-center shadow-xs">
                      {student.initials}
                    </div>
                    <h4 className="font-bold text-xs text-gray-900 mt-2.5">
                      {student.name}
                    </h4>
                    <p className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full mt-1 border border-emerald-100">
                      {student.package}
                    </p>
                    <p className="text-[11px] font-bold text-gray-800 mt-1">
                      {student.company}
                    </p>
                    <p className="text-[10px] text-gray-500 line-clamp-1 mt-0.5">
                      {student.role}
                    </p>
                  </div>
                  <div className="w-full pt-2 mt-2 border-t border-gray-100 text-[9px] text-gray-400 font-mono">
                    {student.course}
                  </div>
                </div>
              ))}
            </div>

            {/* Hiring Partner Logo Strip */}
            <div className="bg-white rounded-2xl border border-gray-200 p-4">
              <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider text-center mb-3">
                Top Recruiters & Hiring Partners
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4">
                {DASHBOARD_PLACEMENTS.hiringPartners.map((partner) => (
                  <span
                    key={partner}
                    className="px-3 py-1.5 rounded-xl bg-gray-50 border border-gray-200 text-xs font-black text-gray-700 shadow-2xs hover:bg-white transition-colors"
                  >
                    {partner}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* ================================================================= */}
          {/* SECTION 5: STUDENT SUPPORT & MENTOR HELPLINE                     */}
          {/* ================================================================= */}
          <section className="space-y-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-blue-100 text-blue-600">
                  <HelpCircle className="w-4 h-4" />
                </span>
                <h2 className="text-lg font-black text-gray-900 tracking-tight">
                  {t.supportTitle}
                </h2>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {t.supportDesc}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* WhatsApp Student Support */}
              <div className="bg-white rounded-2xl border border-gray-200 p-5 flex flex-col justify-between hover:shadow-md transition-all">
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-gray-900">
                      {t.whatsappTitle}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      {t.whatsappDesc}
                    </p>
                  </div>
                  <div className="text-xs font-mono font-bold text-gray-800">
                    {DASHBOARD_CONTACT.displayPhone}
                  </div>
                </div>
                <div className="pt-4 mt-2">
                  <a
                    href={DASHBOARD_CONTACT.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{t.whatsappHelp}</span>
                  </a>
                </div>
              </div>

              {/* Faculty Doubt Support Email */}
              <div className="bg-white rounded-2xl border border-gray-200 p-5 flex flex-col justify-between hover:shadow-md transition-all">
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-gray-900">
                      {t.trainerDoubtTitle}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      {t.trainerDoubtDesc}
                    </p>
                  </div>
                  <div className="text-xs font-mono font-bold text-gray-800 break-all">
                    {DASHBOARD_CONTACT.email}
                  </div>
                </div>
                <div className="pt-4 mt-2">
                  <a
                    href={`mailto:${DASHBOARD_CONTACT.email}?subject=Student%20Doubt%20Clearing%20Request`}
                    className="w-full py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>{t.emailUs}</span>
                  </a>
                </div>
              </div>

              {/* Physical Training Centers & Hours */}
              <div className="bg-white rounded-2xl border border-gray-200 p-5 flex flex-col justify-between hover:shadow-md transition-all">
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-gray-900">
                      {t.trainingCenters}
                    </h3>
                    <p className="text-[11px] text-gray-500 mt-1">
                      {DASHBOARD_CONTACT.supportHours[currentLanguage as 'en' | 'te' | 'ta' | 'ms'] || DASHBOARD_CONTACT.supportHours.en}
                    </p>
                  </div>
                  <ul className="text-[11px] text-gray-600 space-y-1.5 list-disc pl-4">
                    {(DASHBOARD_CONTACT.centers[currentLanguage as 'en' | 'te' | 'ta' | 'ms'] || DASHBOARD_CONTACT.centers.en).map((loc, idx) => (
                      <li key={idx} className="leading-snug">{loc}</li>
                    ))}
                  </ul>
                </div>
                <div className="pt-4 mt-2">
                  <a
                    href={`tel:${DASHBOARD_CONTACT.phone}`}
                    className="w-full py-2 px-3 rounded-xl bg-gray-900 hover:bg-black text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>{t.callUs}</span>
                  </a>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* Student Profile & Password Reset Modal */}
        <StudentProfileModal
          isOpen={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
          initialTab={profileModalTab}
        />

        {/* Webinar & Workshop Auto-Filled Enrollment Modal */}
        <EventEnrollModal
          event={selectedEventForEnroll}
          onClose={() => setSelectedEventForEnroll(null)}
          onEnrolled={handleEventEnrolled}
        />

        {/* Course Under Development Modal */}
        {underDevCourse && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
            onClick={() => setUnderDevCourse(null)}
            role="dialog"
            aria-modal="true"
          >
            <div
              className="w-full max-w-md rounded-2xl bg-white border border-gray-200 shadow-2xl p-6 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
                  <AlertCircle className="w-6 h-6 text-amber-600" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
                    Under Development
                  </span>
                  <h3 className="text-lg font-extrabold text-gray-900 leading-snug">
                    {underDevCourse.title}
                  </h3>
                </div>
              </div>

              <p className="text-sm text-gray-600 leading-relaxed">
                This course is currently <strong>Under Development</strong>. Our faculty team is finalizing interactive lessons, coding labs, and module quizzes. Meanwhile, <strong>Python Basics</strong> is live and ready for enrollment!
              </p>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setUnderDevCourse(null);
                    const pyCourse = courses.find((c) => isPythonTrack(c));
                    if (pyCourse) {
                      void handleEnterCourseLearning(String(pyCourse.id));
                    }
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#E52320] hover:bg-[#C51D1A] text-white font-bold text-xs transition cursor-pointer"
                >
                  Open Python Basics
                </button>
                <button
                  type="button"
                  onClick={() => setUnderDevCourse(null)}
                  className="py-2.5 px-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs transition cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: TOPIC-BY-TOPIC LEARNING WORKSPACE (W3Schools / GeeksforGeeks)
  // =========================================================================
  if (!isAdminOrTrainer && !isPythonTrack(currentCourse) && selectedCourseId !== '1' && selectedCourseId !== 'crs_py_101') {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full bg-white rounded-2xl border border-gray-200 shadow-lg p-8 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center">
            <AlertCircle className="w-7 h-7 text-amber-600" />
          </div>
          <span className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold uppercase tracking-wider">
            Under Development
          </span>
          <h2 className="text-xl font-black text-gray-900">
            {currentCourse?.title || 'This Course'} is Under Development
          </h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            This course is currently under development. Only <strong>Python Basics</strong> is open for student enrollment and learning right now.
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => void handleEnterCourseLearning('1')}
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#E52320] hover:bg-[#C51D1A] text-white font-bold text-xs cursor-pointer"
            >
              Enroll &amp; Start Python Basics
            </button>
            <button
              type="button"
              onClick={handleBackToMainDashboard}
              className="py-2.5 px-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs cursor-pointer"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#20242B] flex flex-col font-sans">
      {/* Top Banner for Admin or Faculty Preview Mode */}
      {isAdminOrTrainer && (
        <div className="bg-[#0B1120] text-white px-4 sm:px-6 py-2 border-b border-gray-800 flex flex-wrap items-center justify-between gap-3 text-xs shadow-md">
          <div className="flex items-center gap-2.5">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-500/20 text-red-300 border border-red-500/40">
              {isAdmin ? '🛡️ Administrator Curriculum Inspector' : '🎓 Faculty Course Review'}
            </span>
            <span className="text-gray-300 hidden md:inline">
              You are inspecting the course syllabus as an {isAdmin ? 'Administrator' : 'Faculty Member'}. Student progress tracking and quiz scores are disabled.
            </span>
          </div>
          <Link
            to={isAdmin ? '/admin/dashboard' : '/trainer/dashboard'}
            className="px-3 py-1 bg-[#E52320] hover:bg-[#C51D1A] text-white font-bold rounded-lg transition-colors flex items-center gap-1.5 text-xs shadow-xs"
          >
            <span>&larr; Return to {isAdmin ? 'Admin Console' : 'Trainer Portal'}</span>
          </Link>
        </div>
      )}

      {/* 1. TOP HEADER: Workspace Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#111827] text-white border-b border-gray-800 shadow-md">
        <div className="max-w-(--breakpoint-2xl) mx-auto px-3 sm:px-6 min-h-16 py-2 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Brand + Back to Courses + Course Switcher */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <button
              onClick={handleBackToMainDashboard}
              className="flex items-center gap-2 group cursor-pointer shrink-0"
              title="Return to Student Dashboard"
            >
              <div className="w-8 h-8 p-0.5 bg-white rounded-lg shadow-xs flex items-center justify-center shrink-0 border border-white/20 group-hover:scale-105 transition-transform">
                <img
                  src="/assets/hamotech-logo.webp"
                  alt="Hamotech Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="bg-[#E52320] text-white font-black text-xs px-2 py-0.5 rounded-sm tracking-wider uppercase hidden sm:inline whitespace-nowrap">
                HAMOTECH
              </span>
            </button>

            <button
              onClick={handleBackToMainDashboard}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 hover:text-white text-xs font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              title={t.backToCourses}
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">{t.backToCourses}</span>
            </button>

            <div className="h-4 w-px bg-gray-700 shrink-0" />

            {/* Courses Navigation Tabs with Small Text & Interactive Bubble Animation */}
            <div className="flex items-center gap-1 sm:gap-1.5 min-w-0 overflow-x-auto no-scrollbar py-0.5">
              {courses.map((c) => {
                const cId = String(c.id);
                const isSelected = cId === String(selectedCourseId);
                const enrolled = enrolledCourseIds.has(cId) || c.isEnrolled;

                return (
                  <div key={c.id} className="relative group shrink-0">
                    <button
                      onClick={() => {
                        setSelectedCourseId(cId);
                        navigate(`/courses/${cId}/learn`);
                      }}
                      className={cn(
                        'px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all duration-200 flex items-center gap-1.5 cursor-pointer select-none',
                        'hover:scale-105 active:scale-95 shadow-xs',
                        isSelected
                          ? 'bg-[#E52320] text-white shadow-red-900/40 ring-1 ring-red-400/40'
                          : 'bg-gray-800/90 text-gray-300 hover:text-white hover:bg-gray-700 border border-gray-700/80 hover:border-gray-600'
                      )}
                    >
                      <span className="truncate max-w-[70px] sm:max-w-[105px] md:max-w-none">
                        {c.title}
                      </span>
                      {enrolled && (
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                      )}
                    </button>

                    {/* Floating Bubble Tooltip Animation on Hover (pops out downwards) */}
                    <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 pointer-events-none z-50 opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0.5 transition-all duration-200 ease-out origin-top flex flex-col items-center">
                      {/* Upward pointing bubble tail triangle */}
                      <div className="w-2 h-2 bg-gray-950 border-l border-t border-gray-700/80 rotate-45 -mb-1 mx-auto z-10" />
                      <div className="bg-gray-950 text-white text-[11px] font-bold px-3 py-1.5 rounded-xl shadow-2xl border border-gray-700/80 whitespace-nowrap flex items-center gap-2 backdrop-blur-md">
                        <span className={cn('w-2 h-2 rounded-full shrink-0', isSelected ? 'bg-red-500 animate-ping' : enrolled ? 'bg-emerald-400' : 'bg-blue-400')} />
                        <span className="tracking-wide text-gray-100">{c.title}</span>
                        {enrolled ? (
                          <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded-full font-bold border border-emerald-500/30">
                            Enrolled
                          </span>
                        ) : (
                          <span className="text-[9px] bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded-full border border-gray-700">
                            Track
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Controls & Profile */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Quick Admin / Trainer Portal Shortcut Button */}
            {isAdmin && (
              <Link
                to="/admin/dashboard"
                className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-lg bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/40 text-xs font-bold transition-colors"
                title="Go to Hamotech LMS Admin Dashboard"
              >
                <span>Admin Console</span>
              </Link>
            )}
            {isTrainer && (
              <Link
                to="/trainer/dashboard"
                className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/40 text-xs font-bold transition-colors"
                title="Go to Trainer Dashboard"
              >
                <span>Faculty Console</span>
              </Link>
            )}

            {/* Student Profile Pill / Guest Login */}
            {user ? (
              <div className="flex items-center gap-2">
                {/* Clickable Profile Pill: Opens Student Profile Modal (Avatar & Details) */}
                <button
                  onClick={() => {
                    setProfileModalTab('profile');
                    setIsProfileModalOpen(true);
                  }}
                  className="flex items-center gap-2 bg-gray-800/80 hover:bg-gray-700/80 border border-gray-700 hover:border-red-500/40 rounded-full py-1 pl-1.5 pr-3 transition-all cursor-pointer group text-left"
                  title="Profile & Picture Settings"
                >
                  <div className="relative">
                    <img
                      src={
                        user.avatarUrl ||
                        (isAdmin
                          ? 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=250&q=80'
                          : isTrainer
                          ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80'
                          : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80')
                      }
                      alt={user.fullName || (isAdmin ? 'Admin' : isTrainer ? 'Faculty' : 'Student')}
                      className="w-6 h-6 rounded-full object-cover ring-1 ring-gray-600 group-hover:ring-red-400 transition-all"
                    />
                    <span
                      className={cn(
                        'absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border border-gray-900',
                        isAdmin ? 'bg-amber-400' : isTrainer ? 'bg-blue-400' : 'bg-emerald-500'
                      )}
                    />
                  </div>
                  <div className="flex flex-col text-left leading-none min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-white group-hover:text-red-200 transition-colors truncate max-w-[85px] sm:max-w-[150px]">
                        {user.fullName}
                      </span>
                      {isAdmin && (
                        <span className="px-1.5 py-0.2 bg-red-600 text-white text-[9px] font-black rounded uppercase shrink-0">
                          Admin
                        </span>
                      )}
                      {isTrainer && (
                        <span className="px-1.5 py-0.2 bg-blue-600 text-white text-[9px] font-black rounded uppercase shrink-0">
                          Faculty
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-gray-400 font-mono hidden sm:block truncate">
                      {user.studentId || (isAdmin ? 'HAMO-ADM-2026-001' : isTrainer ? 'HAMO-TRN-2026-002' : 'HAMO-STD-2026-015')}
                    </span>
                  </div>
                </button>

                {/* Reset Password Button */}
                <button
                  onClick={() => {
                    setProfileModalTab('password');
                    setIsProfileModalOpen(true);
                  }}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors cursor-pointer"
                  title="Reset Password / Security"
                >
                  <KeyRound className="w-4 h-4" />
                </button>

                <button
                  onClick={handleSafeLogout}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-gray-800 transition-colors cursor-pointer"
                  title={`${t.signOut} (4:00 PM - 10:00 PM IST)`}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="px-3 py-1.5 bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold rounded-lg shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                title={t.signInStudent}
              >
                <span>{t.signInStudent}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {logoutNotice && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-6 py-2.5 flex items-center justify-between text-xs font-semibold text-amber-900">
          <span>{logoutNotice}</span>
          <button
            onClick={() => setLogoutNotice(null)}
            className="ml-4 font-bold text-amber-700 hover:text-amber-950 cursor-pointer"
          >
            &times;
          </button>
        </div>
      )}

      {/* 2. SPLIT-SCREEN WORKSPACE: SIDEBAR & TUTORIAL PLAYER */}
      <div className="flex-1 flex max-w-(--breakpoint-2xl) w-full mx-auto relative">
        {/* Mobile Backdrop when Topics Drawer is Open */}
        {isSidebarOpen && (
          <div
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 top-16 z-30 bg-black/40 md:hidden"
            aria-hidden="true"
          />
        )}

        {/* LEFT SIDEBAR: Dynamic Hierarchical Topics Tree (Collapsible) */}
        {!isSidebarOpen && (
          <div className="w-10 shrink-0 bg-gray-50/70 border-r border-gray-200 flex flex-col items-center pt-4 h-[calc(100vh-4rem)] sticky top-16">
            <button
              type="button"
              onClick={() => setIsSidebarOpen(true)}
              aria-label={t.showTopicsSidebar}
              aria-expanded={false}
              title={t.showTopicsSidebar}
              data-testid="open-topics-sidebar-btn"
              className="w-7 h-8 rounded-lg bg-white border border-gray-200 hover:border-gray-300 hover:bg-gray-100 text-gray-700 hover:text-gray-900 flex items-center justify-center shadow-2xs transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        <aside
          aria-hidden={!isSidebarOpen}
          className={
            isSidebarOpen
              ? 'fixed inset-y-16 left-0 z-40 w-72 shadow-2xl md:static md:inset-auto md:z-auto md:shadow-none md:w-72 lg:w-80 shrink-0 bg-white border-r border-gray-200 flex flex-col h-[calc(100vh-4rem)] md:sticky md:top-16'
              : 'hidden'
          }
        >
          {/* Sidebar Top: Course Title & Collapse Arrow */}
          <div className="p-4 border-b border-gray-100 bg-gray-50/80 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-xs font-black uppercase tracking-wider text-gray-800 truncate">
                  {translateCourseTitle(currentCourse?.title, currentLanguage)}
                </h2>
                <p className="text-[11px] text-gray-500">
                  {isAdminOrTrainer
                    ? t.topicsPreviewMode(totalTopicsCount)
                    : modules.length > 0
                    ? t.progressText(completedCount, totalTopicsCount, progressPercent)
                    : t.curriculumPending}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsSidebarOpen(false)}
                aria-label={t.hideTopicsSidebar}
                aria-expanded={isSidebarOpen}
                title={t.hideTopicsSidebar}
                data-testid="close-topics-sidebar-btn"
                className="w-7 h-7 rounded-lg bg-white border border-gray-200 hover:border-gray-300 hover:bg-gray-100 text-gray-600 hover:text-gray-900 flex items-center justify-center shrink-0 transition-colors cursor-pointer shadow-2xs"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>

            {/* Assigned Faculty Pill */}
            <div className="flex items-center gap-1.5 text-[11px] bg-red-50 text-gray-800 px-2 py-0.5 rounded-md border border-red-100 w-fit">
              <GraduationCap className="w-3.5 h-3.5 text-[#E52320]" />
              <span className="text-gray-500 font-medium">{t.facultyLabel}</span>
              <span className="font-bold text-gray-900">
                {currentCourse?.trainer_name || (currentCourse as any)?.assigned_instructor?.name || 'Mr. Arun Kumar'}
              </span>
            </div>

            {/* Progress Bar (Only visible for enrolled students) */}
            {!isAdminOrTrainer && modules.length > 0 && (
              <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            )}

            {/* Search Filter */}
            {modules.length > 0 && (
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-gray-400" />
                <input
                  type="text"
                  placeholder={t.filterPlaceholder}
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-[#E52320]"
                />
              </div>
            )}
          </div>

          {/* Topics List: Dynamically Rendered From Course Modules in Database */}
          <div className="flex-1 overflow-y-auto divide-y divide-gray-100 py-2 text-xs">
            {modules.length === 0 ? (
              <div className="p-6 text-center space-y-3 text-gray-500">
                <Clock className="w-8 h-8 text-amber-500 mx-auto" />
                <p className="font-bold text-xs text-gray-700">
                  {currentCourse?.title}
                </p>
                <p className="text-[11px] text-gray-500">
                  {t.noModulesYetTitle}
                </p>
                <button
                  onClick={() => {
                    setSelectedCourseId('1');
                    navigate('/courses/1/learn');
                  }}
                  className="text-xs font-bold text-[#E52320] hover:underline cursor-pointer"
                >
                  {t.switchToPython}
                </button>
              </div>
            ) : (
              modules.map((mod, modIdx) => {
                const modOrder = mod.order || modIdx + 1;
                const isPy = isPythonTrack(currentCourse) || selectedCourseId === '1';
                const stdModName = (SIDEBAR_MODULES_I18N as any)[currentLanguage]?.[`mod${modOrder}`] ||
                  (SIDEBAR_MODULES_I18N as any).en?.[`mod${modOrder}`];
                const dbModLocalizedRaw = mod.localized_names?.[currentLanguage];
                const dbModLocalized =
                  dbModLocalizedRaw && !isMixedOrUntranslatedTitle(dbModLocalizedRaw, currentLanguage)
                    ? cleanLocalizedTitleText(dbModLocalizedRaw, currentLanguage)
                    : undefined;
                const localizedModName =
                  currentLanguage === 'en'
                    ? cleanLocalizedTitleText(mod.title || stdModName || `Module ${modOrder}`, 'en')
                    : dbModLocalized ||
                      (isPy ? (SIDEBAR_MODULES_I18N as any)[currentLanguage]?.[`mod${modOrder}`] : undefined) ||
                      cleanLocalizedTitleText(mod.title || `Module ${modOrder}`, currentLanguage);

                const resolveTopicLabel = (item: any) => {
                  const topicKey = `${modOrder}.${item.order || 1}`;
                  const rawTitle = item.lesson_title || item.title || item.name;
                  const cleanTitle =
                    !rawTitle || rawTitle === 'Topic 1'
                      ? item.lesson_title || (topicKey === '2.1' ? 'Introduction to Variables' : rawTitle || `Topic ${topicKey}`)
                      : rawTitle;
                  if (currentLanguage === 'en') {
                    return cleanTitle || `Topic ${topicKey}`;
                  }
                  const dbLocalized = item.localized_titles?.[currentLanguage];
                  if (dbLocalized && !isMixedOrUntranslatedTitle(dbLocalized, currentLanguage)) {
                    return cleanLocalizedTitleText(dbLocalized, currentLanguage);
                  }
                  const preset = (SIDEBAR_TOPICS_I18N as any)[topicKey];
                  if (isPy && preset?.[currentLanguage]) {
                    return preset[currentLanguage];
                  }
                  return translateCurriculumTitle(cleanTitle, currentLanguage, topicKey) || cleanTitle || `Topic ${topicKey}`;
                };

                const modTopics = (mod.topics || []).filter((item) => {
                  const topicKey = `${modOrder}.${item.order || 1}`;
                  const localizedTitle = resolveTopicLabel(item);
                  return (
                    localizedTitle.toLowerCase().includes(searchFilter.toLowerCase()) ||
                    (item.title || '').toLowerCase().includes(searchFilter.toLowerCase()) ||
                    topicKey.includes(searchFilter)
                  );
                });

                if (modTopics.length === 0 && searchFilter) {
                  return null;
                }

                const isQuizSelected =
                  activeQuizModule &&
                  String(activeQuizModule.moduleId) === String(mod.module_id || mod.id);

                return (
                  <div key={mod.id || `mod_${modOrder}`}>
                    <div className="px-4 py-2 font-bold text-gray-900 bg-gray-50/90 text-[11px] uppercase tracking-wider flex items-center justify-between">
                      <span className="truncate pr-2">{localizedModName}</span>
                      <span className="text-[10px] text-gray-400 font-semibold shrink-0">
                        {t.topicsCount(mod.topics?.length || 0)}
                      </span>
                    </div>

                    <div className="py-1">
                      {modTopics.map((item) => {
                        const topicKey = `${modOrder}.${item.order || 1}`;
                        const active = !activeQuizModule && selectedTopicId === topicKey;
                        const done =
                          completedTopicIds.has(topicKey) ||
                          completedTopicIds.has(`top_${topicKey.replace('.', '')}`) ||
                          Boolean(item.isCompleted);
                        const localizedTitle = resolveTopicLabel(item);

                        return (
                          <button
                            key={topicKey}
                            onClick={() => {
                              setActiveQuizModule(null);
                              setSelectedTopicId(topicKey);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className={cn(
                              'w-full text-left px-4 py-2 flex items-center justify-between gap-2 transition-colors cursor-pointer',
                              active
                                ? 'bg-emerald-50 text-emerald-900 font-bold border-l-4 border-emerald-600'
                                : 'text-gray-700 hover:bg-gray-50 hover:text-black border-l-4 border-transparent'
                            )}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-mono text-[11px] text-gray-400 shrink-0">
                                {topicKey}
                              </span>
                              <span className="truncate">{localizedTitle}</span>
                            </div>

                            {isAdminOrTrainer ? (
                              <span className="w-1.5 h-1.5 rounded-full bg-gray-300 shrink-0" />
                            ) : done ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            ) : (
                              <Circle className="w-3.5 h-3.5 text-gray-300 shrink-0" />
                            )}
                          </button>
                        );
                      })}

                      {/* End-of-Module Take Quiz Option */}
                      {!searchFilter && (
                        <button
                          onClick={() => handleOpenModuleQuiz(mod, modOrder, localizedModName)}
                          className={cn(
                            'w-full text-left px-4 py-2.5 flex items-center justify-between gap-2 transition-colors cursor-pointer border-t border-dashed border-gray-200 mt-1',
                            isQuizSelected
                              ? 'bg-red-50 text-[#E52320] font-bold border-l-4 border-[#E52320]'
                              : 'text-gray-800 hover:bg-red-50/60 hover:text-[#E52320] border-l-4 border-transparent bg-amber-50/40'
                          )}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <ClipboardCheck className="w-3.5 h-3.5 text-[#E52320] shrink-0" />
                            <span className="truncate font-bold text-xs">
                              {t.moduleQuizTitle(modOrder)}
                            </span>
                          </div>
                          <span
                            className={cn(
                              'text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0',
                              mod.quizBestScore != null
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : 'bg-[#E52320] text-white shadow-2xs'
                            )}
                          >
                            {mod.quizBestScore != null ? `${mod.quizBestScore}%` : t.takeQuiz}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* RIGHT MAIN AREA: Topic Player / Empty State */}
        <main className="flex-1 min-w-0 bg-white p-6 sm:p-10 space-y-8 overflow-y-auto">
          {modules.length === 0 ? (
            /* Empty State for Courses with Pending Modules */
            <div className="border border-amber-200 bg-amber-50/50 rounded-2xl p-8 sm:p-12 text-center space-y-4 max-w-2xl mx-auto my-12">
              <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center mx-auto shadow-xs">
                <Clock className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">
                {currentCourse?.title} • {t.curriculumPending}
              </h3>
              <p className="text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
                {t.noModulesYetDesc}
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={handleBackToMainDashboard}
                  className="px-4 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-800 text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-xs"
                >
                  {t.backToCourses}
                </button>
                <button
                  onClick={() => {
                    setSelectedCourseId('1');
                    navigate('/courses/1/learn');
                  }}
                  className="px-4 py-2 bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-xs"
                >
                  {t.switchToPython}
                </button>
              </div>
            </div>
          ) : (
            <>
              {activeQuizModule ? (
                /* END-OF-MODULE INTERACTIVE STUDENT QUIZ PLAYER */
                <div className="max-w-4xl mx-auto space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-200 pb-4">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#E52320] bg-red-50 px-2.5 py-1 rounded-md">
                        {t.endOfModuleQuiz(activeQuizModule.modOrder)}
                      </span>
                      <h1 className="text-2xl sm:text-3xl font-black text-[#111827] mt-2">
                        {currentLanguage === 'en'
                          ? quizData?.title || t.moduleQuizTitle(activeQuizModule.modOrder)
                          : t.moduleQuizTitle(activeQuizModule.modOrder)}
                      </h1>
                      <p className="text-xs text-gray-500 mt-1">
                        {cleanLocalizedTitleText(activeQuizModule.title, currentLanguage)} &bull; {t.passThreshold(quizData?.pass_score ?? 70)}
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveQuizModule(null)}
                      className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>{t.backToLesson}</span>
                    </button>
                  </div>

                  {quizLoading ? (
                    <div className="py-16 text-center">
                      <Spinner size="lg" text={t.running} />
                    </div>
                  ) : !quizData || quizData.questions.length === 0 ? (
                    <div className="p-10 text-center bg-gray-50 border border-dashed border-gray-300 rounded-2xl space-y-3">
                      <HelpCircle className="w-10 h-10 text-gray-400 mx-auto" />
                      <h3 className="text-base font-bold text-gray-800">
                        {t.noQuizQuestionsTitle}
                      </h3>
                      <p className="text-xs text-gray-500 max-w-md mx-auto">
                        {t.noQuizQuestionsDesc}
                      </p>
                      <button
                        onClick={() => setActiveQuizModule(null)}
                        className="px-4 py-2 rounded-xl bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold cursor-pointer"
                      >
                        {t.returnToTopics}
                      </button>
                    </div>
                  ) : quizResult ? (
                    /* QUIZ SCORE SUMMARY & ANSWER REVIEW */
                    <div className="space-y-6">
                      <div className={cn(
                        'p-6 sm:p-8 rounded-2xl border text-center space-y-4',
                        quizResult.is_passed
                          ? 'bg-emerald-50/70 border-emerald-200'
                          : 'bg-amber-50/70 border-amber-200'
                      )}>
                        <div className={cn(
                          'w-16 h-16 rounded-full flex items-center justify-center mx-auto',
                          quizResult.is_passed ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                        )}>
                          <Award className="w-8 h-8" />
                        </div>
                        <div>
                          <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                            {t.quizResultTitle(activeQuizModule.modOrder)}
                          </span>
                          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 mt-1">
                            {quizResult.is_passed ? t.quizPassedHeadline : t.quizKeepPracticingHeadline}
                          </h2>
                        </div>
                        <div className="inline-block bg-white px-8 py-4 rounded-2xl border border-gray-200 shadow-xs">
                          <span className="text-4xl font-black text-[#E52320]">{quizResult.score}%</span>
                          <span className="block text-xs font-bold text-gray-600 mt-1">
                            {t.quizScoreBreakdown(quizResult.correct_count, quizResult.total_questions)}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                          <button
                            onClick={() => {
                              setQuizAnswers({});
                              setQuizResult(null);
                            }}
                            className="px-4 py-2 rounded-xl bg-white border border-gray-300 hover:bg-gray-50 text-gray-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            <RotateCcw className="w-4 h-4" />
                            <span>{t.retakeQuiz}</span>
                          </button>
                          <button
                            onClick={() => setActiveQuizModule(null)}
                            className="px-5 py-2 rounded-xl bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold cursor-pointer"
                          >
                            {t.backToCurriculum}
                          </button>
                        </div>
                      </div>

                      {/* Question-by-Question Review */}
                      <div className="space-y-4">
                        <h3 className="text-sm font-black text-gray-900">{t.detailedAnswerReview}</h3>
                        {quizResult.review.map((rev, idx) => (
                          <div key={rev.question_id} className="p-5 bg-white border border-gray-200 rounded-2xl space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs font-extrabold text-gray-900">
                                Q{idx + 1}. {rev.question_text}
                              </span>
                              <span className={cn(
                                'px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 flex items-center gap-1',
                                rev.is_correct ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                              )}>
                                {rev.is_correct ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                                {rev.is_correct ? t.correctLabel : t.incorrectLabel}
                              </span>
                            </div>
                            {rev.code_snippet && (
                              <pre className="p-3 bg-[#1E1E1E] text-gray-100 rounded-xl font-mono text-xs overflow-x-auto">
                                {rev.code_snippet}
                              </pre>
                            )}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {rev.options.map((opt, optIdx) => {
                                const isUserChoice = rev.user_answer === optIdx;
                                const isRight = rev.correct_index === optIdx;
                                return (
                                  <div
                                    key={optIdx}
                                    className={cn(
                                      'px-3 py-2 rounded-xl border text-xs flex items-center justify-between',
                                      isRight
                                        ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold'
                                        : isUserChoice
                                        ? 'bg-rose-50 border-rose-400 text-rose-900 font-semibold'
                                        : 'bg-gray-50 border-gray-200 text-gray-600'
                                    )}
                                  >
                                    <span>{String.fromCharCode(65 + optIdx)}. {opt}</span>
                                    {isRight && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                                    {isUserChoice && !isRight && <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />}
                                  </div>
                                );
                              })}
                            </div>
                            {rev.explanation && (
                              <p className="text-xs text-gray-600 bg-blue-50/60 border border-blue-100 rounded-xl p-3">
                                <strong className="text-blue-900">{t.explanationLabel}</strong> {rev.explanation}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    /* INTERACTIVE QUIZ QUESTIONS SHEET */
                    <div className="space-y-5">
                      <div className="flex items-center justify-between bg-gray-50 px-4 py-3 rounded-xl border border-gray-200 text-xs">
                        <span className="font-bold text-gray-700">
                          {t.questionsCountLabel(quizData.questions.length)}
                        </span>
                        <span className="font-extrabold text-[#E52320]">
                          {t.answeredLabel(Object.keys(quizAnswers).length, quizData.questions.length)}
                        </span>
                      </div>

                      {quizData.questions.map((q, qIdx) => {
                        const selectedIdx = quizAnswers[String(q.id)];
                        return (
                          <div key={q.id} className="p-5 sm:p-6 bg-white border border-gray-200 rounded-2xl space-y-4 shadow-2xs">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-sm font-bold text-gray-900 leading-snug">
                                <span className="text-[#E52320] mr-1.5">Q{qIdx + 1}.</span>
                                {q.question_text}
                              </h3>
                              {q.topic_name && (
                                <span className="text-[10px] font-semibold bg-gray-100 text-gray-600 px-2 py-0.5 rounded shrink-0">
                                  {q.topic_name}
                                </span>
                              )}
                            </div>

                            {q.code_snippet && (
                              <pre className="p-4 bg-[#1E1E1E] text-gray-100 rounded-xl font-mono text-xs overflow-x-auto border border-gray-800">
                                {q.code_snippet}
                              </pre>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              {q.options.map((opt, optIdx) => {
                                const isSelected = selectedIdx === optIdx;
                                const letter = String.fromCharCode(65 + optIdx);
                                return (
                                  <button
                                    key={optIdx}
                                    type="button"
                                    onClick={() =>
                                      setQuizAnswers((prev) => ({
                                        ...prev,
                                        [String(q.id)]: optIdx,
                                      }))
                                    }
                                    className={cn(
                                      'p-3.5 rounded-xl border text-xs text-left font-medium transition-all flex items-center justify-between gap-2 cursor-pointer',
                                      isSelected
                                        ? 'border-[#E52320] bg-red-50/70 text-[#111827] ring-1 ring-[#E52320] font-bold'
                                        : 'border-gray-200 bg-white hover:border-gray-400 text-gray-700'
                                    )}
                                  >
                                    <span>
                                      <strong className="mr-1.5">{letter}.</strong>
                                      {opt}
                                    </span>
                                    <span
                                      className={cn(
                                        'w-4 h-4 rounded-full border flex items-center justify-center shrink-0',
                                        isSelected ? 'border-[#E52320] bg-[#E52320]' : 'border-gray-300'
                                      )}
                                    >
                                      {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}

                      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                        <span className="text-xs text-gray-500">
                          Click an option for each question, then submit to calculate your score.
                        </span>
                        <button
                          type="button"
                          onClick={handleSubmitModuleQuiz}
                          disabled={quizSubmitting || Object.keys(quizAnswers).length === 0}
                          className="px-6 py-3 rounded-xl bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-black shadow-md transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                          <ClipboardCheck className="w-4 h-4" />
                          <span>{quizSubmitting ? 'Grading Quiz...' : 'Submit Quiz & Get Score'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
              <>
              {/* If not enrolled in this specific course, show non-blocking enroll prompt */}
              {!isEnrolled && (
                <div className="bg-gradient-to-r from-red-50 to-amber-50 border border-red-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-[#E52320]/10 rounded-lg text-[#E52320]">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-900">
                        {t.previewBannerTitle(currentCourse?.title || '')}
                      </p>
                      <p className="text-[11px] text-gray-500">
                        {t.previewBannerDesc}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => void handleEnrollCourse()}
                    className="px-4 py-2 bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold rounded-lg shadow-xs transition flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{t.enrollInCourse}</span>
                  </button>
                </div>
              )}

              {/* Top Navigation Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-gray-100 pb-4">
                <button
                  onClick={handlePrevTopic}
                  disabled={!prevTopic}
                  className={cn(
                    'px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0',
                    prevTopic
                      ? 'bg-gray-100 hover:bg-gray-200 text-gray-700 cursor-pointer'
                      : 'bg-gray-50 text-gray-300 cursor-not-allowed'
                  )}
                >
                  <ChevronLeft className="w-4 h-4 shrink-0" />
                  <span>{t.prevTopic}</span>
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  {isAdmin ? (
                    <Link
                      to="/admin/courses"
                      className="px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold bg-gray-900 hover:bg-black text-white transition flex items-center gap-1.5 shadow-xs whitespace-nowrap"
                      title="Manage course curriculum in Admin Console"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>{t.manageCurriculumAdmin}</span>
                    </Link>
                  ) : isTrainer ? (
                    <Link
                      to="/trainer/dashboard"
                      className="px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold bg-gray-900 hover:bg-black text-white transition flex items-center gap-1.5 shadow-xs whitespace-nowrap"
                      title="Manage course modules and notes in Faculty Portal"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      <span>{t.manageFacultyPortal}</span>
                    </Link>
                  ) : (
                    <button
                      onClick={handleToggleCompleted}
                      className={cn(
                        'px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap',
                        isTopicDone
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                      )}
                    >
                      <Check className="w-4 h-4 shrink-0" />
                      <span>{isTopicDone ? t.completedBadge : t.markCompleted}</span>
                    </button>
                  )}

                  <button
                    onClick={handleNextTopic}
                    disabled={!nextTopic}
                    className={cn(
                      'px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0',
                      nextTopic
                        ? 'bg-[#E52320] hover:bg-[#C51D1A] text-white shadow-xs cursor-pointer'
                        : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    )}
                  >
                    <span>{t.nextTopic}</span>
                    <ChevronRight className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </div>

              {/* Topic Header & Breadcrumb with Inline Language Switcher */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#E52320] bg-red-50 px-2.5 py-1 rounded-md leading-snug">
                    {currentActiveModule?.localized_names?.[currentLanguage] || tutorialData?.moduleName}
                  </span>

                  {/* Inline Topic Language Switcher */}
                  <div className="flex flex-wrap items-center bg-gray-100 rounded-lg p-0.5 border border-gray-200 text-xs font-bold shrink-0">
                    {(['en', 'te', 'ta', 'ms'] as LanguageCode[]).map((lang) => (
                      <button
                        key={lang}
                        onClick={() => setLanguage(lang)}
                        className={cn(
                          'px-2.5 py-1 rounded-md transition-all cursor-pointer text-xs whitespace-nowrap',
                          currentLanguage === lang
                            ? 'bg-white text-[#E52320] shadow-2xs font-extrabold'
                            : 'text-gray-600 hover:text-black'
                        )}
                      >
                        {lang === 'en' ? 'English' : lang === 'te' ? 'తెలుగు' : lang === 'ta' ? 'தமிழ்' : 'Melayu'}
                      </button>
                    ))}
                  </div>
                </div>

                <h1 className="text-2xl sm:text-4xl font-black text-[#111827] tracking-tight">
                  {lessonTitle && !isMixedOrUntranslatedTitle(lessonTitle, currentLanguage)
                    ? cleanLocalizedTitleText(lessonTitle, currentLanguage)
                    : `${tutorialData?.order} ${translateCurriculumTitle(tutorialData?.title, currentLanguage, selectedTopicId)}`}
                </h1>
                <RichLessonText
                  text={tutorialData?.overview}
                  className="text-sm sm:text-base text-gray-600 leading-relaxed pt-1"
                />
              </div>

              {isLessonLoading && (!normalizedLessonBlocks || normalizedLessonBlocks.length === 0) ? (
                <div className="space-y-4 py-6 animate-pulse">
                  <div className="h-6 w-2/3 bg-gray-200 rounded-lg" />
                  <div className="h-4 w-full bg-gray-100 rounded" />
                  <div className="h-4 w-5/6 bg-gray-100 rounded" />
                  <div className="h-32 w-full bg-gray-100 rounded-xl" />
                </div>
              ) : normalizedLessonBlocks && normalizedLessonBlocks.length > 0 ? (
                /* W3Schools & GeeksforGeeks Interactive Content Blocks */
                <div className="space-y-6">
                  {normalizedLessonBlocks.map((block) => {
                    switch (block.type) {
                      case 'heading':
                        return block.level === 1 ? (
                          <h2
                            key={block.id}
                            className="text-xl sm:text-2xl font-black text-[#111827] pt-2 pb-2 border-b border-gray-200"
                          >
                            {block.text}
                          </h2>
                        ) : block.level === 2 ? (
                          <h3
                            key={block.id}
                            className="text-lg sm:text-xl font-extrabold text-[#111827] pt-3 flex items-center gap-2 border-l-4 border-[#E52320] pl-3"
                          >
                            {block.text}
                          </h3>
                        ) : (
                          <h4 key={block.id} className="text-base sm:text-lg font-bold text-gray-800 pt-1">
                            {block.text}
                          </h4>
                        );

                      case 'subheading':
                        return (
                          <h4 key={block.id} className="text-base font-bold text-gray-700 pt-1">
                            {block.text}
                          </h4>
                        );

                      case 'paragraph':
                        return (
                          <RichLessonText
                            key={block.id}
                            text={block.text}
                            className="text-sm sm:text-base text-gray-700 leading-relaxed"
                          />
                        );

                      case 'code':
                        return (
                          <InlineCodeSandbox
                            key={block.id}
                            initialCode={block.code}
                            title={block.title || t.interactivePythonExample}
                            expectedOutput={block.expected_output}
                            lang={currentLanguage}
                            language={
                              selectedCourseId === '1' ||
                              currentCourse?.title.toLowerCase().includes('python') ||
                              block.language === 'python'
                                ? 'python'
                                : 'javascript'
                            }
                          />
                        );

                      case 'output':
                        return (
                          <div
                            key={block.id}
                            className="rounded-xl bg-[#0D1117] border border-gray-800 p-4 font-mono text-xs text-emerald-400 space-y-1"
                          >
                            <span className="text-[10px] font-bold uppercase text-gray-400 tracking-wider">
                              {block.title || t.consoleOutputLabel}
                            </span>
                            <pre className="whitespace-pre-wrap leading-relaxed">{block.output}</pre>
                          </div>
                        );

                      case 'image':
                        return (
                          <div key={block.id} className="space-y-2 text-center py-2">
                            <img
                              src={block.url}
                              alt={block.alt || 'Lesson Image'}
                              className="rounded-xl border border-gray-200 max-h-96 w-full object-cover mx-auto shadow-xs"
                            />
                            {block.caption && (
                              <p className="text-xs text-gray-500 italic font-medium">{block.caption}</p>
                            )}
                          </div>
                        );

                      case 'table':
                        return (
                          <div key={block.id} className="space-y-2 py-2">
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
                                        <td key={cIdx} className="p-3 text-gray-700">
                                          <RichLessonText text={cell} />
                                        </td>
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
                              <span>{block.title || t.importantNoteLabel}</span>
                            </div>
                            <RichLessonText
                              text={block.text}
                              className="text-xs sm:text-sm leading-relaxed"
                            />
                          </div>
                        );
                      }

                      case 'practice':
                        return (
                          <div
                            key={block.id}
                            className="p-5 rounded-2xl border-2 border-emerald-200 bg-emerald-50/30 space-y-4 shadow-2xs"
                          >
                            <div className="flex items-center justify-between">
                              <h4 className="text-sm font-black text-emerald-900 flex items-center gap-2">
                                <Sparkles className="w-4 h-4 text-emerald-600" />
                                {block.title || t.practiceExerciseLabel}
                              </h4>
                              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                                {t.handsOnLabLabel}
                              </span>
                            </div>

                            <p className="text-xs sm:text-sm text-gray-800 font-medium leading-relaxed">
                              {block.prompt}
                            </p>

                            {block.starter_code && (
                              <div className="rounded-xl overflow-hidden bg-[#1E1E1E] p-3 text-xs font-mono text-gray-100 border border-gray-700 space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] uppercase font-bold text-gray-400">{t.starterCodeLabel}</span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditorCode(block.starter_code || '');
                                      setConsoleOutput('');
                                      sandboxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                    }}
                                    className="px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold cursor-pointer transition"
                                  >
                                    {t.loadIntoSandbox}
                                  </button>
                                </div>
                                <pre>{block.starter_code}</pre>
                              </div>
                            )}

                            <div className="flex items-center gap-2 pt-1 flex-wrap">
                              {block.hint && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setRevealedHints((prev) => ({ ...prev, [block.id]: !prev[block.id] }))
                                  }
                                  className="text-xs font-bold text-amber-800 bg-amber-100 hover:bg-amber-200 px-3 py-1.5 rounded-lg transition cursor-pointer"
                                >
                                  {revealedHints[block.id] ? t.hideHint : t.showHint}
                                </button>
                              )}

                              {block.solution_code && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setRevealedSolutions((prev) => ({ ...prev, [block.id]: !prev[block.id] }))
                                  }
                                  className="text-xs font-bold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 px-3 py-1.5 rounded-lg transition cursor-pointer"
                                >
                                  {revealedSolutions[block.id] ? t.hideSolution : t.revealSolution}
                                </button>
                              )}
                            </div>

                            {revealedHints[block.id] && block.hint && (
                              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 leading-relaxed">
                                <strong>{t.hintLabel}</strong> {block.hint}
                              </div>
                            )}

                            {revealedSolutions[block.id] && block.solution_code && (
                              <div className="space-y-2 p-3 bg-white border border-emerald-300 rounded-xl shadow-xs">
                                <div className="text-xs font-bold text-emerald-800">{t.solutionCodeLabel}</div>
                                <pre className="p-3 bg-[#1E1E1E] text-emerald-300 text-xs font-mono rounded-lg overflow-x-auto">
                                  {block.solution_code}
                                </pre>
                                {block.explanation && (
                                  <p className="text-xs text-gray-600 pt-1 leading-relaxed">
                                    <strong>{t.explanationLabel}</strong> {block.explanation}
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

                  {/* INTERACTIVE MONACO EDITOR IN MODULAR VIEW */}
                  <div ref={sandboxRef} className="space-y-3 pt-4 border-t border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-black text-[#111827] flex items-center gap-2">
                          <Terminal className="w-4 h-4 text-emerald-600" />
                          <span>{t.sandboxTitle}</span>
                        </h3>
                        <p className="text-xs text-gray-500">
                          {t.sandboxDesc}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setEditorCode(tutorialData?.defaultEditorCode || '');
                            setConsoleOutput('');
                          }}
                          className="px-2.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-lg flex items-center gap-1 cursor-pointer"
                          title={t.reset}
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>{t.reset}</span>
                        </button>

                        <button
                          onClick={handleRunCode}
                          disabled={isRunning}
                          className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 fill-white" />
                          <span>{isRunning ? t.running : t.runCode}</span>
                        </button>
                      </div>
                    </div>

                    <div className="rounded-xl overflow-hidden border border-gray-300 shadow-sm">
                      <MonacoCodeEditor
                        code={editorCode}
                        onChange={(val) => setEditorCode(val || '')}
                        language={selectedCourseId === '1' || currentCourse?.title.toLowerCase().includes('python') ? 'python' : 'javascript'}
                        height="280px"
                        theme="vs-dark"
                      />
                    </div>

                    {/* Console Output Window */}
                    {consoleOutput && (
                      <div className="rounded-xl bg-[#0D1117] border border-gray-800 p-4 font-mono text-xs text-emerald-400 space-y-1">
                        <div className="flex items-center justify-between text-gray-400 border-b border-gray-800 pb-1 mb-2">
                          <span className="font-bold text-[11px] uppercase tracking-wider">{t.consoleOutput}</span>
                          <button
                            onClick={() => setConsoleOutput('')}
                            className="text-gray-500 hover:text-white cursor-pointer"
                          >
                            &times;
                          </button>
                        </div>
                        <pre className="whitespace-pre-wrap leading-relaxed">{consoleOutput}</pre>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                /* Fallback to Standard Tutorial View */
                <>
                  {/* Key Concepts / Takeaways */}
                  <div className="bg-[#F8F9FA] border border-gray-200 rounded-xl p-5 space-y-3">
                    <h3 className="text-xs font-black uppercase tracking-wider text-gray-800 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <span>{t.keyConcepts}</span>
                    </h3>
                    <ul className="space-y-2 text-xs sm:text-sm text-gray-700">
                      {tutorialData?.keyPoints.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-emerald-600 font-bold mt-0.5">&bull;</span>
                          <RichLessonText text={point} />
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Syntax & Code Box (Interactive Code Editor + Sandbox) */}
                  {tutorialData?.syntaxCode && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-black uppercase tracking-wider text-gray-800 flex items-center gap-2">
                        <Code2 className="w-4 h-4 text-[#E52320]" />
                        <span>{t.syntaxSnippet}</span>
                      </h3>
                      <InlineCodeSandbox
                        initialCode={tutorialData.syntaxCode}
                        title={t.syntaxSnippet}
                        lang={currentLanguage}
                        language={
                          selectedCourseId === '1' || currentCourse?.title.toLowerCase().includes('python')
                            ? 'python'
                            : 'javascript'
                        }
                      />
                    </div>
                  )}

                  {/* INTERACTIVE MONACO EDITOR */}
                  <div ref={sandboxRef} className="space-y-3 pt-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-black text-[#111827] flex items-center gap-2">
                          <Terminal className="w-4 h-4 text-emerald-600" />
                          <span>{t.sandboxTitle}</span>
                        </h3>
                        <p className="text-xs text-gray-500">
                          {t.sandboxDesc}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setEditorCode(tutorialData?.defaultEditorCode || '');
                            setConsoleOutput('');
                          }}
                          className="px-2.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-lg flex items-center gap-1 cursor-pointer"
                          title={t.reset}
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>{t.reset}</span>
                        </button>

                        <button
                          onClick={handleRunCode}
                          disabled={isRunning}
                          className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 fill-white" />
                          <span>{isRunning ? t.running : t.runCode}</span>
                        </button>
                      </div>
                    </div>

                    <div className="rounded-xl overflow-hidden border border-gray-300 shadow-sm">
                      <MonacoCodeEditor
                        code={editorCode}
                        onChange={(val) => setEditorCode(val || '')}
                        language={selectedCourseId === '1' || currentCourse?.title.toLowerCase().includes('python') ? 'python' : 'javascript'}
                        height="280px"
                        theme="vs-dark"
                      />
                    </div>

                    {/* Console Output Window */}
                    {consoleOutput && (
                      <div className="rounded-xl bg-[#0D1117] border border-gray-800 p-4 font-mono text-xs text-emerald-400 space-y-1">
                        <div className="flex items-center justify-between text-gray-400 border-b border-gray-800 pb-1 mb-2">
                          <span className="font-bold text-[11px] uppercase tracking-wider">{t.consoleOutput}</span>
                          <button
                            onClick={() => setConsoleOutput('')}
                            className="text-gray-500 hover:text-white cursor-pointer"
                          >
                            &times;
                          </button>
                        </div>
                        <pre className="whitespace-pre-wrap leading-relaxed">{consoleOutput}</pre>
                      </div>
                    )}
                  </div>

                  {/* Line-by-Line Code Breakdown */}
                  {tutorialData?.lineByLine && tutorialData.lineByLine.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-xs font-black uppercase tracking-wider text-gray-800">
                        {t.lineByLineTitle}
                      </h3>
                      <div className="border border-gray-200 rounded-xl overflow-hidden divide-y divide-gray-100 text-xs">
                        {tutorialData.lineByLine.map((item, idx) => (
                          <div key={idx} className="p-3 bg-white flex flex-col sm:flex-row gap-2">
                            <div className="sm:w-1/2 font-mono font-semibold text-gray-900 bg-gray-50 p-2 rounded-lg">
                              {item.code}
                            </div>
                            <div className="sm:w-1/2 text-gray-600 p-2 leading-relaxed">
                              {item.explanation}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Real Production Use Case */}
                  {tutorialData?.useCase && (
                    <div className="border border-red-100 bg-red-50/40 rounded-xl p-5 space-y-2.5">
                      <h3 className="text-xs font-black uppercase tracking-wider text-[#E52320]">
                        {t.useCaseTitle}: {tutorialData.useCase.title}
                      </h3>
                      <RichLessonText
                        text={tutorialData.useCase.description}
                        className="text-xs text-gray-700 leading-relaxed"
                      />
                      <InlineCodeSandbox
                        initialCode={tutorialData.useCase.code}
                        title={tutorialData.useCase.title || t.useCaseTitle}
                        lang={currentLanguage}
                        language={
                          selectedCourseId === '1' || currentCourse?.title.toLowerCase().includes('python')
                            ? 'python'
                            : 'javascript'
                        }
                      />
                    </div>
                  )}

                  {/* Best Practices */}
                  {tutorialData?.bestPractices && tutorialData.bestPractices.length > 0 && (
                    <div className="border border-gray-200 rounded-xl p-5 space-y-2.5 bg-gray-50/50">
                      <h3 className="text-xs font-black uppercase tracking-wider text-gray-800">
                        {t.bestPracticesTitle}
                      </h3>
                      <ul className="space-y-1.5 text-xs text-gray-700">
                        {tutorialData.bestPractices.map((bp, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="text-emerald-600 font-bold mt-0.5">&bull;</span>
                            <RichLessonText text={bp} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}

              {/* End-of-Module Quiz Call-to-Action when student reaches the last topic of a module */}
              {isLastTopicOfModule && currentActiveModule && (
                <div className="p-5 rounded-2xl bg-gradient-to-r from-red-50 via-amber-50/60 to-white border border-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-xl bg-[#E52320] text-white shrink-0">
                      <ClipboardCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-gray-900">
                        {t.readyForQuizBanner(currentActiveModule.order || 1)}
                      </h3>
                      <p className="text-xs text-gray-600 mt-0.5">
                        {currentActiveModule.localized_names?.[currentLanguage] || currentActiveModule.title}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      handleOpenModuleQuiz(
                        currentActiveModule,
                        currentActiveModule.order || 1,
                        currentActiveModule.localized_names?.[currentLanguage] || currentActiveModule.title
                      )
                    }
                    className="px-5 py-2.5 rounded-xl bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-black shadow-sm transition flex items-center gap-2 shrink-0 cursor-pointer"
                  >
                    <ClipboardCheck className="w-4 h-4" />
                    <span>{t.takeModuleQuizCta(currentActiveModule.order || 1)}</span>
                  </button>
                </div>
              )}

              {/* Bottom Navigation Buttons */}
              <div className="pt-6 border-t border-gray-200 flex items-center justify-between gap-4">
                <button
                  onClick={handlePrevTopic}
                  disabled={!prevTopic}
                  className={cn(
                    'px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors',
                    prevTopic
                      ? 'bg-gray-100 hover:bg-gray-200 text-gray-800 cursor-pointer'
                      : 'bg-gray-50 text-gray-300 cursor-not-allowed'
                  )}
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>❮ {t.prevTopic}</span>
                </button>

                <button
                  onClick={handleNextTopic}
                  disabled={!nextTopic}
                  className={cn(
                    'px-6 py-2.5 font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2',
                    nextTopic
                      ? isAdminOrTrainer
                        ? 'bg-[#E52320] hover:bg-[#C51D1A] text-white cursor-pointer'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  )}
                >
                  <span>{isAdminOrTrainer ? t.nextTopic : t.completeAndNext}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              </>
              )}
            </>
          )}
        </main>
      </div>

      {/* Student Profile & Password Reset Modal */}
      <StudentProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        initialTab={profileModalTab}
      />
    </div>
  );
};

export default StudentDashboard;
