import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import {
  Users,
  HelpCircle,
  FolderGit2,
  Award,
  ChevronRight,
  ChevronDown,
  Clock,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  BookOpen,
  Layers,
  Edit3,
  Plus,
  Trash2,
  Upload,
  FileText,
  FileCode,
  Download,
  ExternalLink,
  X,
  AlertCircle,
  Eye,
  Check,
  Send,
  Code2,
  Paperclip,
  CheckCircle,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { MOCK_DOUBTS, MOCK_PROJECT_DETAILS } from '../../data/mockData';
import { adminService, CourseManageItem, QuizQuestionDraft } from '../../services/adminService';
import { cn } from '../../utils/cn';
import { TopicLessonEditorModal } from '../../components/admin/TopicLessonEditorModal';
import { ModuleQuizBuilder } from '../../components/trainer/ModuleQuizBuilder';

interface TrainerTopicItem {
  id: number;
  order_number: number;
  name: string;
  summary?: string;
  notes_text?: string;
  pdf_url?: string;
  content_status?: string;
  has_lesson?: boolean;
  has_exercises?: boolean;
  has_game?: boolean;
}

interface TrainerModuleItem {
  id: number;
  sequence_number: number;
  name: string;
  description?: string;
  quiz_questions_count?: number;
  topics: TrainerTopicItem[];
}

export const TrainerDashboard: React.FC = () => {
  const { user } = useAuth();

  const [assignedCourses, setAssignedCourses] = useState<CourseManageItem[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [activeTrainerSection, setActiveTrainerSection] = useState<'modules' | 'students'>('modules');

  // Accordion expanded modules state: set of module IDs
  const [expandedModules, setExpandedModules] = useState<Set<number>>(new Set([1]));

  // Modal 1: Add New Module State
  const [isAddModuleOpen, setIsAddModuleOpen] = useState(false);
  const [newModuleName, setNewModuleName] = useState('');
  const [newModuleSeq, setNewModuleSeq] = useState<number>(1);
  const [newModuleDesc, setNewModuleDesc] = useState('');
  const [isSubmittingModule, setIsSubmittingModule] = useState(false);

  // Modal 2: Add New Topic State
  const [isAddTopicOpen, setIsAddTopicOpen] = useState(false);
  const [targetModuleId, setTargetModuleId] = useState<number | null>(null);
  const [newTopicName, setNewTopicName] = useState('');
  const [newTopicOrder, setNewTopicOrder] = useState<number>(1);
  const [newTopicSummary, setNewTopicSummary] = useState('');
  const [newTopicNotes, setNewTopicNotes] = useState('');
  const [newTopicPdfUrl, setNewTopicPdfUrl] = useState('');
  const [newTopicStatus, setNewTopicStatus] = useState<'published' | 'draft'>('published');
  const [isSubmittingTopic, setIsSubmittingTopic] = useState(false);

  // Modal 3: Upload Notes & PDF Modal (Quick Material Editor)
  const [isMaterialModalOpen, setIsMaterialModalOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState<TrainerTopicItem | null>(null);
  const [materialNotesText, setMaterialNotesText] = useState('');
  const [materialSyntax, setMaterialSyntax] = useState('');
  const [materialPdfUrl, setMaterialPdfUrl] = useState('');
  const [materialFile, setMaterialFile] = useState<File | null>(null);
  const [materialStatus, setMaterialStatus] = useState<'published' | 'draft'>('published');
  const [isSavingMaterial, setIsSavingMaterial] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Modal 4: Quick Ingest Modal
  const [isIngestModalOpen, setIsIngestModalOpen] = useState(false);
  const [ingestModuleId, setIngestModuleId] = useState<number | null>(null);
  const [ingestText, setIngestText] = useState('');
  const [isIngesting, setIsIngesting] = useState(false);

  // Modal 5: Module Quiz Upload Modal
  const [quizModalModule, setQuizModalModule] = useState<{ id: number; name: string } | null>(null);
  const [moduleQuizQuestions, setModuleQuizQuestions] = useState<QuizQuestionDraft[]>([]);
  const [loadingModuleQuiz, setLoadingModuleQuiz] = useState(false);
  const [savingModuleQuiz, setSavingModuleQuiz] = useState(false);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4500);
  };

  useEffect(() => {
    loadAssignedCourses();
  }, []);

  const loadAssignedCourses = async () => {
    try {
      setLoadingCourses(true);
      const res = await adminService.getInstructorAssignedCourses();
      const list = res.assigned_courses || [];
      setAssignedCourses(list);
      if (list.length > 0 && selectedCourseId === null) {
        setSelectedCourseId(list[0].id);
        // Expand first module by default
        const firstMod = (list[0] as any).modules?.[0];
        if (firstMod) {
          setExpandedModules(new Set([firstMod.id || 1]));
        }
      }
    } catch (e) {
      console.error('Error loading assigned courses:', e);
    } finally {
      setLoadingCourses(false);
    }
  };

  const currentCourse = assignedCourses.find((c) => c.id === selectedCourseId) || assignedCourses[0];

  const currentModules: TrainerModuleItem[] = (currentCourse as any)?.modules || [
    {
      id: 1,
      sequence_number: 1,
      name: 'Module 1 · Introduction to Python',
      description: 'Environment setup, syntax fundamentals, and basic input/output.',
      topics: [
        { id: 101, order_number: 1, name: 'What is Python?', summary: 'High-level interpreted language overview.', notes_text: 'Python is a high-level interpreted programming language...', pdf_url: '', content_status: 'published', has_lesson: true },
        { id: 102, order_number: 2, name: 'History & Development', summary: 'Guido van Rossum 1991 release history.', notes_text: '', pdf_url: '', content_status: 'published', has_lesson: true },
        { id: 103, order_number: 3, name: 'Why Python is Popular?', summary: 'Readability, standard library, and ecosystem.', notes_text: '', pdf_url: '', content_status: 'published', has_lesson: true },
      ],
    },
  ];

  // Interactive Modular Lesson Content Editor State
  const [editingLessonTopic, setEditingLessonTopic] = useState<{
    topicId: number | string;
    topicName?: string;
    courseTitle?: string;
    courseId?: number;
    moduleName?: string;
    moduleNumber?: number;
  } | null>(null);

  const toggleModuleAccordion = (modId: number) => {
    setExpandedModules((prev) => {
      const next = new Set(prev);
      if (next.has(modId)) {
        next.delete(modId);
      } else {
        next.add(modId);
      }
      return next;
    });
  };

  // 1. Handle Add Module
  const handleOpenAddModule = () => {
    const nextSeq = (currentModules.length || 0) + 1;
    setNewModuleSeq(nextSeq);
    setNewModuleName(`Module ${nextSeq} · `);
    setNewModuleDesc('');
    setIsAddModuleOpen(true);
  };

  const handleSaveModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCourse) return;
    setIsSubmittingModule(true);
    try {
      await adminService.addInstructorModule(currentCourse.id, {
        name: newModuleName,
        sequence_number: newModuleSeq,
        description: newModuleDesc,
      });
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
      showToast(`Module "${newModuleName}" created successfully!`);
      setIsAddModuleOpen(false);
      await loadAssignedCourses();
    } catch (err: any) {
      showToast(err?.message || 'Failed to create module.', 'error');
    } finally {
      setIsSubmittingModule(false);
    }
  };

  // 2. Handle Add Topic
  const handleOpenAddTopic = (moduleId: number) => {
    setTargetModuleId(moduleId);
    const targetMod = currentModules.find((m) => m.id === moduleId);
    const nextOrder = (targetMod?.topics?.length || 0) + 1;
    setNewTopicOrder(nextOrder);
    setNewTopicName('');
    setNewTopicSummary('');
    setNewTopicNotes('');
    setNewTopicPdfUrl('');
    setNewTopicStatus('published');
    setIsAddTopicOpen(true);
  };

  const handleSaveTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetModuleId) return;
    setIsSubmittingTopic(true);
    try {
      await adminService.addInstructorTopic(targetModuleId, {
        name: newTopicName,
        order_number: newTopicOrder,
        summary: newTopicSummary,
        notes_text: newTopicNotes,
        pdf_url: newTopicPdfUrl,
        content_status: newTopicStatus,
      });
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
      showToast(`Topic "${newTopicName}" added to curriculum!`);
      setIsAddTopicOpen(false);
      await loadAssignedCourses();
    } catch (err: any) {
      showToast(err?.message || 'Failed to add topic.', 'error');
    } finally {
      setIsSubmittingTopic(false);
    }
  };

  // 3. Handle Quick Upload Notes & PDF for Topic
  const handleOpenMaterialModal = (topic: TrainerTopicItem) => {
    setEditingTopic(topic);
    setMaterialNotesText(topic.notes_text || topic.summary || '');
    setMaterialSyntax(`# Sample syntax & code snippet for ${topic.name}\nprint("${topic.name} executed")`);
    setMaterialPdfUrl(topic.pdf_url || '');
    setMaterialFile(null);
    setMaterialStatus((topic.content_status as any) || 'published');
    setIsMaterialModalOpen(true);
  };

  const handleSaveMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTopic) return;
    setIsSavingMaterial(true);
    try {
      await adminService.uploadTopicMaterial(editingTopic.id, {
        name: editingTopic.name,
        notes_text: materialNotesText,
        syntax_sample: materialSyntax,
        pdf_url: materialPdfUrl,
        content_status: materialStatus,
        file: materialFile || undefined,
      });
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
      showToast(`Notes and study materials updated for "${editingTopic.name}"!`);
      setIsMaterialModalOpen(false);
      await loadAssignedCourses();
    } catch (err: any) {
      showToast(err?.message || 'Failed to update topic materials.', 'error');
    } finally {
      setIsSavingMaterial(false);
    }
  };

  // 4. Handle Delete Module & Topic
  const handleDeleteModule = async (moduleId: number, modName: string) => {
    if (!window.confirm(`Are you sure you want to delete "${modName}" and all its topics?`)) return;
    try {
      await adminService.deleteInstructorModule(moduleId);
      showToast(`Module "${modName}" removed.`);
      await loadAssignedCourses();
    } catch (err: any) {
      showToast(err?.message || 'Failed to delete module.', 'error');
    }
  };

  const handleDeleteTopic = async (topicId: number, topicName: string) => {
    if (!window.confirm(`Are you sure you want to remove topic "${topicName}"?`)) return;
    try {
      await adminService.deleteInstructorTopic(topicId);
      showToast(`Topic "${topicName}" removed.`);
      await loadAssignedCourses();
    } catch (err: any) {
      showToast(err?.message || 'Failed to delete topic.', 'error');
    }
  };

  // 5. Ingestion of notes/PDF into module
  const handleOpenIngest = (moduleId: number) => {
    setIngestModuleId(moduleId);
    setIngestText('');
    setIsIngestModalOpen(true);
  };

  const handleExecuteIngest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ingestModuleId || !ingestText.trim()) return;
    setIsIngesting(true);
    try {
      const matchRes = await adminService.matchModuleContent(ingestModuleId, ingestText);
      const updates = (matchRes.topics || [])
        .filter((t) => t.extracted_content)
        .map((t) => ({
          topic_id: t.topic_id,
          topic_name: t.topic_name,
          order_number: t.order_number,
          extracted_content: t.extracted_content!,
        }));

      if (updates.length > 0) {
        await adminService.applyModuleContent(ingestModuleId, updates);
        confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
        showToast(`Successfully extracted and applied notes to ${updates.length} topics!`);
      } else {
        showToast('Document parsed, but no matching topic sections were found.', 'error');
      }
      setIsIngestModalOpen(false);
      await loadAssignedCourses();
    } catch (err: any) {
      showToast(err?.message || 'Failed to ingest document content.', 'error');
    } finally {
      setIsIngesting(false);
    }
  };

  const handleOpenModuleQuizModal = async (mod: TrainerModuleItem) => {
    setQuizModalModule({ id: mod.id, name: mod.name });
    setLoadingModuleQuiz(true);
    try {
      const res = await adminService.getInstructorModuleQuiz(mod.id);
      setModuleQuizQuestions(res.questions || []);
    } catch {
      setModuleQuizQuestions([]);
    } finally {
      setLoadingModuleQuiz(false);
    }
  };

  const handleSaveModuleQuiz = async () => {
    if (!quizModalModule) return;
    setSavingModuleQuiz(true);
    try {
      const res = await adminService.saveInstructorModuleQuiz(quizModalModule.id, {
        questions: moduleQuizQuestions,
      });
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
      showToast(res.message || 'Module quiz saved and dumped to students!');
      setQuizModalModule(null);
      await loadAssignedCourses();
    } catch (err: any) {
      showToast(err?.message || 'Failed to save module quiz.', 'error');
    } finally {
      setSavingModuleQuiz(false);
    }
  };

  // Metrics
  const totalAssignedCount = assignedCourses.length || 2;
  const totalModulesCount = assignedCourses.reduce((acc, c) => acc + (c.modules_count || (c as any).modules?.length || 0), 0) || currentModules.length;
  const totalTopicsCount = assignedCourses.reduce((acc, c) => acc + (c.topics_count || 0), 0) || currentModules.reduce((acc, m) => acc + m.topics.length, 0);
  const totalEnrolledStudents = assignedCourses.reduce((acc, c) => acc + (c.enrolled_students_count ?? (c.enrolled_students?.length || 0)), 0) || 1;

  return (
    <div className="space-y-6 pb-16">
      {/* Toast Alert Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={cn(
              'fixed top-20 right-6 z-50 px-4 py-3 rounded-xl shadow-lg border text-xs font-bold flex items-center gap-2 max-w-md',
              toast.type === 'success'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-red-50 border-red-300 text-red-800'
            )}
          >
            {toast.type === 'success' ? (
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span>{toast.message}</span>
            <button
              onClick={() => setToast(null)}
              className="ml-auto text-gray-400 hover:text-gray-700 cursor-pointer"
            >
              &times;
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mentor Welcome Banner */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-200 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-red-50 text-[#E52320] text-xs font-bold px-2.5 py-0.5 rounded-full border border-red-100 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              Faculty Instructor &bull; {user?.fullName || 'Mr. Arun Kumar'}
            </span>
            <span className="text-[11px] font-mono text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
              ID: {user?.studentId || 'HAMO-TRN-2026-002'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 mt-2 tracking-tight">
            Trainer Curriculum &amp; Content Console
          </h1>
          <p className="text-xs text-gray-500 mt-1 max-w-2xl leading-relaxed">
            Manage your allocated courses below. Add course modules, create topics, upload lecture notes, and attach PDF study materials directly to your assigned curriculum.
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2.5">
          <Link to={`/trainer/courses/${selectedCourseId || 1}/studio`}>
            <Button
              size="sm"
              className="bg-[#E52320] text-white hover:bg-[#C51D1A] shadow-xs"
              leftIcon={<BookOpen className="w-4 h-4" />}
            >
              Open Content Studio ✍️
            </Button>
          </Link>
          <Link to="/trainer/doubts">
            <Button size="sm" variant="outline" leftIcon={<HelpCircle className="w-4 h-4" />}>
              Doubts Queue (2)
            </Button>
          </Link>
          <Link to="/trainer/projects">
            <Button size="sm" variant="outline" leftIcon={<FolderGit2 className="w-4 h-4" />}>
              Projects (1)
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 space-y-1 bg-white border-gray-200 shadow-2xs">
          <span className="text-xs text-gray-500 font-semibold">Allocated Courses</span>
          <p className="text-2xl font-black text-gray-900">{totalAssignedCount} Tracks</p>
          <p className="text-[11px] text-blue-600 font-medium">Assigned to your teaching roster</p>
        </Card>

        <Card className="p-5 space-y-1 bg-white border-gray-200 shadow-2xs">
          <span className="text-xs text-gray-500 font-semibold">Curriculum Modules</span>
          <p className="text-2xl font-black text-gray-900">{totalModulesCount} Modules</p>
          <p className="text-[11px] text-emerald-600 font-medium">Structured syllabus progression</p>
        </Card>

        <Card className="p-5 space-y-1 bg-white border-gray-200 shadow-2xs">
          <span className="text-xs text-gray-500 font-semibold">Published Topics &amp; Notes</span>
          <p className="text-2xl font-black text-[#E52320]">{totalTopicsCount} Topics</p>
          <p className="text-[11px] text-gray-500">Available to enrolled students</p>
        </Card>

        <Card className="p-5 space-y-1 bg-white border-gray-200 shadow-2xs">
          <span className="text-xs text-gray-500 font-semibold">Active Enrolled Students</span>
          <p className="text-2xl font-black text-gray-900">{totalEnrolledStudents} Students</p>
          <p className="text-[11px] text-emerald-600 font-medium">Actively learning your tracks</p>
        </Card>
      </div>

      {/* ===================================================================== */}
      {/* ALLOCATED COURSES & CURRICULUM WORKSPACE                              */}
      {/* ===================================================================== */}
      <Card className="p-6 sm:p-8 space-y-6 bg-white border-gray-200 shadow-xs">
        {/* Allocated Courses Tab Switcher */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
            <div>
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#E52320]" />
                <h2 className="text-base sm:text-lg font-black text-gray-900">
                  My Allocated Courses &amp; Modules Management
                </h2>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                Select your allocated course below to add modules, publish topics, view enrolled students, and upload lecture notes.
              </p>
            </div>

            <button
              onClick={handleOpenAddModule}
              className="px-4 py-2 rounded-xl bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Module</span>
            </button>
          </div>

          {/* Course Tabs */}
          <div className="flex items-center gap-2 mt-4 overflow-x-auto pb-2">
            {assignedCourses.map((c) => {
              const isSelected = c.id === selectedCourseId;
              const enrolledCount = c.enrolled_students_count ?? (c.enrolled_students?.length || 0);
              return (
                <button
                  key={c.id}
                  onClick={() => setSelectedCourseId(c.id)}
                  className={cn(
                    'px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer border',
                    isSelected
                      ? 'bg-gray-900 text-white border-gray-900 shadow-xs'
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                  )}
                >
                  <BookOpen className={cn('w-3.5 h-3.5', isSelected ? 'text-red-400' : 'text-gray-400')} />
                  <span>{c.title}</span>
                  <span
                    className={cn(
                      'text-[10px] px-2 py-0.5 rounded-full font-bold',
                      isSelected ? 'bg-red-600 text-white' : 'bg-gray-200 text-gray-700'
                    )}
                  >
                    {enrolledCount} Enrolled
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Course Overview Banner */}
        {currentCourse && (
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-gray-50 via-white to-gray-50 border border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold text-[#E52320] uppercase tracking-wider">
                  Active Allocated Track
                </span>
                <span className="text-[11px] text-gray-400">&bull;</span>
                <span className="text-xs font-medium text-gray-600">{currentCourse.category}</span>
              </div>
              <h3 className="text-lg font-black text-gray-900">{currentCourse.title}</h3>
              <p className="text-xs text-gray-500 max-w-2xl line-clamp-2">
                {currentCourse.description || 'Master step-by-step programming syntax, modules, and production projects.'}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="text-right">
                <span className="text-[11px] font-bold text-gray-500 block">Readiness</span>
                <span className="text-sm font-black text-emerald-600">
                  {currentCourse.readiness_percentage ?? 100}% Ready
                </span>
              </div>
              <Link to={`/trainer/courses/${currentCourse.id}/studio`}>
                <Button size="sm" variant="outline" className="text-xs" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                  Content Studio
                </Button>
              </Link>
            </div>
          </div>
        )}

        {/* Section View Switcher: Modules vs Enrolled Students */}
        <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
          <button
            type="button"
            onClick={() => setActiveTrainerSection('modules')}
            className={cn(
              'px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer',
              activeTrainerSection === 'modules'
                ? 'bg-red-50 text-[#E52320] border border-red-200 shadow-2xs'
                : 'text-gray-600 hover:text-gray-900'
            )}
          >
            <Layers className="w-4 h-4" />
            <span>Curriculum Modules ({currentModules.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTrainerSection('students')}
            className={cn(
              'px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer',
              activeTrainerSection === 'students'
                ? 'bg-red-50 text-[#E52320] border border-red-200 shadow-2xs'
                : 'text-gray-600 hover:text-gray-900'
            )}
          >
            <Users className="w-4 h-4" />
            <span>Enrolled Students Learning This Course ({(currentCourse?.enrolled_students || []).length})</span>
          </button>
        </div>

        {activeTrainerSection === 'students' ? (
          /* Enrolled Students Table for Current Course */
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#E52320]" />
                  <span>Enrolled Cohort &bull; {currentCourse?.title}</span>
                </h4>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Real-time students enrolled in this course and actively completing curriculum topics under your guidance.
                </p>
              </div>
              <Link to="/trainer/students">
                <Button size="sm" variant="outline" className="text-xs" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                  Full Cohort Roster
                </Button>
              </Link>
            </div>

            {(currentCourse?.enrolled_students || []).length === 0 ? (
              <div className="p-8 text-center bg-gray-50 border border-dashed border-gray-300 rounded-2xl space-y-2">
                <Users className="w-8 h-8 text-gray-400 mx-auto" />
                <p className="text-sm font-bold text-gray-700">No Enrolled Students Yet</p>
                <p className="text-xs text-gray-500 max-w-sm mx-auto">
                  Students enrolled in this course will appear here with live topic progress and batch information.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-gray-200">
                <table className="w-full text-left text-xs min-w-[700px]">
                  <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 uppercase text-[10px] tracking-wider font-bold">
                    <tr>
                      <th className="py-3 px-4">Student &amp; College</th>
                      <th className="py-3 px-4">Student ID</th>
                      <th className="py-3 px-4">Batch &amp; Timing</th>
                      <th className="py-3 px-4">Course Progress</th>
                      <th className="py-3 px-4">Enrolled Date</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(currentCourse?.enrolled_students || []).map((st) => (
                      <tr key={st.id} className="hover:bg-gray-50/80 transition-colors">
                        <td className="py-3.5 px-4">
                          <p className="font-bold text-gray-900">{st.name}</p>
                          <p className="text-[11px] text-gray-500">{st.email}</p>
                          {(st.gender || st.education_level) && (
                            <p className="text-[10px] text-blue-700 font-semibold mt-0.5">
                              {[st.gender, st.education_level].filter(Boolean).join(' · ')}
                            </p>
                          )}
                          <p className="text-[10px] text-gray-400">{st.college || 'Institute Student'}</p>
                        </td>
                        <td className="py-3.5 px-4 font-mono font-semibold text-gray-700">
                          {st.student_id_code || `HAMO-STD-2026-${st.id}`}
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-gray-800">{st.batch_name || 'Morning'}</p>
                          <p className="text-[11px] text-gray-500">{st.batch_timing || '09:00 AM - 11:00 AM'}</p>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="space-y-1 max-w-[160px]">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-bold text-gray-700">
                                {st.completed_topics ?? 0} / {st.total_topics ?? 0} topics
                              </span>
                              <span className="font-extrabold text-emerald-600">
                                {st.progress_percentage ?? 0}%
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-emerald-500 rounded-full"
                                style={{ width: `${st.progress_percentage ?? 0}%` }}
                              />
                            </div>
                            {st.quiz_best_score !== null && st.quiz_best_score !== undefined && (
                              <p className="text-[10px] font-semibold text-indigo-700">
                                Best Quiz: {st.quiz_best_score}%
                              </p>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-gray-500">{st.enrolled_at || '2026-02-15'}</td>
                        <td className="py-3.5 px-4">
                          <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase">
                            {st.status || 'Active'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
        /* Modules & Topics Tree */
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-gray-500" />
              <span>Curriculum Modules ({currentModules.length})</span>
            </h4>
            <span className="text-xs text-gray-400">Click any module to view topics, upload notes, or attach PDFs</span>
          </div>

          {loadingCourses ? (
            <div className="py-12 text-center text-xs text-gray-500">Loading course curriculum...</div>
          ) : currentModules.length === 0 ? (
            <div className="p-8 text-center bg-gray-50 border border-dashed border-gray-300 rounded-2xl space-y-3">
              <BookOpen className="w-8 h-8 text-gray-400 mx-auto" />
              <p className="text-sm font-bold text-gray-700">No Modules in this Course Yet</p>
              <p className="text-xs text-gray-500 max-w-sm mx-auto">
                As the allocated trainer, you can start building the curriculum now by adding your first module.
              </p>
              <button
                onClick={handleOpenAddModule}
                className="px-4 py-2 rounded-xl bg-[#E52320] text-white text-xs font-bold hover:bg-[#C51D1A] transition-colors cursor-pointer"
              >
                + Add First Module
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {currentModules.map((mod) => {
                const isExpanded = expandedModules.has(mod.id);
                const topics = mod.topics || [];

                return (
                  <div
                    key={mod.id}
                    className="border border-gray-200 rounded-2xl overflow-hidden bg-white shadow-2xs transition-all"
                  >
                    {/* Module Header Bar */}
                    <div className="p-4 sm:p-5 bg-gray-50/70 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div
                        className="flex items-center gap-3 cursor-pointer flex-1"
                        onClick={() => toggleModuleAccordion(mod.id)}
                      >
                        <button
                          type="button"
                          className="p-1 rounded-md text-gray-500 hover:text-gray-900 hover:bg-gray-200/50 transition-colors"
                        >
                          {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                        </button>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-gray-900">
                              {mod.name.startsWith('Module') ? mod.name : `Module ${mod.sequence_number} · ${mod.name}`}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                              {topics.length} Topics
                            </span>
                          </div>
                          {mod.description && (
                            <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{mod.description}</p>
                          )}
                        </div>
                      </div>

                      {/* Module Actions */}
                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <button
                          onClick={() => handleOpenAddTopic(mod.id)}
                          className="px-3 py-1.5 rounded-lg bg-white border border-gray-300 hover:border-[#E52320] text-gray-700 hover:text-[#E52320] text-xs font-bold flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                          title="Add Topic to this Module"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Topic</span>
                        </button>

                        <button
                          onClick={() => handleOpenIngest(mod.id)}
                          className="px-3 py-1.5 rounded-lg bg-white border border-gray-300 hover:border-blue-500 text-gray-700 hover:text-blue-600 text-xs font-bold flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                          title="Dump PDF / Lecture notes into this module"
                        >
                          <FileText className="w-3.5 h-3.5 text-blue-600" />
                          <span>Ingest Notes</span>
                        </button>

                        <button
                          onClick={() => handleOpenModuleQuizModal(mod)}
                          className="px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-300 hover:border-[#E52320] text-amber-900 hover:text-[#E52320] text-xs font-bold flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                          title="Upload End-of-Module Quiz questions & answers for students"
                        >
                          <HelpCircle className="w-3.5 h-3.5 text-[#E52320]" />
                          <span>Module Quiz ({mod.quiz_questions_count ?? 0})</span>
                        </button>

                        <button
                          onClick={() => handleDeleteModule(mod.id, mod.name)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          title="Delete Module"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Topics List (Accordion Body) */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="divide-y divide-gray-100"
                        >
                          {topics.length === 0 ? (
                            <div className="p-6 text-center text-xs text-gray-500 space-y-2">
                              <p>No topics added to this module yet.</p>
                              <button
                                onClick={() => handleOpenAddTopic(mod.id)}
                                className="text-xs font-bold text-[#E52320] hover:underline"
                              >
                                + Add first topic now
                              </button>
                            </div>
                          ) : (
                            topics.map((top) => {
                              const isPublished = top.content_status === 'published';
                              const hasNotes = Boolean(top.notes_text || top.has_lesson);
                              const hasPdf = Boolean(top.pdf_url);

                              return (
                                <div
                                  key={top.id}
                                  className="p-3.5 sm:p-4 hover:bg-gray-50/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                >
                                  <div className="flex items-start gap-3">
                                    <span className="font-mono text-xs font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded shrink-0 mt-0.5">
                                      {mod.sequence_number}.{top.order_number}
                                    </span>
                                    <div>
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <h5 className="text-xs font-bold text-gray-900">{top.name}</h5>
                                        <span
                                          className={cn(
                                            'text-[10px] font-bold px-2 py-0.2 rounded-full border',
                                            isPublished
                                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                              : 'bg-amber-50 text-amber-700 border-amber-200'
                                          )}
                                        >
                                          {isPublished ? 'Published' : 'Draft'}
                                        </span>

                                        {hasNotes && (
                                          <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.2 rounded flex items-center gap-1 border border-blue-100">
                                            <FileText className="w-3 h-3" />
                                            Notes
                                          </span>
                                        )}

                                        {hasPdf && (
                                          <a
                                            href={top.pdf_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-[10px] font-semibold text-purple-700 bg-purple-50 px-2 py-0.2 rounded flex items-center gap-1 border border-purple-100 hover:underline"
                                            title="View attached study material"
                                          >
                                            <Paperclip className="w-3 h-3" />
                                            PDF
                                          </a>
                                        )}
                                      </div>
                                      {top.summary && (
                                        <p className="text-[11px] text-gray-500 mt-1 line-clamp-1">{top.summary}</p>
                                      )}
                                    </div>
                                  </div>

                                  {/* Topic Actions */}
                                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                                    <button
                                      onClick={() => {
                                        setEditingLessonTopic({
                                          topicId: top.id,
                                          topicName: top.name,
                                          courseTitle: currentCourse.title,
                                          courseId: currentCourse.id,
                                          moduleName: mod.name,
                                          moduleNumber: mod.sequence_number,
                                        });
                                      }}
                                      className="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                                      title="Manage interactive lesson content (W3Schools style blocks)"
                                    >
                                      <Sparkles className="w-3 h-3" />
                                      <span>Lesson Content</span>
                                    </button>

                                    <button
                                      onClick={() => handleOpenMaterialModal(top)}
                                      className="px-3 py-1.5 rounded-lg bg-gray-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                                      title="Upload Notes, Syntax, and attach PDF study material"
                                    >
                                      <Upload className="w-3 h-3" />
                                      <span>Upload Notes &amp; PDF</span>
                                    </button>

                                    <Link to={`/trainer/courses/${currentCourse.id}/studio`}>
                                      <button
                                        className="p-1.5 rounded-lg text-gray-500 hover:text-[#E52320] hover:bg-red-50 transition-colors cursor-pointer"
                                        title="Author in Content Studio (Coding exercises & quizzes)"
                                      >
                                        <Edit3 className="w-3.5 h-3.5" />
                                      </button>
                                    </Link>

                                    <button
                                      onClick={() => handleDeleteTopic(top.id, top.name)}
                                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                                      title="Delete Topic"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
      </Card>

      {/* Grid: Pending Doubts & Pending Project Submissions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pending Doubts (Col 7) */}
        <div className="lg:col-span-7">
          <Card className="p-6 space-y-4 bg-white border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-900">Recent Student Doubts</h3>
                <p className="text-xs text-gray-500">Student questions awaiting faculty clarification.</p>
              </div>
              <Link to="/trainer/doubts" className="text-xs font-bold text-[#E52320] hover:underline">
                View All &rarr;
              </Link>
            </div>

            <div className="space-y-3">
              {MOCK_DOUBTS.map((d) => (
                <div key={d.id} className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-900">{d.studentName}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        d.status === 'OPEN' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {d.status}
                    </span>
                  </div>
                  <p className="text-gray-600 line-clamp-2">{d.question}</p>
                  <div className="flex items-center justify-between text-[11px] pt-1 border-t border-gray-200">
                    <span className="text-gray-400">Topic: {d.topicTitle}</span>
                    <Link to="/trainer/doubts" className="text-[#E52320] font-bold hover:underline">
                      Reply &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Pending Project Reviews (Col 5) */}
        <div className="lg:col-span-5">
          <Card className="p-6 space-y-4 bg-white border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-900">Project Grading Queue</h3>
                <p className="text-xs text-gray-500">Review GitHub code &amp; pass scores.</p>
              </div>
              <Link to="/trainer/projects" className="text-xs font-bold text-[#E52320] hover:underline">
                Open Reviews &rarr;
              </Link>
            </div>

            <div className="p-4 bg-red-50/50 border border-red-100 rounded-xl text-xs space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-900">Arun Kumar</span>
                <span className="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded text-[10px]">
                  SUBMITTED
                </span>
              </div>
              <p className="font-semibold text-[#E52320]">{MOCK_PROJECT_DETAILS.title}</p>
              <p className="text-gray-500 text-[11px] line-clamp-2">
                GitHub: {MOCK_PROJECT_DETAILS.submission?.githubUrl}
              </p>
              <div className="pt-2">
                <Link to="/trainer/projects">
                  <Button size="sm" className="w-full">
                    Review Code &amp; Grade
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* MODAL 1: ADD NEW MODULE                                               */}
      {/* ===================================================================== */}
      {isAddModuleOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 w-full max-w-lg p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#E52320]" />
                <h3 className="text-base font-black text-gray-900">Add New Course Module</h3>
              </div>
              <button
                onClick={() => setIsAddModuleOpen(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModule} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Target Course
                </label>
                <input
                  type="text"
                  disabled
                  value={currentCourse?.title || 'Python Basics'}
                  className="w-full px-3 py-2 bg-gray-100 border border-gray-200 rounded-xl text-xs font-bold text-gray-600"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Sequence #
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newModuleSeq}
                    onChange={(e) => setNewModuleSeq(Number(e.target.value))}
                    required
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-[#E52320]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Module Title *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Control Flow & Data Structures"
                    value={newModuleName}
                    onChange={(e) => setNewModuleName(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-[#E52320]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Module Description &amp; Objectives
                </label>
                <textarea
                  rows={3}
                  placeholder="Summarize what skills and concepts students will master in this module..."
                  value={newModuleDesc}
                  onChange={(e) => setNewModuleDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-medium text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-[#E52320]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsAddModuleOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingModule}
                  className="px-5 py-2 rounded-xl bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingModule ? 'Saving...' : 'Create Module'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 2: ADD NEW TOPIC                                                */}
      {/* ===================================================================== */}
      {isAddTopicOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 w-full max-w-xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-[#E52320]" />
                <h3 className="text-base font-black text-gray-900">Add Topic to Module</h3>
              </div>
              <button
                onClick={() => setIsAddTopicOpen(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTopic} className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Order #
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newTopicOrder}
                    onChange={(e) => setNewTopicOrder(Number(e.target.value))}
                    required
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-[#E52320]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Topic Title *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Conditional If-Else & Match Statements"
                    value={newTopicName}
                    onChange={(e) => setNewTopicName(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-[#E52320]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Topic Summary
                </label>
                <input
                  type="text"
                  placeholder="One sentence summary of the lesson topic..."
                  value={newTopicSummary}
                  onChange={(e) => setNewTopicSummary(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-medium text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-[#E52320]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Lecture Notes &amp; Core Content (Optional)
                </label>
                <textarea
                  rows={4}
                  placeholder="Write initial lecture notes, definitions, or bullet points for students..."
                  value={newTopicNotes}
                  onChange={(e) => setNewTopicNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-medium text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-[#E52320]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  PDF Study Material URL (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. /media/materials/module2_notes.pdf or https://..."
                  value={newTopicPdfUrl}
                  onChange={(e) => setNewTopicPdfUrl(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-medium text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-[#E52320]"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="text-xs font-bold text-gray-700 flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newTopicStatus === 'published'}
                    onChange={(e) => setNewTopicStatus(e.target.checked ? 'published' : 'draft')}
                    className="accent-[#E52320] w-4 h-4 rounded"
                  />
                  <span>Publish to students immediately</span>
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddTopicOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingTopic}
                    className="px-5 py-2 rounded-xl bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {isSubmittingTopic ? 'Adding...' : 'Add Topic'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 3: UPLOAD NOTES & PDF MATERIAL (TOPIC MATERIAL EDITOR)          */}
      {/* ===================================================================== */}
      {isMaterialModalOpen && editingTopic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-2xl border border-gray-200 w-full max-w-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div className="flex items-center gap-3">
                <span className="p-2 rounded-xl bg-red-50 text-[#E52320]">
                  <Upload className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-base font-black text-gray-900">
                    Upload Notes &amp; PDF Material
                  </h3>
                  <p className="text-xs text-gray-500">
                    Topic: <strong className="text-gray-800">{editingTopic.name}</strong>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsMaterialModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMaterial} className="space-y-5">
              {/* PDF Study Material Upload Box */}
              <div className="p-5 rounded-2xl bg-purple-50/60 border border-purple-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-purple-900 flex items-center gap-1.5">
                    <Paperclip className="w-4 h-4 text-purple-700" />
                    <span>Attach PDF Study Material &amp; Cheat Sheet</span>
                  </span>
                  <span className="text-[10px] text-purple-600 font-semibold">PDF, DOC, DOCX up to 10MB</span>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setMaterialFile(file);
                        setMaterialPdfUrl(`/media/trainer_materials/${file.name}`);
                      }
                    }}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full sm:w-auto px-4 py-2 rounded-xl bg-white border border-purple-300 text-purple-800 hover:bg-purple-100/50 text-xs font-bold flex items-center justify-center gap-2 shadow-2xs transition-colors cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5 text-purple-700" />
                    <span>{materialFile ? 'Change PDF File' : 'Upload PDF File from Device'}</span>
                  </button>

                  <span className="text-xs text-gray-400">or link URL:</span>

                  <input
                    type="text"
                    placeholder="https://... or /media/notes.pdf"
                    value={materialPdfUrl}
                    onChange={(e) => setMaterialPdfUrl(e.target.value)}
                    className="flex-1 w-full px-3 py-2 bg-white border border-purple-200 rounded-xl text-xs font-mono font-medium text-gray-800 focus:outline-hidden focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                {materialFile && (
                  <div className="text-[11px] text-purple-800 font-bold bg-white px-3 py-1.5 rounded-lg border border-purple-200 flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5 text-purple-600" />
                    <span>Selected: {materialFile.name} ({(materialFile.size / 1024).toFixed(1)} KB)</span>
                  </div>
                )}
              </div>

              {/* Lecture Notes Content */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-gray-700">
                    Topic Lecture Notes &amp; Key Concepts *
                  </label>
                  <span className="text-[10px] text-gray-400">Students read this in topic reader</span>
                </div>
                <textarea
                  rows={9}
                  placeholder="Enter comprehensive lecture notes, definitions, industry best practices, and explanations..."
                  value={materialNotesText}
                  onChange={(e) => setMaterialNotesText(e.target.value)}
                  required
                  className="w-full min-h-[210px] resize-y px-4 py-3 bg-gray-50 border border-gray-300 rounded-2xl text-sm font-medium text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-[#E52320] focus:bg-white transition-all leading-relaxed"
                />
              </div>

              {/* Automatic Multilingual Notice */}
              <div className="p-3 bg-red-50/70 border border-red-200/80 rounded-xl flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-red-900 font-medium">
                  <Sparkles className="w-4 h-4 text-[#E52320] shrink-0" />
                  <span><strong>Automatic Multilingual Generation:</strong> Telugu (తెలుగు), Tamil (தமிழ்) &amp; Melayu explanations are automatically synthesized and published for students.</span>
                </div>
                <span className="text-[10px] uppercase font-bold text-[#E52320] bg-white px-2 py-0.5 rounded border border-red-200 shrink-0">AI Automated</span>
              </div>

              {/* Syntax & Code Snippet */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                    <Code2 className="w-3.5 h-3.5 text-[#E52320]" />
                    <span>Syntax &amp; Example Code Snippet</span>
                  </label>
                  <span className="text-[10px] text-gray-400">Loads into student code sandbox</span>
                </div>
                <textarea
                  rows={4}
                  placeholder="# Python code example..."
                  value={materialSyntax}
                  onChange={(e) => setMaterialSyntax(e.target.value)}
                  className="w-full px-3.5 py-2 bg-gray-900 text-gray-100 font-mono border border-gray-800 rounded-2xl text-xs focus:outline-hidden focus:ring-2 focus:ring-[#E52320] transition-all leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                <label className="text-xs font-bold text-gray-700 flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={materialStatus === 'published'}
                    onChange={(e) => setMaterialStatus(e.target.checked ? 'published' : 'draft')}
                    className="accent-[#E52320] w-4 h-4 rounded"
                  />
                  <span>Live on Student Portal (Published)</span>
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsMaterialModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingMaterial}
                    className="px-6 py-2.5 rounded-xl bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>{isSavingMaterial ? 'Saving...' : 'Save & Publish Notes'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 4: DUMP NOTES / INGEST DOCUMENT INTO MODULE                     */}
      {/* ===================================================================== */}
      {isIngestModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 w-full max-w-xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-black text-gray-900">Ingest Lecture Notes / Syllabus</h3>
              </div>
              <button
                onClick={() => setIsIngestModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleExecuteIngest} className="space-y-4">
              <p className="text-xs text-gray-500">
                Paste your module lecture notes, syllabus bullet points, or code outlines below. Our parser will match and update the topics in this module automatically.
              </p>

              <div>
                <textarea
                  rows={8}
                  placeholder={`Paste text notes here, e.g.:\n\n1.1 Variables and Types\nVariables store data in memory...\n\n1.2 Input and Output\ninput() reads data from user...\nprint() outputs formatted string...`}
                  value={ingestText}
                  onChange={(e) => setIngestText(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-2xl text-xs font-mono font-medium text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsIngestModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isIngesting}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isIngesting ? 'Parsing & Ingesting...' : 'Extract & Ingest Notes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Interactive Modular Lesson Content Builder Modal */}
      {editingLessonTopic && (
        <TopicLessonEditorModal
          isOpen={Boolean(editingLessonTopic)}
          topicId={editingLessonTopic.topicId}
          topicName={editingLessonTopic.topicName}
          courseTitle={editingLessonTopic.courseTitle}
          courseId={editingLessonTopic.courseId}
          moduleName={editingLessonTopic.moduleName}
          moduleNumber={editingLessonTopic.moduleNumber}
          onClose={() => setEditingLessonTopic(null)}
          onSaved={() => {
            // Re-fetch topics
            window.location.reload();
          }}
        />
      )}

      {/* MODAL 5: MODULE QUIZ UPLOAD MODAL */}
      {quizModalModule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-2xl border border-gray-200 w-full max-w-4xl p-6 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div className="flex items-center gap-3">
                <span className="p-2 rounded-xl bg-red-50 text-[#E52320]">
                  <HelpCircle className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-base font-black text-gray-900">
                    Upload Module Quiz &amp; Answers
                  </h3>
                  <p className="text-xs text-gray-500">
                    Module: <strong className="text-gray-800">{quizModalModule.name}</strong> &bull; Automatically enabled at the end of module for students
                  </p>
                </div>
              </div>
              <button
                onClick={() => setQuizModalModule(null)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {loadingModuleQuiz ? (
              <div className="py-12 text-center text-xs text-gray-500">Loading module quiz questions...</div>
            ) : (
              <ModuleQuizBuilder
                moduleName={quizModalModule.name}
                moduleId={quizModalModule.id}
                questions={moduleQuizQuestions}
                onChange={setModuleQuizQuestions}
                onSaveQuiz={handleSaveModuleQuiz}
                saving={savingModuleQuiz}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TrainerDashboard;
