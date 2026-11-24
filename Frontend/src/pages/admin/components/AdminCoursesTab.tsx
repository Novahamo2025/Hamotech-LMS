import React, { useState } from 'react';
import {
  adminService,
  CourseManageItem,
  CourseSavePayload,
  TrainerItem,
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
} from 'lucide-react';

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

        <div className="flex items-center gap-3">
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
                  <span className="font-semibold text-[#E52320]">{c.readiness_percentage}% Ready</span>
                </div>
                <div className="space-y-1 max-h-28 overflow-y-auto pr-1">
                  {(c.learning_path || []).map((mod, mIdx) => (
                    <div
                      key={mod.id || mIdx}
                      className="text-xs bg-[#F9FAFB] p-2 rounded-lg border border-gray-100 flex items-center justify-between"
                    >
                      <span className="font-semibold text-[#1F2937] truncate">{mod.name}</span>
                      <span className="text-[10px] bg-white px-2 py-0.5 rounded border border-gray-200 text-[#6B7280] shrink-0">
                        {mod.topics?.length || 0} topics
                      </span>
                    </div>
                  ))}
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

                <div className="flex items-center gap-2">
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
    </div>
  );
};
