import React, { useState } from 'react';
import {
  adminService,
  CourseManageItem,
  CourseSavePayload,
  TrainerItem,
  ParsedCurriculum,
  MatchTopicsContentResponse,
  MatchedTopicItem,
  MatchedTopicExtractedContent,
  MatchModuleContentResponse,
  ApplyModuleContentResponse,
} from '../../../services/adminService';
import {
  BookOpen,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  Search,
  Trash2,
  X,
  Sparkles,
  UploadCloud,
  Upload,
  ArrowRight,
  FileText,
  CheckCircle2,
  Code2,
  ChevronDown,
  ChevronUp,
  Loader2,
  ListOrdered,
  Layers,
  ExternalLink,
} from 'lucide-react';
import { TopicContentReaderModal } from '../../../components/common/TopicContentReaderModal';
import { TopicLessonEditorModal } from '../../../components/admin/TopicLessonEditorModal';

interface AdminCoursesTabProps {
  courses: CourseManageItem[];
  trainers: TrainerItem[];
  onRefresh: () => Promise<void>;
  onToast: (message: string, type?: 'success' | 'error') => void;
}

interface CourseFormState {
  id?: number;
  title: string;
  slug: string;
  description: string;
  category: string;
  duration_text: string;
  fee_amount: number;
  emi_available: boolean;
  is_popular: boolean;
  is_active: boolean;
  tools_text: string;
  assigned_instructor_id?: number | null;
  learning_path: { name: string; topics: string[] }[];
}

const DEFAULT_COURSE_FORM: CourseFormState = {
  title: '',
  slug: '',
  description: '',
  category: 'Full Stack Web Development',
  duration_text: '6 months',
  fee_amount: 35000,
  emi_available: true,
  is_popular: true,
  is_active: true,
  tools_text: 'Python, Django, React, PostgreSQL, Git',
  assigned_instructor_id: null,
  learning_path: [
    { name: 'Module 1 · Fundamentals', topics: ['Introduction & Setup', 'Core Concepts'] },
  ],
};

export const AdminCoursesTab: React.FC<AdminCoursesTabProps> = ({
  courses,
  trainers,
  onRefresh,
  onToast,
}) => {
  const [courseSearch, setCourseSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<CourseFormState>(DEFAULT_COURSE_FORM);

  // Document Import States
  const [showImportModal, setShowImportModal] = useState(false);
  const [importModeType, setImportModeType] = useState<'create_new' | 'enrich_topics'>('create_new');
  const [importFile, setImportFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState('');
  const [inputMode, setInputMode] = useState<'file' | 'text'>('file');
  const [isParsing, setIsParsing] = useState(false);
  const [isDumping, setIsDumping] = useState(false);
  const [parsedCurriculum, setParsedCurriculum] = useState<ParsedCurriculum | null>(null);
  const [matchedTopicsData, setMatchedTopicsData] = useState<MatchTopicsContentResponse | null>(null);
  const [selectedTopicIdsToApply, setSelectedTopicIdsToApply] = useState<Record<number, boolean>>({});
  const [targetCourseId, setTargetCourseId] = useState<number | null>(null);
  const [targetInstructorId, setTargetInstructorId] = useState<number | null>(null);
  const [expandedModules, setExpandedModules] = useState<Record<number, boolean>>({});

  // View Syllabus & Topics State
  const [syllabusModalCourse, setSyllabusModalCourse] = useState<CourseManageItem | null>(null);
  const [cardExpandedModules, setCardExpandedModules] = useState<Record<string, boolean>>({});
  const [modalExpandedModules, setModalExpandedModules] = useState<Record<number, boolean>>({});

  // Topic Content Reader State ("one by one like that")
  const [readingTopic, setReadingTopic] = useState<{
    topicId: number | string;
    courseTitle: string;
    courseId: number;
    moduleName: string;
    moduleNumber: number;
    moduleTopics: any[];
  } | null>(null);

  // Interactive Lesson Editor State (W3Schools & GeeksforGeeks Modular Content Blocks)
  const [editingLessonTopic, setEditingLessonTopic] = useState<{
    topicId: number | string;
    topicName?: string;
    courseTitle?: string;
    courseId?: number;
    moduleName?: string;
    moduleNumber?: number;
  } | null>(null);

  const toggleCardModule = (courseId: number, modKey: string | number) => {
    const key = `${courseId}-${modKey}`;
    setCardExpandedModules((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const openSyllabusModal = (c: CourseManageItem) => {
    setSyllabusModalCourse(c);
    // Expand all modules by default in the syllabus viewer
    const initialExpanded: Record<number, boolean> = {};
    (c.learning_path || []).forEach((_, idx) => {
      initialExpanded[idx] = true;
    });
    setModalExpandedModules(initialExpanded);
  };

  const toggleModalModule = (idx: number) => {
    setModalExpandedModules((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const toggleAllModalModules = () => {
    if (!syllabusModalCourse?.learning_path) return;
    const allExpanded = syllabusModalCourse.learning_path.every((_, idx) => modalExpandedModules[idx]);
    const newState: Record<number, boolean> = {};
    syllabusModalCourse.learning_path.forEach((_, idx) => {
      newState[idx] = !allExpanded;
    });
    setModalExpandedModules(newState);
  };

  // Module-Specific Content Upload & Dump State
  const [moduleUploadModal, setModuleUploadModal] = useState<{
    course: CourseManageItem;
    module: { id: number; sequence_number: number; name: string; topics?: any[] };
  } | null>(null);
  const [moduleInputMode, setModuleInputMode] = useState<'file' | 'text'>('file');
  const [moduleFile, setModuleFile] = useState<File | null>(null);
  const [moduleText, setModuleText] = useState('');
  const [isModuleMatching, setIsModuleMatching] = useState(false);
  const [isModuleDumping, setIsModuleDumping] = useState(false);
  const [moduleMatchResult, setModuleMatchResult] = useState<MatchModuleContentResponse | null>(null);
  const [moduleSelectedIndices, setModuleSelectedIndices] = useState<Record<number, boolean>>({});
  const [moduleSuccessData, setModuleSuccessData] = useState<ApplyModuleContentResponse | null>(null);

  const openModuleUploadModal = (course: CourseManageItem, mod: any) => {
    setModuleUploadModal({ course, module: mod });
    setModuleInputMode('file');
    setModuleFile(null);
    setModuleText('');
    setModuleMatchResult(null);
    setModuleSelectedIndices({});
    setModuleSuccessData(null);
  };

  const toggleAllCardModules = (course: CourseManageItem) => {
    const allExpanded = (course.learning_path || []).every(
      (mod, mIdx) => cardExpandedModules[`${course.id}-${mod.id || mIdx}`]
    );
    const nextState = { ...cardExpandedModules };
    (course.learning_path || []).forEach((mod, mIdx) => {
      nextState[`${course.id}-${mod.id || mIdx}`] = !allExpanded;
    });
    setCardExpandedModules(nextState);
  };

  const areAllCardModulesExpanded = (course: CourseManageItem) => {
    if (!course.learning_path || course.learning_path.length === 0) return false;
    return course.learning_path.every(
      (mod, mIdx) => cardExpandedModules[`${course.id}-${mod.id || mIdx}`]
    );
  };

  const handleModuleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setModuleFile(e.target.files[0]);
    }
  };

  const handleRunModuleMatch = async () => {
    if (!moduleUploadModal) return;
    const moduleId = moduleUploadModal.module.id;
    if (moduleInputMode === 'file' && !moduleFile) {
      alert('Please select a PDF, Word document, or text file for this module.');
      return;
    }
    if (moduleInputMode === 'text' && !moduleText.trim()) {
      alert('Please enter or paste training notes for this module.');
      return;
    }

    try {
      setIsModuleMatching(true);
      const res = await adminService.matchModuleContent(
        moduleId,
        moduleInputMode === 'file' ? moduleFile! : moduleText
      );
      setModuleMatchResult(res);
      const initialSelected: Record<number, boolean> = {};
      res.topics.forEach((_, idx) => {
        initialSelected[idx] = true;
      });
      setModuleSelectedIndices(initialSelected);
      setModuleSuccessData(null);
    } catch (err: any) {
      console.error('Failed to match module content:', err);
      alert(err.response?.data?.error || 'Failed to extract content for this module.');
    } finally {
      setIsModuleMatching(false);
    }
  };

  const handleApplyModuleDump = async () => {
    if (!moduleUploadModal || !moduleMatchResult) return;
    const moduleId = moduleUploadModal.module.id;

    const updates = moduleMatchResult.topics
      .filter((_, idx) => moduleSelectedIndices[idx] && moduleMatchResult.topics[idx].extracted_content)
      .map((t) => ({
        topic_id: t.topic_id,
        topic_name: t.topic_name,
        order_number: t.order_number,
        extracted_content: t.extracted_content!,
      }));

    if (updates.length === 0) {
      alert('Please select at least one topic with extracted content to dump.');
      return;
    }

    try {
      setIsModuleDumping(true);
      const res = await adminService.applyModuleContent(moduleId, updates);
      setModuleSuccessData(res);
      await onRefresh();
      // If syllabusModalCourse is open, refresh it too
      if (syllabusModalCourse && syllabusModalCourse.id === moduleUploadModal.course.id) {
        const found = courses.find((c) => c.id === moduleUploadModal.course.id);
        if (found) setSyllabusModalCourse(found);
      }
    } catch (err: any) {
      console.error('Failed to dump module content:', err);
      alert(err.response?.data?.error || 'Failed to dump content into module.');
    } finally {
      setIsModuleDumping(false);
    }
  };

  const handleProceedToNextModule = (nextMod: { id: number; sequence_number: number; name: string }) => {
    if (!moduleUploadModal) return;
    setModuleUploadModal({
      course: moduleUploadModal.course,
      module: nextMod,
    });
    setModuleInputMode('file');
    setModuleFile(null);
    setModuleText('');
    setModuleMatchResult(null);
    setModuleSelectedIndices({});
    setModuleSuccessData(null);
  };

  const getTopicDisplayName = (top: any, index: number): string => {
    if (!top) return `Topic ${index + 1}`;
    if (typeof top === 'string') return top;
    return top.name || `Topic ${index + 1}`;
  };

  const getTopicDisplayOrder = (top: any, index: number): number => {
    if (typeof top === 'object' && top?.order_number) return top.order_number;
    return index + 1;
  };

  const getTopicStatusDisplay = (top: any): string => {
    if (typeof top === 'object' && top?.content_status) {
      if (top.content_status === 'published') return 'Published';
      if (top.content_status === 'draft') return 'Draft';
      return 'Skeleton Outline';
    }
    return 'Published';
  };

  const getTopicSummaryDisplay = (top: any): string => {
    if (typeof top === 'object' && top?.summary) return top.summary;
    return '';
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImportFile(e.target.files[0]);
    }
  };

  const handleParseDocument = async () => {
    if (inputMode === 'file' && !importFile) {
      onToast('Please select a PDF or Word document (.pdf, .docx, .doc).', 'error');
      return;
    }
    if (inputMode === 'text' && !pastedText.trim()) {
      onToast('Please paste course notes or syllabus text.', 'error');
      return;
    }

    setIsParsing(true);
    try {
      if (importModeType === 'enrich_topics' && targetCourseId) {
        const res = await adminService.matchTopicsContent(
          targetCourseId,
          inputMode === 'file' ? importFile! : pastedText
        );
        setMatchedTopicsData(res);
        const initSelected: Record<number, boolean> = {};
        res.matched_topics.forEach((m) => {
          if (m.matched) initSelected[m.topic_id] = true;
        });
        setSelectedTopicIdsToApply(initSelected);
        onToast(`Matched content for ${res.matched_topics_count} of ${res.total_course_topics} topics in "${res.course_title}"!`);
        return;
      }

      const res = await adminService.parseCurriculumDocument(
        inputMode === 'file' ? importFile! : pastedText
      );
      setParsedCurriculum(res.curriculum);
      // Auto expand first 2 modules
      const initExpanded: Record<number, boolean> = {};
      res.curriculum.modules.forEach((_, idx) => {
        initExpanded[idx] = idx < 2;
      });
      setExpandedModules(initExpanded);
      onToast(res.message || 'Curriculum extracted successfully!');
    } catch (err: any) {
      onToast(err?.response?.data?.error || 'Failed to extract curriculum from document.', 'error');
    } finally {
      setIsParsing(false);
    }
  };

  const handleApplyTopicsContent = async () => {
    if (!matchedTopicsData || !targetCourseId) return;

    const updatesToApply = matchedTopicsData.matched_topics
      .filter((m) => selectedTopicIdsToApply[m.topic_id] && m.extracted_content)
      .map((m) => ({
        topic_id: m.topic_id,
        extracted_content: m.extracted_content!,
      }));

    if (updatesToApply.length === 0) {
      onToast('Please select at least one topic with extracted content to update.', 'error');
      return;
    }

    setIsDumping(true);
    try {
      const res = await adminService.applyTopicsContent(targetCourseId, updatesToApply);
      onToast(res.message || `Successfully updated ${res.updated_topics_count} topics with notes and code examples!`);
      setShowImportModal(false);
      setMatchedTopicsData(null);
      setImportFile(null);
      setPastedText('');
      await onRefresh();
    } catch (err: any) {
      onToast(err?.response?.data?.error || 'Failed to update topic content.', 'error');
    } finally {
      setIsDumping(false);
    }
  };

  const handleConfirmDump = async () => {
    if (!parsedCurriculum) return;

    setIsDumping(true);
    try {
      const res = await adminService.importCurriculum({
        curriculum: parsedCurriculum,
        course_id: targetCourseId,
        assigned_instructor_id: targetInstructorId,
        publish_immediately: true,
      });

      onToast(
        `Curriculum dumped! Created ${res.modules_count} modules, ${res.topics_count} topics, ${res.exercises_count} exercises for "${res.title}".`
      );
      setShowImportModal(false);
      setParsedCurriculum(null);
      setImportFile(null);
      setPastedText('');
      await onRefresh();
    } catch (err: any) {
      onToast(err?.response?.data?.error || 'Failed to dump curriculum into database.', 'error');
    } finally {
      setIsDumping(false);
    }
  };

  const filteredCourses = courses.filter(
    (c) =>
      c.title.toLowerCase().includes(courseSearch.toLowerCase()) ||
      c.category.toLowerCase().includes(courseSearch.toLowerCase()) ||
      (c.assigned_instructor?.name || '').toLowerCase().includes(courseSearch.toLowerCase())
  );

  const openCreateModal = () => {
    setForm({
      ...DEFAULT_COURSE_FORM,
      learning_path: [
        { name: 'Module 1 · Fundamentals', topics: ['Introduction & Setup', 'Core Concepts'] },
      ],
    });
    setShowModal(true);
  };

  const openEditModal = (c: CourseManageItem) => {
    setForm({
      id: c.id,
      title: c.title,
      slug: c.slug,
      description: c.description || '',
      category: c.category || 'Software Development',
      duration_text: c.duration_text || '4 months',
      fee_amount: Number(c.fee_amount) || 0,
      emi_available: c.emi_available,
      is_popular: c.is_popular ?? true,
      is_active: c.is_active ?? true,
      tools_text: (c.tools_learned || []).join(', '),
      assigned_instructor_id: c.assigned_instructor?.id ?? null,
      learning_path:
        c.learning_path && c.learning_path.length > 0
          ? c.learning_path.map((m) => ({
              name: m.name,
              topics: (m.topics || []).map((t) => (typeof t === 'string' ? t : t.name)),
            }))
          : [{ name: 'Module 1 · Fundamentals', topics: ['Topic 1'] }],
    });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      onToast('Course title is required.', 'error');
      return;
    }

    setSaving(true);
    const payload: CourseSavePayload = {
      title: form.title.trim(),
      slug: form.slug.trim() || undefined,
      description: form.description.trim(),
      category: form.category.trim(),
      duration_text: form.duration_text.trim(),
      fee_amount: Number(form.fee_amount) || 0,
      emi_available: form.emi_available,
      is_popular: form.is_popular,
      is_active: form.is_active,
      tools_learned: form.tools_text
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      assigned_instructor_id: form.assigned_instructor_id || null,
      learning_path: form.learning_path,
    };

    try {
      if (form.id) {
        await adminService.updateCourse(form.id, payload);
        onToast('Course updated! Changes are now live on the main website and LMS.');
      } else {
        await adminService.createCourseWithLearningPath(payload);
        onToast('Course created! It is now live on the main dashboard and syllabus.');
      }
      setShowModal(false);
      await onRefresh();
    } catch (err: any) {
      onToast(err?.response?.data?.error || 'Failed to save course.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleMainSite = async (c: CourseManageItem) => {
    try {
      await adminService.updateCourse(c.id, { is_popular: !c.is_popular });
      onToast(
        !c.is_popular
          ? `"${c.title}" is now featured on the Main Dashboard.`
          : `"${c.title}" hidden from Main Dashboard featured section.`
      );
      await onRefresh();
    } catch {
      onToast('Failed to update course visibility.', 'error');
    }
  };

  const handleDelete = async (c: CourseManageItem) => {
    if (!window.confirm(`Delete course "${c.title}"? This will also remove its modules and enrollments.`)) {
      return;
    }
    try {
      await adminService.deleteCourse(c.id);
      onToast(`Course "${c.title}" deleted.`);
      await onRefresh();
    } catch {
      onToast('Failed to delete course.', 'error');
    }
  };

  const addModule = () => {
    const nextNum = form.learning_path.length + 1;
    setForm({
      ...form,
      learning_path: [
        ...form.learning_path,
        { name: `Module ${nextNum} · New Module`, topics: ['Topic 1'] },
      ],
    });
  };

  const removeModule = (mIdx: number) => {
    const updated = [...form.learning_path];
    updated.splice(mIdx, 1);
    setForm({ ...form, learning_path: updated });
  };

  const addTopic = (mIdx: number) => {
    const updated = [...form.learning_path];
    updated[mIdx].topics.push(`Topic ${updated[mIdx].topics.length + 1}`);
    setForm({ ...form, learning_path: updated });
  };

  const removeTopic = (mIdx: number, tIdx: number) => {
    const updated = [...form.learning_path];
    updated[mIdx].topics.splice(tIdx, 1);
    setForm({ ...form, learning_path: updated });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#111827]">
            Courses, Syllabus &amp; Main Website Sync
          </h2>
          <p className="text-xs text-[#6B7280]">
            Add or edit courses, fees, descriptions, tools, syllabus modules, and assign trainers (reflects immediately on the Main Dashboard).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-64">
            <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-2.5" />
            <input
              type="text"
              placeholder="Search courses..."
              value={courseSearch}
              onChange={(e) => setCourseSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-[#E5E7EB] rounded-xl text-xs focus:outline-none focus:border-[#E52320]"
            />
          </div>

          <button
            onClick={() => {
              setTargetCourseId(null);
              setParsedCurriculum(null);
              setImportFile(null);
              setPastedText('');
              setShowImportModal(true);
            }}
            className="px-3.5 py-2 bg-[#FFF1F1] border border-[#FEE2E2] hover:bg-[#FFE4E4] text-[#E52320] text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5 shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Import from PDF / Word
          </button>

          <button
            onClick={openCreateModal}
            className="px-4 py-2 bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5 shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Course
          </button>
        </div>
      </div>

      {filteredCourses.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 border border-[#E5E7EB] text-center space-y-3">
          <BookOpen className="w-8 h-8 text-[#E52320] mx-auto" />
          <p className="text-sm font-bold text-[#111827]">No courses found</p>
          <p className="text-xs text-[#6B7280]">Click &ldquo;Add Course&rdquo; to publish your first course to the LMS &amp; main website.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredCourses.map((c) => (
            <div key={c.id} className="bg-white rounded-3xl p-6 border border-[#E5E7EB] shadow-sm space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2.5 py-0.5 bg-[#FFF1F1] text-[#E52320] font-bold text-[10px] rounded-md border border-[#FEE2E2]">
                      {c.category} &bull; {c.duration_text}
                    </span>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold rounded-md border ${
                        c.is_popular
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-gray-100 text-gray-600 border-gray-200'
                      }`}
                    >
                      {c.is_popular ? 'On Main Site' : 'Hidden from Home'}
                    </span>
                  </div>
                  <h3 className="font-extrabold text-lg text-[#111827]">{c.title}</h3>
                  <p className="text-xs text-[#6B7280] line-clamp-2">{c.description || 'No description added yet.'}</p>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-lg font-black text-[#111827]">
                    Rs. {Number(c.fee_amount).toLocaleString('en-IN')}
                  </span>
                  {c.emi_available && (
                    <span className="block text-[10px] font-bold text-emerald-600">EMI Available</span>
                  )}
                </div>
              </div>

              {c.tools_learned && c.tools_learned.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {c.tools_learned.map((tool) => (
                    <span
                      key={tool}
                      className="px-2 py-0.5 bg-gray-50 border border-gray-200 text-[10px] font-semibold text-[#374151] rounded-md"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              )}

              <div className="p-3 bg-[#F9FAFB] rounded-xl border border-[#E5E7EB] flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] text-[#6B7280] uppercase tracking-wider block font-bold">
                    Assigned Trainer
                  </span>
                  <span className="font-bold text-[#111827]">
                    {c.assigned_instructor ? c.assigned_instructor.name : 'Unassigned (Add Trainer anytime)'}
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-[#6B7280]">
                  {c.enrollments_count ?? 0} enrolled
                </span>
              </div>

              {/* Syllabus Summary */}
              <div className="pt-2 border-t border-[#F3F4F6] space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-[#374151] uppercase tracking-wider">
                    Syllabus Outline ({c.modules_count} Modules &bull; {c.topics_count} Topics)
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleAllCardModules(c)}
                      className="px-2 py-0.5 bg-gray-100 hover:bg-gray-200 text-[#374151] rounded-md font-semibold text-[10px] transition"
                      title="Expand or collapse all modules on this card"
                    >
                      {areAllCardModulesExpanded(c) ? 'Collapse' : 'Expand All'}
                    </button>
                    <span className="font-semibold text-[#E52320] text-[11px]">{c.readiness_percentage}% Ready</span>
                    <button
                      type="button"
                      onClick={() => openSyllabusModal(c)}
                      className="px-2 py-0.5 bg-[#FFF1F1] hover:bg-[#FFE4E4] text-[#E52320] border border-[#FEE2E2] rounded-md font-bold text-[10px] flex items-center gap-1 transition shadow-xs"
                      title="View all topics across every module in this course"
                    >
                      <Eye className="w-3 h-3" />
                      <span>View Topics</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {(c.learning_path || []).map((mod, mIdx) => {
                    const isExpanded = cardExpandedModules[`${c.id}-${mod.id || mIdx}`];
                    const topicList = mod.topics || [];
                    return (
                      <div
                        key={mod.id || mIdx}
                        className="text-xs bg-[#F9FAFB] rounded-xl border border-gray-100 overflow-hidden transition"
                      >
                        <div
                          onClick={() => toggleCardModule(c.id, mod.id || mIdx)}
                          className="p-2.5 flex items-center justify-between cursor-pointer hover:bg-gray-100/70 select-none"
                          title="Click to view/hide topics inside this module"
                        >
                          <span className="font-semibold text-[#1F2937] truncate">{mod.name}</span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openModuleUploadModal(c, mod);
                              }}
                              className="px-2 py-0.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-md text-[10px] font-bold flex items-center gap-1 transition shadow-xs"
                              title={`Upload and dump notes specifically for Module ${mod.sequence_number || mIdx + 1}: ${mod.name}`}
                            >
                              <Upload className="w-3 h-3 text-emerald-600" />
                              <span>Dump PDF</span>
                            </button>
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                                topicList.length > 0
                                  ? 'bg-[#FFF1F1] text-[#E52320] border border-[#FEE2E2]'
                                  : 'bg-gray-100 text-gray-500'
                              }`}
                            >
                              {topicList.length} topics
                            </span>
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5 text-gray-400" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                            )}
                          </div>
                        </div>

                        {/* Inline Expand Topics List */}
                        {isExpanded && (
                          <div className="px-3 pb-2.5 pt-1 border-t border-gray-100 space-y-1 bg-white">
                            {topicList.length === 0 ? (
                              <p className="text-[11px] text-[#9CA3AF] italic py-1">
                                No topics in this module yet.
                              </p>
                            ) : (
                              topicList.map((top, tIdx) => (
                                <div
                                  key={tIdx}
                                  onClick={() =>
                                    setReadingTopic({
                                      topicId: top.id || `${mod.sequence_number || mIdx + 1}.${getTopicDisplayOrder(top, tIdx)}`,
                                      courseTitle: c.title,
                                      courseId: c.id,
                                      moduleName: mod.name,
                                      moduleNumber: mod.sequence_number || mIdx + 1,
                                      moduleTopics: topicList,
                                    })
                                  }
                                  className="text-[11px] flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-red-50/50 cursor-pointer border-b border-gray-50 last:border-0 group transition"
                                  title="Click to read lesson content and code examples"
                                >
                                  <span className="text-[#374151] group-hover:text-[#E52320] font-medium truncate pr-2 flex items-center gap-1.5">
                                    <strong className="text-[#E52320]">
                                      {mod.sequence_number || mIdx + 1}.{getTopicDisplayOrder(top, tIdx)}
                                    </strong>
                                    <span>{getTopicDisplayName(top, tIdx)}</span>
                                  </span>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-gray-50 text-gray-500 font-semibold">
                                      {getTopicStatusDisplay(top)}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setEditingLessonTopic({
                                          topicId: top.id || `${mod.sequence_number || mIdx + 1}.${getTopicDisplayOrder(top, tIdx)}`,
                                          topicName: getTopicDisplayName(top, tIdx),
                                          courseTitle: c.title,
                                          courseId: c.id,
                                          moduleName: mod.name,
                                          moduleNumber: mod.sequence_number || mIdx + 1,
                                        });
                                      }}
                                      className="text-[10px] px-1.5 py-0.5 rounded bg-red-50 text-[#E52320] hover:bg-red-100 font-bold transition flex items-center gap-0.5"
                                      title="Manage interactive lesson content"
                                    >
                                      <Edit3 className="w-3 h-3" />
                                      <span>Lesson</span>
                                    </button>
                                    <span className="text-[10px] text-[#E52320] font-bold opacity-0 group-hover:opacity-100 transition flex items-center gap-0.5">
                                      <BookOpen className="w-3 h-3" />
                                      <span>Read</span>
                                    </span>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Action Row */}
              <div className="pt-3 border-t border-[#F3F4F6] flex flex-wrap items-center justify-between gap-2">
                <button
                  onClick={() => openEditModal(c)}
                  className="px-3.5 py-2 bg-[#111827] hover:bg-black text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit Course &amp; Syllabus
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => openSyllabusModal(c)}
                    className="px-3 py-2 bg-white hover:bg-gray-50 border border-[#D1D5DB] text-xs font-bold text-[#111827] rounded-xl transition flex items-center gap-1.5"
                    title="View full syllabus and topics list"
                  >
                    <ListOrdered className="w-3.5 h-3.5 text-[#E52320]" />
                    <span>View All Topics</span>
                  </button>

                  <button
                    onClick={() => {
                      setTargetCourseId(c.id);
                      setImportModeType('enrich_topics');
                      setParsedCurriculum(null);
                      setMatchedTopicsData(null);
                      setImportFile(null);
                      setPastedText('');
                      setShowImportModal(true);
                    }}
                    className="px-2.5 py-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-bold rounded-xl transition flex items-center gap-1"
                    title="Upload notes/PDF to match and update content for existing topics"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Upload Notes for Topics</span>
                  </button>

                  <button
                    onClick={() => {
                      setTargetCourseId(c.id);
                      setImportModeType('create_new');
                      setParsedCurriculum(null);
                      setMatchedTopicsData(null);
                      setImportFile(null);
                      setPastedText('');
                      setShowImportModal(true);
                    }}
                    className="px-2.5 py-2 bg-[#FFF1F1] hover:bg-[#FFE4E4] border border-[#FEE2E2] text-[#E52320] text-xs font-bold rounded-xl transition flex items-center gap-1"
                    title="Upload PDF or Word document to populate or update this course syllabus"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Import PDF</span>
                  </button>

                  <button
                    onClick={() => handleToggleMainSite(c)}
                    className="px-3 py-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-xs font-semibold text-[#374151] rounded-xl flex items-center gap-1"
                    title="Toggle visibility on main homepage"
                  >
                    {c.is_popular ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{c.is_popular ? 'Hide from Home' : 'Show on Home'}</span>
                  </button>
                  <button
                    onClick={() => handleDelete(c)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-xl border border-transparent hover:border-red-200 transition"
                    title="Delete Course"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Course Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-xl space-y-6 relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-4">
              <div>
                <h2 className="text-xl font-bold text-[#111827]">
                  {form.id ? 'Edit Course & Syllabus' : 'Add New Course & Syllabus'}
                </h2>
                <p className="text-xs text-[#6B7280]">
                  Updates sync immediately with the Main Website homepage &amp; Course Detail page.
                </p>
              </div>
              <button onClick={() => setShowModal(false)} className="text-[#9CA3AF] hover:text-[#111827]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5 text-xs">
              <div className="space-y-4 p-4 bg-[#F9FAFB] rounded-2xl border border-[#E5E7EB]">
                <span className="font-bold text-[#111827] block">1. Course Details &amp; Pricing</span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-[#374151] mb-1">Course Title *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Cloud & DevOps Engineering"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      className="w-full px-3.5 py-2 bg-white border border-[#E5E7EB] rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#374151] mb-1">URL Slug</label>
                    <input
                      type="text"
                      placeholder="auto-generated-from-title"
                      value={form.slug}
                      onChange={(e) => setForm({ ...form, slug: e.target.value })}
                      className="w-full px-3.5 py-2 bg-white border border-[#E5E7EB] rounded-xl text-xs font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-[#374151] mb-1">Course Description *</label>
                  <textarea
                    rows={2}
                    placeholder="Shown on the Main Website card and Course Detail page..."
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full px-3.5 py-2 bg-white border border-[#E5E7EB] rounded-xl text-xs"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-[#374151] mb-1">Category</label>
                    <input
                      type="text"
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#374151] mb-1">Duration</label>
                    <input
                      type="text"
                      value={form.duration_text}
                      onChange={(e) => setForm({ ...form, duration_text: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#374151] mb-1">Course Fee (Rs.) *</label>
                    <input
                      type="number"
                      required
                      value={form.fee_amount}
                      onChange={(e) => setForm({ ...form, fee_amount: Number(e.target.value) })}
                      className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-xl text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-[#374151] mb-1">Tools Covered (comma-separated)</label>
                    <input
                      type="text"
                      placeholder="Python, Django, React, Docker"
                      value={form.tools_text}
                      onChange={(e) => setForm({ ...form, tools_text: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#374151] mb-1">
                      Assign Trainer (Optional)
                    </label>
                    <select
                      value={form.assigned_instructor_id ?? ''}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          assigned_instructor_id: e.target.value ? Number(e.target.value) : null,
                        })
                      }
                      className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-xl text-xs"
                    >
                      <option value="">Unassigned (No trainer selected)</option>
                      {trainers.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name} ({t.specialization})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-6 pt-1">
                  <label className="flex items-center gap-2 font-semibold text-[#374151] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.is_popular}
                      onChange={(e) => setForm({ ...form, is_popular: e.target.checked })}
                      className="accent-[#E52320]"
                    />
                    <span>Show on Main Website Homepage</span>
                  </label>
                  <label className="flex items-center gap-2 font-semibold text-[#374151] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.emi_available}
                      onChange={(e) => setForm({ ...form, emi_available: e.target.checked })}
                      className="accent-[#E52320]"
                    />
                    <span>EMI Available</span>
                  </label>
                  <label className="flex items-center gap-2 font-semibold text-[#374151] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.is_active}
                      onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                      className="accent-[#E52320]"
                    />
                    <span>Active</span>
                  </label>
                </div>
              </div>

              {/* Dynamic Syllabus Builder */}
              <div className="space-y-4 p-4 bg-[#FFF5F5] rounded-2xl border border-[#FEE2E2]">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-[#E52320] block">2. Course Syllabus (Modules &amp; Topics)</span>
                    <p className="text-[11px] text-[#6B7280]">
                      Displayed on the Course Detail page and Student Syllabus.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addModule}
                    className="px-3 py-1.5 bg-white border border-[#E52320] text-[#E52320] font-bold rounded-lg hover:bg-red-50 flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Module
                  </button>
                </div>

                <div className="space-y-3">
                  {form.learning_path.map((mod, mIdx) => (
                    <div key={mIdx} className="bg-white p-3.5 rounded-xl border border-red-100 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={mod.name}
                          onChange={(e) => {
                            const updated = [...form.learning_path];
                            updated[mIdx].name = e.target.value;
                            setForm({ ...form, learning_path: updated });
                          }}
                          className="font-bold text-xs text-[#111827] flex-1 px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => removeModule(mIdx)}
                          className="text-red-500 hover:text-red-700 p-1"
                          title="Remove Module"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="space-y-1.5 pl-2">
                        {mod.topics.map((tName, tIdx) => (
                          <div key={tIdx} className="flex items-center gap-2">
                            <span className="text-[10px] text-gray-400">
                              {mIdx + 1}.{tIdx + 1}
                            </span>
                            <input
                              type="text"
                              value={tName}
                              onChange={(e) => {
                                const updated = [...form.learning_path];
                                updated[mIdx].topics[tIdx] = e.target.value;
                                setForm({ ...form, learning_path: updated });
                              }}
                              className="text-xs px-2 py-1 bg-white border border-gray-200 rounded-lg flex-1"
                            />
                            <button
                              type="button"
                              onClick={() => removeTopic(mIdx, tIdx)}
                              className="text-gray-400 hover:text-red-500 text-[10px]"
                            >
                              ✕
                            </button>
                          </div>
                        ))}

                        <button
                          type="button"
                          onClick={() => addTopic(mIdx)}
                          className="text-[11px] font-semibold text-[#E52320] hover:underline pt-1"
                        >
                          + Add Topic
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#F3F4F6]">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-[#D1D5DB] text-[#374151] font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 bg-[#E52320] hover:bg-[#C51D1A] text-white font-bold rounded-xl shadow-sm"
                >
                  {saving ? 'Saving...' : form.id ? 'Save Course Changes' : 'Publish Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Import Course / Syllabus from PDF or Word */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-4xl w-full p-6 sm:p-8 space-y-6 max-h-[92vh] overflow-y-auto border border-[#E5E7EB] shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#F3F4F6] pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#FFF1F1] text-[#E52320] flex items-center justify-center border border-[#FEE2E2]">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-[#111827]">
                    Curriculum Document &amp; Topic Notes Ingestion
                  </h2>
                  <p className="text-xs text-[#6B7280]">
                    Upload a syllabus PDF or Word document (.docx/.doc) to extract full courses or enrich existing topics with lesson notes, code examples, and practice problems.
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowImportModal(false);
                  setParsedCurriculum(null);
                  setMatchedTopicsData(null);
                }}
                className="p-2 text-[#9CA3AF] hover:text-[#111827] rounded-xl hover:bg-gray-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* STEP 1: Upload / Input (when both parsedCurriculum and matchedTopicsData are null) */}
            {!parsedCurriculum && !matchedTopicsData && (
              <div className="space-y-6">
                {/* Target Course & Mode Selection */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F9FAFB] p-4 rounded-2xl border border-[#E5E7EB]">
                  <div>
                    <label className="block text-xs font-bold text-[#374151] mb-1">
                      Destination Course
                    </label>
                    <select
                      value={targetCourseId || ''}
                      onChange={(e) => {
                        const val = e.target.value ? Number(e.target.value) : null;
                        setTargetCourseId(val);
                        if (val) setImportModeType('enrich_topics');
                        else setImportModeType('create_new');
                      }}
                      className="w-full px-3 py-2 bg-white border border-[#D1D5DB] rounded-xl text-xs font-medium focus:border-[#E52320] focus:outline-none"
                    >
                      <option value="">✨ Create as a Brand New Course</option>
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          Existing Course: {c.title} ({c.topics_count} topics)
                        </option>
                      ))}
                    </select>
                    <p className="text-[10px] text-[#6B7280] mt-1">
                      Choose an existing course to enrich its topics, or create a new course.
                    </p>
                  </div>

                  {targetCourseId ? (
                    <div>
                      <label className="block text-xs font-bold text-[#374151] mb-1">
                        Ingestion Mode
                      </label>
                      <div className="space-y-1.5 pt-0.5">
                        <label className="flex items-center gap-2 text-xs font-semibold text-[#111827] cursor-pointer">
                          <input
                            type="radio"
                            name="import_mode"
                            checked={importModeType === 'enrich_topics'}
                            onChange={() => setImportModeType('enrich_topics')}
                            className="accent-[#E52320]"
                          />
                          <span>Match Notes &amp; Enrich Existing Topics (Recommended)</span>
                        </label>
                        <label className="flex items-center gap-2 text-xs text-[#6B7280] cursor-pointer">
                          <input
                            type="radio"
                            name="import_mode"
                            checked={importModeType === 'create_new'}
                            onChange={() => setImportModeType('create_new')}
                            className="accent-[#E52320]"
                          />
                          <span>Overwrite / Replace Full Syllabus Tree</span>
                        </label>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-bold text-[#374151] mb-1">
                        Assign Instructor (Optional)
                      </label>
                      <select
                        value={targetInstructorId || ''}
                        onChange={(e) => setTargetInstructorId(e.target.value ? Number(e.target.value) : null)}
                        className="w-full px-3 py-2 bg-white border border-[#D1D5DB] rounded-xl text-xs font-medium focus:border-[#E52320] focus:outline-none"
                      >
                        <option value="">Unassigned (Can assign later)</option>
                        {trainers.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name} ({t.specialization})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* Input Mode Selector */}
                <div className="flex items-center gap-2 border-b border-[#E5E7EB] pb-2 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setInputMode('file')}
                    className={`px-3.5 py-1.5 rounded-xl transition flex items-center gap-1.5 ${
                      inputMode === 'file'
                        ? 'bg-[#FFF1F1] text-[#E52320] border border-[#FEE2E2]'
                        : 'text-[#6B7280] hover:text-[#111827]'
                    }`}
                  >
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>Upload PDF / Word File</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputMode('text')}
                    className={`px-3.5 py-1.5 rounded-xl transition flex items-center gap-1.5 ${
                      inputMode === 'text'
                        ? 'bg-[#FFF1F1] text-[#E52320] border border-[#FEE2E2]'
                        : 'text-[#6B7280] hover:text-[#111827]'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Paste Syllabus / Course Notes</span>
                  </button>
                </div>

                {inputMode === 'file' ? (
                  <div className="border-2 border-dashed border-[#D1D5DB] hover:border-[#E52320] rounded-3xl p-8 text-center transition bg-[#F9FAFB]/50">
                    <input
                      type="file"
                      id="curriculum-file-upload"
                      accept=".pdf,.docx,.doc,.txt"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <label
                      htmlFor="curriculum-file-upload"
                      className="cursor-pointer flex flex-col items-center space-y-3"
                    >
                      <div className="w-14 h-14 rounded-2xl bg-[#FFF1F1] text-[#E52320] flex items-center justify-center border border-[#FEE2E2]">
                        <UploadCloud className="w-7 h-7" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#111827]">
                          Click to select a document, or drag and drop
                        </p>
                        <p className="text-xs text-[#6B7280] mt-0.5">
                          Supports Adobe PDF (.pdf), Microsoft Word (.docx, .doc), and Text (.txt)
                        </p>
                      </div>

                      {importFile && (
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold rounded-xl mt-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>{importFile.name} ({(importFile.size / 1024).toFixed(1)} KB)</span>
                        </div>
                      )}
                    </label>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-bold text-[#374151] mb-1.5">
                      Paste Course Notes / Syllabus Content
                    </label>
                    <textarea
                      rows={10}
                      value={pastedText}
                      onChange={(e) => setPastedText(e.target.value)}
                      placeholder={`Example:\n1.1 Variables and data types\nVariables in Python are dynamically typed. You do not need to declare types.\nx = 10\nprint(x)\n\n1.2 Input and output\nUse input() function to read strings from console...`}
                      className="w-full p-4 bg-white border border-[#D1D5DB] rounded-2xl text-xs font-mono focus:border-[#E52320] focus:outline-none"
                    />
                  </div>
                )}

                {/* Submit Extraction Button */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#F3F4F6]">
                  <button
                    type="button"
                    onClick={() => setShowImportModal(false)}
                    className="px-4 py-2 border border-[#D1D5DB] text-[#374151] font-semibold rounded-xl text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={isParsing || (inputMode === 'file' && !importFile) || (inputMode === 'text' && !pastedText.trim())}
                    onClick={handleParseDocument}
                    className="px-6 py-2.5 bg-[#E52320] hover:bg-[#C51D1A] disabled:opacity-50 text-white font-bold rounded-xl shadow-sm text-xs flex items-center gap-2 transition"
                  >
                    {isParsing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>
                          {importModeType === 'enrich_topics' && targetCourseId
                            ? 'Scanning Document & Matching Course Topics...'
                            : 'Parsing Document & Extracting Curriculum...'}
                        </span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>
                          {importModeType === 'enrich_topics' && targetCourseId
                            ? 'Match & Extract Topics Content'
                            : 'Analyze & Extract Curriculum'}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2A: Topic Enrichment & Matching Review (when matchedTopicsData is set) */}
            {matchedTopicsData && (
              <div className="space-y-6">
                {/* Summary bar */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#FFF1F1]/50 p-4 rounded-2xl border border-[#FEE2E2]">
                  <div>
                    <span className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider block">
                      Target Course
                    </span>
                    <span className="text-sm font-extrabold text-[#111827] truncate block">
                      {matchedTopicsData.course_title}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider block">
                      Matched in Document
                    </span>
                    <span className="text-xl font-extrabold text-[#E52320]">
                      {matchedTopicsData.matched_topics_count} of {matchedTopicsData.total_course_topics} Topics
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider block">
                      Selected to Update
                    </span>
                    <span className="text-xl font-extrabold text-emerald-600">
                      {Object.values(selectedTopicIdsToApply).filter(Boolean).length} Topics
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider block">
                      Document Source
                    </span>
                    <span className="text-xs font-bold text-[#374151] mt-1 block truncate">
                      {matchedTopicsData.filename || 'Uploaded Notes'}
                    </span>
                  </div>
                </div>

                {/* Topics List with Match Previews */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xs font-extrabold text-[#111827] uppercase tracking-wider">
                        Matched Topics &amp; Extracted Notes
                      </h3>
                      <p className="text-[11px] text-[#6B7280]">
                        Review the content found in the document for each course topic before applying.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const allSelected = matchedTopicsData.matched_topics
                          .filter((m) => m.matched)
                          .every((m) => selectedTopicIdsToApply[m.topic_id]);
                        const updated: Record<number, boolean> = {};
                        matchedTopicsData.matched_topics.forEach((m) => {
                          if (m.matched) updated[m.topic_id] = !allSelected;
                        });
                        setSelectedTopicIdsToApply(updated);
                      }}
                      className="text-xs font-bold text-[#E52320] hover:underline"
                    >
                      {matchedTopicsData.matched_topics
                        .filter((m) => m.matched)
                        .every((m) => selectedTopicIdsToApply[m.topic_id])
                        ? 'Deselect All'
                        : 'Select All Matched'}
                    </button>
                  </div>

                  <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                    {matchedTopicsData.matched_topics.map((item) => {
                      const isSelected = !!selectedTopicIdsToApply[item.topic_id];
                      const content = item.extracted_content;

                      return (
                        <div
                          key={item.topic_id}
                          className={`border rounded-2xl p-4 transition ${
                            item.matched
                              ? isSelected
                                ? 'border-[#E52320]/40 bg-white shadow-xs'
                                : 'border-gray-200 bg-gray-50/50 opacity-75'
                              : 'border-dashed border-gray-200 bg-gray-50 opacity-60'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-2.5">
                              {item.matched && (
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={(e) =>
                                    setSelectedTopicIdsToApply({
                                      ...selectedTopicIdsToApply,
                                      [item.topic_id]: e.target.checked,
                                    })
                                  }
                                  className="mt-1 w-4 h-4 accent-[#E52320] rounded cursor-pointer"
                                />
                              )}
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] font-bold text-[#E52320] bg-[#FFF1F1] px-2 py-0.5 rounded-full border border-[#FEE2E2]">
                                    Module {item.module_number} &bull; Topic {item.order_display}
                                  </span>
                                  <span className="font-extrabold text-sm text-[#111827]">
                                    {item.topic_name}
                                  </span>
                                </div>

                                <div className="flex items-center gap-2 mt-1">
                                  <span className="text-[11px] text-[#6B7280]">
                                    Status: <strong className="text-gray-700">{item.current_status}</strong>
                                  </span>
                                  {item.matched && (
                                    <>
                                      <span>&bull;</span>
                                      <span className="text-[11px] text-emerald-700 font-semibold">
                                        Matched section: &ldquo;{item.matched_section_title}&rdquo; ({item.match_confidence}% confidence)
                                      </span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>

                            <span
                              className={`px-2.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                                item.matched
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-gray-100 text-gray-500'
                              }`}
                            >
                              {item.matched ? 'Content Ready' : 'Not in PDF'}
                            </span>
                          </div>

                          {/* Extracted Details for matched topic */}
                          {item.matched && content && (
                            <div className="mt-3 pl-6 space-y-2 border-t border-gray-100 pt-3">
                              {/* Theory / Explanation */}
                              <div>
                                <span className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider block">
                                  Extracted Notes &amp; Explanation:
                                </span>
                                <p className="text-xs text-[#374151] mt-0.5 leading-relaxed bg-[#F9FAFB] p-2.5 rounded-xl border border-gray-100">
                                  {content.what_and_why || content.summary}
                                </p>
                              </div>

                              {/* Code Example Preview */}
                              {content.syntax_sample && (
                                <div>
                                  <span className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider block">
                                    Code Snippet:
                                  </span>
                                  <pre className="bg-[#111827] text-emerald-400 p-2.5 rounded-xl text-[11px] font-mono overflow-x-auto whitespace-pre-wrap mt-1">
                                    {content.syntax_sample}
                                  </pre>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#F3F4F6]">
                  <button
                    type="button"
                    onClick={() => setMatchedTopicsData(null)}
                    className="px-4 py-2 border border-[#D1D5DB] text-[#374151] font-semibold rounded-xl text-xs hover:bg-gray-50 transition"
                  >
                    ← Upload Different File
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowImportModal(false)}
                      className="px-4 py-2 border border-[#D1D5DB] text-[#374151] font-semibold rounded-xl text-xs hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={isDumping || Object.values(selectedTopicIdsToApply).filter(Boolean).length === 0}
                      onClick={handleApplyTopicsContent}
                      className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold rounded-xl shadow-sm text-xs flex items-center gap-2 transition"
                    >
                      {isDumping ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Applying Content to Topics...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>
                            Apply &amp; Publish Content to {Object.values(selectedTopicIdsToApply).filter(Boolean).length} Topics
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2B: Preview & Confirm Dump for Full Curriculum (when parsedCurriculum is set) */}
            {parsedCurriculum && (
              /* STEP 2: Preview & Confirm Dump */
              <div className="space-y-6">
                {/* Stats Summary Pill Bar */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#FFF1F1]/50 p-4 rounded-2xl border border-[#FEE2E2]">
                  <div>
                    <span className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider block">
                      Detected Modules
                    </span>
                    <span className="text-xl font-extrabold text-[#E52320]">
                      {parsedCurriculum.stats.total_modules} Modules
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider block">
                      Topics Extracted
                    </span>
                    <span className="text-xl font-extrabold text-[#111827]">
                      {parsedCurriculum.stats.total_topics} Topics
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider block">
                      Code Examples
                    </span>
                    <span className="text-xl font-extrabold text-emerald-600">
                      {parsedCurriculum.stats.total_examples} Found
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider block">
                      Category
                    </span>
                    <span className="text-xs font-bold text-[#374151] mt-1 block truncate">
                      {parsedCurriculum.category}
                    </span>
                  </div>
                </div>

                {/* Course Metadata Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-[#374151] mb-1">
                      Course Title
                    </label>
                    <input
                      type="text"
                      value={parsedCurriculum.course_title}
                      onChange={(e) =>
                        setParsedCurriculum({
                          ...parsedCurriculum,
                          course_title: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 bg-white border border-[#D1D5DB] rounded-xl text-xs font-bold focus:border-[#E52320] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#374151] mb-1">
                      Category
                    </label>
                    <input
                      type="text"
                      value={parsedCurriculum.category}
                      onChange={(e) =>
                        setParsedCurriculum({
                          ...parsedCurriculum,
                          category: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 bg-white border border-[#D1D5DB] rounded-xl text-xs focus:border-[#E52320] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Tools Learned Tags */}
                {parsedCurriculum.tools_learned && parsedCurriculum.tools_learned.length > 0 && (
                  <div>
                    <span className="text-xs font-bold text-[#374151] block mb-1.5">
                      Detected Skills &amp; Tools:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {parsedCurriculum.tools_learned.map((tool) => (
                        <span
                          key={tool}
                          className="px-2.5 py-1 bg-white border border-[#D1D5DB] text-[11px] font-semibold text-[#374151] rounded-lg"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Modules & Topics Tree */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-extrabold text-[#111827] uppercase tracking-wider">
                      Extracted Modules &amp; Topics Preview
                    </h3>
                    <span className="text-[11px] text-[#6B7280]">
                      Click any module to expand / collapse
                    </span>
                  </div>

                  <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                    {parsedCurriculum.modules.map((mod, mIdx) => {
                      const isExpanded = expandedModules[mIdx] ?? true;
                      return (
                        <div
                          key={mIdx}
                          className="border border-[#E5E7EB] rounded-2xl overflow-hidden bg-white shadow-sm"
                        >
                          <div
                            onClick={() =>
                              setExpandedModules({
                                ...expandedModules,
                                [mIdx]: !isExpanded,
                              })
                            }
                            className="p-3.5 bg-gray-50 hover:bg-gray-100/80 cursor-pointer flex items-center justify-between transition"
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="w-6 h-6 rounded-lg bg-[#FFF1F1] text-[#E52320] font-black text-xs flex items-center justify-center border border-[#FEE2E2]">
                                {mod.sequence_number || mIdx + 1}
                              </span>
                              <span className="font-bold text-xs text-[#111827]">
                                {mod.name}
                              </span>
                              <span className="text-[10px] font-semibold text-[#6B7280] bg-white px-2 py-0.5 rounded-full border border-gray-200">
                                {mod.topics.length} topics
                              </span>
                            </div>
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4 text-[#9CA3AF]" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-[#9CA3AF]" />
                            )}
                          </div>

                          {isExpanded && (
                            <div className="p-4 space-y-4 divide-y divide-gray-100">
                              {mod.topics.map((top, tIdx) => (
                                <div key={tIdx} className="pt-3 first:pt-0 space-y-2">
                                  <div className="flex items-start justify-between gap-2">
                                    <div>
                                      <p className="text-xs font-extrabold text-[#111827]">
                                        {top.order_number || tIdx + 1}. {top.name}
                                      </p>
                                      {top.summary && (
                                        <p className="text-[11px] text-[#6B7280] mt-0.5">
                                          {top.summary}
                                        </p>
                                      )}
                                    </div>
                                    <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded border border-emerald-200 shrink-0">
                                      Ready to Dump
                                    </span>
                                  </div>

                                  {/* Code Examples Box */}
                                  {top.code_examples && top.code_examples.length > 0 && (
                                    <div className="bg-[#111827] text-emerald-400 p-3 rounded-xl space-y-1.5 font-mono text-[11px] border border-gray-800">
                                      <div className="flex items-center gap-1.5 text-gray-400 text-[10px] uppercase font-sans font-bold">
                                        <Code2 className="w-3.5 h-3.5 text-emerald-400" />
                                        <span>{top.code_examples[0].title || 'Code Example'}</span>
                                      </div>
                                      <pre className="overflow-x-auto whitespace-pre-wrap leading-relaxed text-emerald-300">
                                        {top.code_examples[0].code}
                                      </pre>
                                    </div>
                                  )}

                                  {/* Practice Exercise */}
                                  {top.exercises && top.exercises.length > 0 && (
                                    <div className="bg-amber-50/60 border border-amber-200/80 p-2.5 rounded-xl text-[11px]">
                                      <span className="font-bold text-amber-900 block text-[10px] uppercase tracking-wide">
                                        Practice Problem:
                                      </span>
                                      <p className="text-amber-800 text-[11px]">
                                        {top.exercises[0].prompt}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Modal Action Buttons */}
                <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#F3F4F6]">
                  <button
                    type="button"
                    onClick={() => setParsedCurriculum(null)}
                    className="px-4 py-2 border border-[#D1D5DB] text-[#374151] font-semibold rounded-xl text-xs hover:bg-gray-50 transition"
                  >
                    ← Upload Different Document
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowImportModal(false)}
                      className="px-4 py-2 border border-[#D1D5DB] text-[#374151] font-semibold rounded-xl text-xs hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={isDumping}
                      onClick={handleConfirmDump}
                      className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold rounded-xl shadow-sm text-xs flex items-center gap-2 transition"
                    >
                      {isDumping ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Dumping into Database...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Confirm &amp; Dump into LMS Database</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      {/* MODAL: Full Syllabus & Topics Viewer */}
      {syllabusModalCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-4xl w-full p-6 sm:p-8 space-y-6 max-h-[92vh] overflow-y-auto border border-[#E5E7EB] shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#F3F4F6] pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#FFF1F1] text-[#E52320] flex items-center justify-center border border-[#FEE2E2] font-black text-lg shrink-0">
                  {syllabusModalCourse.icon_letter || 'C'}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-[#E52320] bg-[#FFF1F1] px-2 py-0.5 rounded-full border border-[#FEE2E2]">
                      {syllabusModalCourse.category}
                    </span>
                    <span className="text-[10px] text-[#6B7280]">
                      {syllabusModalCourse.duration_text}
                    </span>
                  </div>
                  <h2 className="text-xl font-extrabold text-[#111827] mt-0.5">
                    {syllabusModalCourse.title} &bull; Complete Syllabus
                  </h2>
                  <p className="text-xs text-[#6B7280]">
                    Complete breakdown of all modules, topics, and lesson readiness.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSyllabusModalCourse(null)}
                className="p-2 text-[#9CA3AF] hover:text-[#111827] rounded-xl hover:bg-gray-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#F9FAFB] p-4 rounded-2xl border border-[#E5E7EB]">
              <div>
                <span className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider block">
                  Total Modules
                </span>
                <span className="text-xl font-extrabold text-[#111827]">
                  {syllabusModalCourse.modules_count} Modules
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider block">
                  Total Topics
                </span>
                <span className="text-xl font-extrabold text-[#E52320]">
                  {syllabusModalCourse.topics_count} Topics
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider block">
                  Readiness Score
                </span>
                <span className="text-xl font-extrabold text-emerald-600">
                  {syllabusModalCourse.readiness_percentage}%
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider block">
                  Trainer
                </span>
                <span className="text-xs font-bold text-[#374151] mt-1 block truncate">
                  {syllabusModalCourse.assigned_instructor?.name || syllabusModalCourse.trainer_name || 'Instructor TBA'}
                </span>
              </div>
            </div>

            {/* Header controls: Expand/Collapse All and Quick Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleAllModalModules}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-[#374151] text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                >
                  <Layers className="w-3.5 h-3.5 text-gray-500" />
                  <span>
                    {(syllabusModalCourse.learning_path || []).every((_, idx) => modalExpandedModules[idx])
                      ? 'Collapse All Modules'
                      : 'Expand All Modules & Topics'}
                  </span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const c = syllabusModalCourse;
                    setSyllabusModalCourse(null);
                    setTargetCourseId(c.id);
                    setImportModeType('enrich_topics');
                    setParsedCurriculum(null);
                    setMatchedTopicsData(null);
                    setImportFile(null);
                    setPastedText('');
                    setShowImportModal(true);
                  }}
                  className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Upload Notes for These Topics</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const c = syllabusModalCourse;
                    setSyllabusModalCourse(null);
                    setTargetCourseId(c.id);
                    setImportModeType('create_new');
                    setParsedCurriculum(null);
                    setMatchedTopicsData(null);
                    setImportFile(null);
                    setPastedText('');
                    setShowImportModal(true);
                  }}
                  className="px-3 py-1.5 bg-[#FFF1F1] hover:bg-[#FFE4E4] border border-[#FEE2E2] text-[#E52320] text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Import via PDF / Word</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const c = syllabusModalCourse;
                    setSyllabusModalCourse(null);
                    openEditModal(c);
                  }}
                  className="px-3 py-1.5 bg-[#111827] hover:bg-black text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit in Builder</span>
                </button>
              </div>
            </div>

            {/* Modules & Topics Detailed Accordion List */}
            <div className="space-y-4 max-h-[55vh] overflow-y-auto pr-1">
              {(syllabusModalCourse.learning_path || []).length === 0 ? (
                <div className="p-8 text-center text-xs text-[#6B7280] bg-gray-50 rounded-2xl border border-gray-200 space-y-2">
                  <p className="font-bold text-[#111827] text-sm">No modules added to this course yet.</p>
                  <p>Click &ldquo;Edit in Builder&rdquo; or &ldquo;Import via PDF / Word&rdquo; to create syllabus modules.</p>
                </div>
              ) : (
                syllabusModalCourse.learning_path!.map((mod, mIdx) => {
                  const isExpanded = modalExpandedModules[mIdx] ?? true;
                  const topicList = mod.topics || [];
                  return (
                    <div
                      key={mod.id || mIdx}
                      className="border border-[#E5E7EB] rounded-2xl overflow-hidden bg-white shadow-xs"
                    >
                      {/* Module Banner */}
                      <div
                        onClick={() => toggleModalModule(mIdx)}
                        className="p-4 bg-gray-50 hover:bg-gray-100/70 cursor-pointer flex items-center justify-between transition select-none"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-7 h-7 rounded-lg bg-[#FFF1F1] text-[#E52320] font-black text-xs flex items-center justify-center border border-[#FEE2E2]">
                            {mod.sequence_number || mIdx + 1}
                          </span>
                          <div>
                            <h4 className="font-extrabold text-sm text-[#111827]">
                              {mod.name}
                            </h4>
                            <span className="text-[11px] text-[#6B7280]">
                              Module {mod.sequence_number || mIdx + 1} &bull; {topicList.length} topic{topicList.length === 1 ? '' : 's'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openModuleUploadModal(syllabusModalCourse, mod);
                            }}
                            className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold flex items-center gap-1.5 transition shadow-xs"
                            title={`Upload and dump PDF/DOC notes specifically for Module ${mod.sequence_number || mIdx + 1}`}
                          >
                            <Upload className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Upload Module Content</span>
                          </button>
                          <span
                            className={`text-[11px] px-2.5 py-1 rounded-lg font-bold ${
                              topicList.length > 0
                                ? 'bg-[#FFF1F1] text-[#E52320] border border-[#FEE2E2]'
                                : 'bg-gray-200 text-gray-600'
                            }`}
                          >
                            {topicList.length} Topics
                          </span>
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-gray-400" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-gray-400" />
                          )}
                        </div>
                      </div>

                      {/* Expanded Topics Content */}
                      {isExpanded && (
                        <div className="p-4 bg-white divide-y divide-gray-100 space-y-3">
                          {topicList.length === 0 ? (
                            <div className="p-4 bg-amber-50/50 rounded-xl border border-amber-200/60 text-xs text-amber-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div>
                                <p className="font-bold">No topics added to this module yet.</p>
                                <p className="text-[11px] text-amber-700 mt-0.5">
                                  Upload a PDF for this module to automatically extract and dump all its topics, or add topics manually.
                                </p>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => openModuleUploadModal(syllabusModalCourse, mod)}
                                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 shadow-xs transition"
                                >
                                  <Upload className="w-3.5 h-3.5" />
                                  <span>Upload PDF for this Module</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const c = syllabusModalCourse;
                                    setSyllabusModalCourse(null);
                                    openEditModal(c);
                                  }}
                                  className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg text-[11px]"
                                >
                                  + Manual Builder
                                </button>
                              </div>
                            </div>
                          ) : (
                            topicList.map((top, tIdx) => (
                              <div
                                key={tIdx}
                                onClick={() =>
                                  setReadingTopic({
                                    topicId: top.id || `${mod.sequence_number || mIdx + 1}.${getTopicDisplayOrder(top, tIdx)}`,
                                    courseTitle: syllabusModalCourse.title,
                                    courseId: syllabusModalCourse.id,
                                    moduleName: mod.name,
                                    moduleNumber: mod.sequence_number || mIdx + 1,
                                    moduleTopics: topicList,
                                  })
                                }
                                className="pt-3 first:pt-0 p-3 rounded-2xl hover:bg-red-50/40 cursor-pointer border border-transparent hover:border-red-100 transition group flex items-start justify-between gap-3"
                                title="Click to read full topic lesson & code examples"
                              >
                                <div className="space-y-1 min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="w-6 h-6 rounded-lg bg-gray-100 group-hover:bg-[#FFF1F1] group-hover:text-[#E52320] text-[#111827] font-black text-xs flex items-center justify-center shrink-0 transition">
                                      {mod.sequence_number || mIdx + 1}.{getTopicDisplayOrder(top, tIdx)}
                                    </span>
                                    <h5 className="font-extrabold text-xs sm:text-sm text-[#111827] group-hover:text-[#E52320] transition">
                                      {getTopicDisplayName(top, tIdx)}
                                    </h5>
                                  </div>

                                  {getTopicSummaryDisplay(top) && (
                                    <p className="text-[11px] text-[#6B7280] pl-8 leading-relaxed line-clamp-2">
                                      {getTopicSummaryDisplay(top)}
                                    </p>
                                  )}
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    {getTopicStatusDisplay(top)}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setEditingLessonTopic({
                                        topicId: top.id || `${mod.sequence_number || mIdx + 1}.${getTopicDisplayOrder(top, tIdx)}`,
                                        topicName: getTopicDisplayName(top, tIdx),
                                        courseTitle: syllabusModalCourse.title,
                                        courseId: syllabusModalCourse.id,
                                        moduleName: mod.name,
                                        moduleNumber: mod.sequence_number || mIdx + 1,
                                      });
                                    }}
                                    className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1 shadow-xs cursor-pointer"
                                    title="Create or edit interactive lesson content (W3Schools style blocks)"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                    <span>Edit Lesson</span>
                                  </button>
                                  <button
                                    type="button"
                                    className="px-2.5 py-1 bg-[#111827] group-hover:bg-[#E52320] text-white rounded-lg text-xs font-bold transition flex items-center gap-1 shadow-xs"
                                  >
                                    <BookOpen className="w-3.5 h-3.5" />
                                    <span>Read Topic</span>
                                  </button>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#F3F4F6]">
              <button
                type="button"
                onClick={() => setSyllabusModalCourse(null)}
                className="px-5 py-2.5 bg-[#111827] hover:bg-black text-white text-xs font-bold rounded-xl shadow-sm transition"
              >
                Close Syllabus Viewer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Module-Specific Document Ingestion & Content Dump */}
      {moduleUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-4xl w-full p-6 sm:p-8 space-y-6 max-h-[92vh] overflow-y-auto border border-[#E5E7EB] shadow-2xl">
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#F3F4F6] pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200 font-black text-lg shrink-0">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      Module-Wise Content Dump
                    </span>
                    <span className="text-[10px] text-[#6B7280]">
                      {moduleUploadModal.course.title}
                    </span>
                  </div>
                  <h2 className="text-xl font-extrabold text-[#111827] mt-0.5">
                    Module {moduleUploadModal.module.sequence_number}: {moduleUploadModal.module.name}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Module Switcher Dropdown */}
                {moduleUploadModal.course.learning_path && moduleUploadModal.course.learning_path.length > 1 && (
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-[#6B7280] font-medium hidden sm:inline">Module:</span>
                    <select
                      value={moduleUploadModal.module.id}
                      onChange={(e) => {
                        const targetId = Number(e.target.value);
                        const targetMod = moduleUploadModal.course.learning_path?.find((m) => m.id === targetId);
                        if (targetMod) {
                          openModuleUploadModal(moduleUploadModal.course, targetMod);
                        }
                      }}
                      className="text-xs bg-gray-50 border border-gray-300 rounded-xl px-2.5 py-1.5 font-bold text-[#111827] focus:ring-2 focus:ring-emerald-500"
                    >
                      {moduleUploadModal.course.learning_path.map((m) => (
                        <option key={m.id} value={m.id}>
                          Module {m.sequence_number}: {m.name} ({m.topics?.length || 0} topics)
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setModuleUploadModal(null)}
                  className="p-2 text-[#9CA3AF] hover:text-[#111827] rounded-xl hover:bg-gray-100 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Automatic Multilingual Processing Banner */}
            <div className="p-3.5 bg-gradient-to-r from-red-50/70 via-gray-50 to-amber-50/70 border border-red-200/70 rounded-2xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2.5 text-gray-800 font-medium">
                <Sparkles className="w-4 h-4 text-[#E52320] shrink-0" />
                <span>
                  <strong>Automated Multilingual Generation:</strong> Uploading or dumping notes automatically synthesizes and populates explanations in <strong>Telugu (తెలుగు)</strong>, <strong>Tamil (தமிழ்)</strong>, and <strong>Melayu</strong> for all updated topics.
                </span>
              </div>
              <span className="text-[10px] uppercase font-bold text-[#E52320] bg-white px-2.5 py-1 rounded-lg border border-red-200 shrink-0 shadow-2xs">
                AI Automated
              </span>
            </div>

            {/* STATE 3: Success Confirmation */}
            {moduleSuccessData ? (
              <div className="py-8 space-y-6 text-center">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto border-4 border-emerald-50 shadow-inner">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <div className="space-y-2 max-w-lg mx-auto">
                  <h3 className="text-xl font-extrabold text-[#111827]">
                    Module Content Published!
                  </h3>
                  <p className="text-xs text-[#4B5563] leading-relaxed">
                    {moduleSuccessData.message}
                  </p>
                  <p className="text-xs font-semibold text-emerald-700 bg-emerald-50/80 border border-emerald-200 py-1.5 px-3 rounded-xl inline-block mt-2">
                    Module {moduleSuccessData.module_number} now has {moduleSuccessData.total_module_topics} published topics with complete theory, code examples, and practice exercises.
                  </p>
                </div>

                <div className="pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-center gap-3">
                  {moduleSuccessData.next_module ? (
                    <button
                      type="button"
                      onClick={() => handleProceedToNextModule(moduleSuccessData.next_module!)}
                      className="w-full sm:w-auto px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl shadow-sm text-xs flex items-center justify-center gap-2 transition"
                    >
                      <span>Proceed to Module {moduleSuccessData.next_module.sequence_number}: {moduleSuccessData.next_module.name}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => {
                      setModuleUploadModal(null);
                      openSyllabusModal(moduleUploadModal.course);
                    }}
                    className="w-full sm:w-auto px-5 py-2.5 bg-[#111827] hover:bg-black text-white font-bold rounded-xl text-xs transition"
                  >
                    View Updated Syllabus
                  </button>
                </div>
              </div>
            ) : !moduleMatchResult ? (
              /* STATE 1: Upload Form */
              <div className="space-y-6">
                {/* Information Banner */}
                <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-200/70 text-xs text-emerald-900 flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-bold text-emerald-950">
                      Module-Wise Document Dumping: Module {moduleUploadModal.module.sequence_number} &bull; {moduleUploadModal.module.name}
                    </p>
                    <p className="text-[11px] text-emerald-800 leading-relaxed">
                      Upload the PDF, DOCX, or text notes specifically for this module. The parser will extract topics, definitions, syntax samples, and practice exercises, and dump them directly into this module without mixing with other modules.
                    </p>
                    <div className="pt-1 flex items-center gap-2 text-[10px] font-semibold text-emerald-700">
                      <span className="bg-white px-2 py-0.5 rounded-md border border-emerald-200">
                        Target Module: {moduleUploadModal.module.name}
                      </span>
                      <span className="bg-white px-2 py-0.5 rounded-md border border-emerald-200">
                        {moduleUploadModal.module.topics?.length || 0} Topics Registered
                      </span>
                    </div>
                  </div>
                </div>

                {/* Input Mode Selector */}
                <div className="flex border-b border-gray-100">
                  <button
                    type="button"
                    onClick={() => setModuleInputMode('file')}
                    className={`pb-3 text-xs font-bold transition border-b-2 flex items-center gap-2 ${
                      moduleInputMode === 'file'
                        ? 'border-emerald-600 text-emerald-600'
                        : 'border-transparent text-[#6B7280] hover:text-[#111827]'
                    }`}
                  >
                    <FileText className="w-4 h-4" />
                    Upload PDF / Word Document
                  </button>
                  <button
                    type="button"
                    onClick={() => setModuleInputMode('text')}
                    className={`pb-3 ml-6 text-xs font-bold transition border-b-2 flex items-center gap-2 ${
                      moduleInputMode === 'text'
                        ? 'border-emerald-600 text-emerald-600'
                        : 'border-transparent text-[#6B7280] hover:text-[#111827]'
                    }`}
                  >
                    <Edit3 className="w-4 h-4" />
                    Paste Raw Notes
                  </button>
                </div>

                {/* File Upload Zone */}
                {moduleInputMode === 'file' ? (
                  <div className="border-2 border-dashed border-[#D1D5DB] rounded-3xl p-8 text-center bg-[#F9FAFB] hover:bg-[#F3F4F6] transition relative">
                    <input
                      type="file"
                      accept=".pdf,.docx,.doc,.txt"
                      onChange={handleModuleFileChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <div className="space-y-3">
                      <div className="w-12 h-12 rounded-2xl bg-white border border-[#E5E7EB] text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
                        <UploadCloud className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#111827]">
                          {moduleFile ? (
                            <span className="text-emerald-700">{moduleFile.name} ({(moduleFile.size / 1024).toFixed(1)} KB)</span>
                          ) : (
                            <span>Drag and drop your Module PDF / DOCX here, or <span className="text-emerald-600 underline">browse</span></span>
                          )}
                        </p>
                        <p className="text-[11px] text-[#6B7280] mt-1">
                          Supported formats: .pdf, .docx, .doc, .txt
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-[#111827]">
                      Paste Module Notes / Content
                    </label>
                    <textarea
                      rows={10}
                      value={moduleText}
                      onChange={(e) => setModuleText(e.target.value)}
                      placeholder={`Paste notes for Module ${moduleUploadModal.module.sequence_number}: ${moduleUploadModal.module.name}... Include topics, definitions, sample code, and exercises.`}
                      className="w-full text-xs font-mono p-4 border border-[#D1D5DB] rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#F3F4F6]">
                  <button
                    type="button"
                    onClick={() => setModuleUploadModal(null)}
                    className="px-4 py-2 border border-[#D1D5DB] text-[#374151] font-semibold rounded-xl text-xs hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={isModuleMatching || (moduleInputMode === 'file' ? !moduleFile : !moduleText.trim())}
                    onClick={handleRunModuleMatch}
                    className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold rounded-xl shadow-sm text-xs flex items-center gap-2 transition"
                  >
                    {isModuleMatching ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Extracting Module Content...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>Extract &amp; Preview Content for Module {moduleUploadModal.module.sequence_number}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              /* STATE 2: Preview & Review */
              <div className="space-y-6">
                {/* Match Overview Bar */}
                <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-extrabold text-sm text-emerald-950">
                      Module {moduleMatchResult.module_number}: {moduleMatchResult.module_name} &bull; Extracted Preview
                    </h3>
                    <p className="text-[11px] text-emerald-800 mt-0.5">
                      Matched {moduleMatchResult.matched_topics_count} topic{moduleMatchResult.matched_topics_count === 1 ? '' : 's'} from &ldquo;{moduleMatchResult.filename}&rdquo;. Review before dumping into the database.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const allSelected = moduleMatchResult.topics.every((_, idx) => moduleSelectedIndices[idx]);
                        const next: Record<number, boolean> = {};
                        moduleMatchResult.topics.forEach((_, idx) => {
                          next[idx] = !allSelected;
                        });
                        setModuleSelectedIndices(next);
                      }}
                      className="px-3 py-1 bg-white border border-emerald-300 text-emerald-800 font-bold rounded-lg text-[11px] shadow-2xs"
                    >
                      {moduleMatchResult.topics.every((_, idx) => moduleSelectedIndices[idx]) ? 'Deselect All' : 'Select All Topics'}
                    </button>
                  </div>
                </div>

                {/* Topics Preview List */}
                <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-1">
                  {moduleMatchResult.topics.map((t, idx) => {
                    const isSelected = moduleSelectedIndices[idx] ?? true;
                    const content = t.extracted_content;

                    return (
                      <div
                        key={idx}
                        className={`border rounded-2xl p-4 transition ${
                          isSelected
                            ? 'border-emerald-300 bg-emerald-50/20 shadow-xs'
                            : 'border-gray-200 bg-gray-50/50 opacity-60'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() =>
                                setModuleSelectedIndices((prev) => ({
                                  ...prev,
                                  [idx]: !prev[idx],
                                }))
                              }
                              className="mt-1 w-4 h-4 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500 cursor-pointer"
                            />
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] flex items-center justify-center shrink-0">
                                  {t.order_display}
                                </span>
                                <h4 className="font-extrabold text-xs text-[#111827]">
                                  {t.topic_name}
                                </h4>
                                {t.is_new_topic && (
                                  <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] font-bold rounded border border-indigo-200">
                                    New Topic
                                  </span>
                                )}
                              </div>
                              {content?.summary && (
                                <p className="text-[11px] text-[#4B5563] mt-1 pl-7 leading-relaxed">
                                  {content.summary}
                                </p>
                              )}
                            </div>
                          </div>

                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${
                              t.matched
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {t.matched ? `${t.match_confidence}% Match` : 'Unmatched'}
                          </span>
                        </div>

                        {/* Extracted Code & Practice Snippet */}
                        {isSelected && content && (
                          <div className="mt-3 pl-7 space-y-2.5">
                            {content.syntax_sample && (
                              <div className="bg-[#111827] text-emerald-400 p-3 rounded-xl font-mono text-[11px] border border-gray-800">
                                <div className="flex items-center gap-1.5 text-gray-400 text-[10px] uppercase font-sans font-bold mb-1">
                                  <Code2 className="w-3.5 h-3.5 text-emerald-400" />
                                  <span>Sample Code / Syntax</span>
                                </div>
                                <pre className="overflow-x-auto whitespace-pre-wrap leading-relaxed">
                                  {content.syntax_sample}
                                </pre>
                              </div>
                            )}

                            {content.exercises && content.exercises.length > 0 && (
                              <div className="bg-amber-50/70 border border-amber-200/80 p-2.5 rounded-xl text-[11px] text-amber-900">
                                <span className="font-bold block text-[10px] uppercase tracking-wide text-amber-800">
                                  Practice Problem:
                                </span>
                                <p className="mt-0.5 text-amber-800">
                                  {content.exercises[0].prompt}
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#F3F4F6]">
                  <button
                    type="button"
                    onClick={() => setModuleMatchResult(null)}
                    className="px-4 py-2 border border-[#D1D5DB] text-[#374151] font-semibold rounded-xl text-xs hover:bg-gray-50 transition"
                  >
                    ← Upload Different Document
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setModuleUploadModal(null)}
                      className="px-4 py-2 border border-[#D1D5DB] text-[#374151] font-semibold rounded-xl text-xs hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={isModuleDumping}
                      onClick={handleApplyModuleDump}
                      className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold rounded-xl shadow-sm text-xs flex items-center gap-2 transition"
                    >
                      {isModuleDumping ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Dumping into Module {moduleMatchResult.module_number}...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Confirm &amp; Dump into Module {moduleMatchResult.module_number}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      {/* MODAL: Interactive Topic Reading Experience ("One by one like that") */}
      {readingTopic && (
        <TopicContentReaderModal
          topicId={readingTopic.topicId}
          courseTitle={readingTopic.courseTitle}
          courseId={readingTopic.courseId}
          moduleName={readingTopic.moduleName}
          moduleNumber={readingTopic.moduleNumber}
          moduleTopics={readingTopic.moduleTopics}
          canEdit={true}
          onClose={() => setReadingTopic(null)}
          onSelectTopic={(newId) =>
            setReadingTopic((prev) => (prev ? { ...prev, topicId: newId } : null))
          }
          onTopicUpdated={onRefresh}
        />
      )}

      {/* MODAL: Interactive Modular Lesson Content Builder (W3Schools & GeeksforGeeks Style) */}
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
            onRefresh();
          }}
        />
      )}
    </div>
  );
};
