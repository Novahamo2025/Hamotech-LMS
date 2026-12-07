import React, { useState } from 'react';
import {
  adminService,
  BatchItem,
  CourseManageItem,
  TrainerItem,
} from '../../../services/adminService';
import {
  BadgeCheck,
  Calendar,
  Check,
  CheckCircle,
  Copy,
  Edit3,
  Eye,
  EyeOff,
  Key,
  Mail,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';

interface AdminTrainersBatchesTabProps {
  mode: 'trainers' | 'batches';
  trainers: TrainerItem[];
  batches: BatchItem[];
  courses: CourseManageItem[];
  onRefresh: () => Promise<void>;
  onToast: (message: string, type?: 'success' | 'error') => void;
}

export const AdminTrainersBatchesTab: React.FC<AdminTrainersBatchesTabProps> = ({
  mode,
  trainers,
  batches,
  courses,
  onRefresh,
  onToast,
}) => {
  const [trainerSearch, setTrainerSearch] = useState('');

  // Trainer Modals
  const [showTrainerModal, setShowTrainerModal] = useState(false);
  const [editingTrainerId, setEditingTrainerId] = useState<number | null>(null);
  const [trainerForm, setTrainerForm] = useState({
    name: '',
    email: '',
    login_id: '',
    phone: '',
    specialization: 'Python & Full Stack Development',
    experience: '8+ years',
    password: '',
    admin_password: '',
    is_active: true,
  });
  const [trainerModalError, setTrainerModalError] = useState<string | null>(null);
  const [isSavingTrainer, setIsSavingTrainer] = useState(false);
  const [showTrainerNewPwd, setShowTrainerNewPwd] = useState(false);
  const [showTrainerAdminPwd, setShowTrainerAdminPwd] = useState(false);

  // Generated Credentials Modal
  const [generatedCredentials, setGeneratedCredentials] = useState<{
    name: string;
    email: string;
    login_id?: string;
    password: string;
    role: string;
    login_url: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  // Batch Modal
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [editingBatchId, setEditingBatchId] = useState<number | null>(null);
  const [batchForm, setBatchForm] = useState({
    name: '',
    course_id: '' as string | number,
    timing: '09:00 AM - 11:00 AM',
    trainer_id: '' as string | number,
    is_active: true,
  });

  const filteredTrainers = trainers.filter(
    (t) =>
      t.name.toLowerCase().includes(trainerSearch.toLowerCase()) ||
      t.specialization.toLowerCase().includes(trainerSearch.toLowerCase()) ||
      t.email.toLowerCase().includes(trainerSearch.toLowerCase()) ||
      (t.login_id || '').toLowerCase().includes(trainerSearch.toLowerCase())
  );

  const openAddTrainer = () => {
    setEditingTrainerId(null);
    setTrainerModalError(null);
    setShowTrainerNewPwd(false);
    setShowTrainerAdminPwd(false);
    setTrainerForm({
      name: '',
      email: '',
      login_id: '',
      phone: '',
      specialization: 'Python & Full Stack Development',
      experience: '8+ years',
      password: '',
      admin_password: '',
      is_active: true,
    });
    setShowTrainerModal(true);
  };

  const openEditTrainer = (t: TrainerItem) => {
    setEditingTrainerId(t.id);
    setTrainerModalError(null);
    setShowTrainerNewPwd(false);
    setShowTrainerAdminPwd(false);
    setTrainerForm({
      name: t.name,
      email: t.email,
      login_id: t.login_id || '',
      phone: t.phone,
      specialization: t.specialization,
      experience: t.experience || '8+ years',
      password: '',
      admin_password: '',
      is_active: t.is_active ?? true,
    });
    setShowTrainerModal(true);
  };

  const handleSaveTrainer = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrainerModalError(null);
    if (!trainerForm.name.trim() || !trainerForm.email.trim()) {
      const msg = 'Name and email are required.';
      setTrainerModalError(msg);
      onToast(msg, 'error');
      return;
    }
    if (editingTrainerId && !trainerForm.admin_password) {
      const msg = 'Please enter your Admin password to confirm trainer changes.';
      setTrainerModalError(msg);
      onToast(msg, 'error');
      return;
    }

    setIsSavingTrainer(true);
    try {
      if (editingTrainerId) {
        const res = await adminService.updateTrainer(editingTrainerId, {
          name: trainerForm.name.trim(),
          email: trainerForm.email.trim(),
          login_id: trainerForm.login_id.trim(),
          phone: trainerForm.phone.trim(),
          specialization: trainerForm.specialization.trim(),
          experience: trainerForm.experience.trim(),
          password: trainerForm.password || undefined,
          admin_password: trainerForm.admin_password,
          is_active: trainerForm.is_active,
        });
        setShowTrainerModal(false);
        if (res.credentials) {
          setGeneratedCredentials({
            name: res.trainer.name,
            email: res.trainer.email,
            login_id: res.trainer.login_id || res.credentials.login_id,
            password: res.credentials.temporary_password,
            role: 'Instructor / Trainer',
            login_url: '/login',
          });
        }
        onToast('Trainer details and credentials updated successfully.');
      } else {
        const res = await adminService.createTrainer({
          name: trainerForm.name.trim(),
          email: trainerForm.email.trim(),
          login_id: trainerForm.login_id.trim() || undefined,
          phone: trainerForm.phone.trim(),
          specialization: trainerForm.specialization.trim(),
          experience: trainerForm.experience.trim(),
          password: trainerForm.password || undefined,
        });
        setShowTrainerModal(false);
        setGeneratedCredentials({
          name: res.trainer.name,
          email: res.trainer.email,
          login_id: res.trainer.login_id || res.credentials?.login_id,
          password: res.credentials?.temporary_password || trainerForm.password || '(Generated)',
          role: 'Instructor / Trainer',
          login_url: '/login',
        });
        onToast('Trainer account created! Share the credentials below.');
      }
      await onRefresh();
    } catch (err: any) {
      const msg =
        err?.response?.data?.detail ||
        err?.response?.data?.error ||
        (err?.response?.status === 401 || err?.response?.status === 403
          ? 'Incorrect admin password or unauthorized session.'
          : 'Failed to save trainer.');
      setTrainerModalError(msg);
      onToast(msg, 'error');
    } finally {
      setIsSavingTrainer(false);
    }
  };

  const handleDeleteTrainer = async (t: TrainerItem) => {
    if (!window.confirm(`Remove trainer "${t.name}"?`)) return;
    try {
      await adminService.deleteTrainer(t.id);
      onToast('Trainer removed.');
      await onRefresh();
    } catch {
      onToast('Failed to remove trainer.', 'error');
    }
  };

  const copyCredentials = () => {
    if (!generatedCredentials) return;
    const loginIdLine = generatedCredentials.login_id ? `\nLogin ID: ${generatedCredentials.login_id}` : '';
    const text = `HAMOTECH LMS - Instructor Credentials\nName: ${generatedCredentials.name}\nEmail: ${generatedCredentials.email}${loginIdLine}\nPassword: ${generatedCredentials.password}\nSign In URL: ${window.location.origin}${generatedCredentials.login_url}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const openAddBatch = () => {
    setEditingBatchId(null);
    setBatchForm({
      name: '',
      course_id: courses[0]?.id || '',
      timing: '09:00 AM - 11:00 AM',
      trainer_id: '',
      is_active: true,
    });
    setShowBatchModal(true);
  };

  const openEditBatch = (b: BatchItem) => {
    setEditingBatchId(b.id);
    setBatchForm({
      name: b.name,
      course_id: b.course_id || '',
      timing: b.timing,
      trainer_id: b.trainer_id || '',
      is_active: b.is_active,
    });
    setShowBatchModal(true);
  };

  const handleSaveBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!batchForm.name.trim()) {
      onToast('Batch name is required.', 'error');
      return;
    }

    try {
      const payload = {
        name: batchForm.name.trim(),
        course_id: batchForm.course_id ? Number(batchForm.course_id) : undefined,
        timing: batchForm.timing.trim(),
        trainer_id: batchForm.trainer_id ? Number(batchForm.trainer_id) : undefined,
        is_active: batchForm.is_active,
      };
      if (editingBatchId) {
        await adminService.updateBatch(editingBatchId, payload);
        onToast('Batch updated successfully.');
      } else {
        await adminService.createBatch(payload);
        onToast('Batch created successfully.');
      }
      setShowBatchModal(false);
      await onRefresh();
    } catch (err: any) {
      onToast(err?.response?.data?.error || 'Failed to save batch.', 'error');
    }
  };

  const handleDeleteBatch = async (b: BatchItem) => {
    if (!window.confirm(`Delete batch "${b.name}" (${b.course_title})?`)) return;
    try {
      await adminService.deleteBatch(b.id);
      onToast('Batch deleted.');
      await onRefresh();
    } catch {
      onToast('Failed to delete batch.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {mode === 'trainers' ? (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#111827]">
                Trainers &amp; Instructor Credentials ({trainers.length})
              </h2>
              <p className="text-xs text-[#6B7280]">
                Create trainer login accounts and assign them to courses and batches.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative w-56">
                <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search trainers..."
                  value={trainerSearch}
                  onChange={(e) => setTrainerSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-white border border-[#E5E7EB] rounded-xl text-xs"
                />
              </div>
              <button
                onClick={openAddTrainer}
                className="px-4 py-2 bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5 shrink-0"
              >
                <Key className="w-3.5 h-3.5" />
                Add Trainer
              </button>
            </div>
          </div>

          {filteredTrainers.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 border border-[#E5E7EB] text-center text-xs text-[#6B7280]">
              No trainers added yet. Click &ldquo;Add Trainer&rdquo; to create an instructor account.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredTrainers.map((tr) => (
                <div key={tr.id} className="bg-white rounded-3xl p-6 border border-[#E5E7EB] shadow-sm space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-2xl bg-[#FFF1F1] text-[#E52320] font-black text-base flex items-center justify-center border border-[#FEE2E2]">
                        {tr.initials}
                      </div>
                      <div>
                        <h3 className="font-extrabold text-base text-[#111827]">{tr.name}</h3>
                        <p className="text-xs font-semibold text-[#E52320]">{tr.specialization}</p>
                        <p className="text-[11px] text-[#6B7280]">{tr.experience || '5+ years'}</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                      {tr.status || 'Active'}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-[#4B5563] pt-2 border-t border-[#F3F4F6]">
                    <p className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-[#9CA3AF]" /> {tr.email}
                    </p>
                    {tr.login_id && (
                      <p className="flex items-center gap-2">
                        <BadgeCheck className="w-3.5 h-3.5 text-[#E52320]" />
                        <span className="font-mono font-semibold text-[#111827]">Login ID: {tr.login_id}</span>
                      </p>
                    )}
                    <p className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-[#9CA3AF]" /> {tr.phone || '—'}
                    </p>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-[#F3F4F6]">
                    <span className="text-[11px] font-bold uppercase text-[#6B7280] tracking-wider block">
                      Assigned Batches
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {tr.batches && tr.batches.length > 0 ? (
                        tr.batches.map((b, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-1 bg-[#F9FAFB] border border-[#E5E7EB] text-xs font-semibold text-[#374151] rounded-lg"
                          >
                            {b}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-[#9CA3AF]">No batches assigned</span>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#F3F4F6] flex items-center justify-between text-xs">
                    <span className="font-bold text-[#111827]">{tr.students_count} Learners</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEditTrainer(tr)}
                        className="font-bold text-xs text-[#111827] bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-100 flex items-center gap-1"
                      >
                        <Edit3 className="w-3 h-3 text-[#E52320]" />
                        Edit / Reset Password
                      </button>
                      <button
                        onClick={() => handleDeleteTrainer(tr)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                        title="Delete Trainer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-6 bg-white rounded-3xl p-6 sm:p-8 border border-[#E5E7EB] shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-[#111827] flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#E52320]" />
                <span>Training Batches ({batches.length})</span>
              </h2>
              <p className="text-xs text-[#6B7280]">Course schedules and trainer allocations</p>
            </div>
            <button
              onClick={openAddBatch}
              className="px-4 py-2 bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Create Batch
            </button>
          </div>

          {batches.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#6B7280]">No batches created yet.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {batches.map((b) => (
                <div key={b.id} className="p-6 rounded-2xl bg-[#F9FAFB] border border-[#E5E7EB] space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 bg-[#FFF1F1] text-[#E52320] text-xs font-bold rounded-lg border border-[#FEE2E2]">
                      {b.name}
                    </span>
                    <span
                      className={`text-xs font-bold ${
                        b.is_active ? 'text-emerald-600' : 'text-gray-500'
                      }`}
                    >
                      {b.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-[#111827]">{b.course_title}</h3>
                    <p className="text-xs text-[#6B7280] mt-1">{b.timing}</p>
                  </div>
                  <div className="pt-3 border-t border-[#E5E7EB] text-xs text-[#4B5563] flex items-center justify-between">
                    <span>
                      Trainer: <strong>{b.trainer_name}</strong>
                    </span>
                    <span>{b.students_count} enrolled</span>
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      onClick={() => openEditBatch(b)}
                      className="text-xs font-semibold text-[#111827] hover:text-[#E52320] flex items-center gap-1"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteBatch(b)}
                      className="text-xs font-semibold text-red-600 hover:underline ml-2"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Trainer Modal */}
      {showTrainerModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-xl space-y-6 relative">
            <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-4">
              <div>
                <h2 className="text-xl font-bold text-[#111827]">
                  {editingTrainerId ? 'Edit Trainer & Reset Credentials' : 'Add Trainer & Generate Credentials'}
                </h2>
                <p className="text-xs text-[#6B7280]">
                  Trainer signs in via the standard login portal using these credentials.
                </p>
              </div>
              <button onClick={() => setShowTrainerModal(false)} className="text-[#9CA3AF] hover:text-[#111827]">
                <X className="w-5 h-5" />
              </button>
            </div>

            {trainerModalError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                {trainerModalError}
              </div>
            )}

            <form onSubmit={handleSaveTrainer} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#374151] mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={trainerForm.name}
                    onChange={(e) => setTrainerForm({ ...trainerForm, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#374151] mb-1">Email (Login) *</label>
                  <input
                    type="email"
                    required
                    value={trainerForm.email}
                    onChange={(e) => setTrainerForm({ ...trainerForm, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#374151] mb-1">Login ID (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. TRN-ARUN-01"
                    value={trainerForm.login_id}
                    onChange={(e) => setTrainerForm({ ...trainerForm, login_id: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#374151] mb-1">Phone</label>
                  <input
                    type="tel"
                    value={trainerForm.phone}
                    onChange={(e) => setTrainerForm({ ...trainerForm, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#374151] mb-1">Specialization</label>
                  <input
                    type="text"
                    value={trainerForm.specialization}
                    onChange={(e) => setTrainerForm({ ...trainerForm, specialization: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#374151] mb-1">Experience</label>
                  <input
                    type="text"
                    value={trainerForm.experience}
                    onChange={(e) => setTrainerForm({ ...trainerForm, experience: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#374151] mb-1">
                  {editingTrainerId ? 'New Password (Optional)' : 'Password (Optional)'}
                </label>
                <div className="relative">
                  <input
                    type={showTrainerNewPwd ? 'text' : 'password'}
                    placeholder={editingTrainerId ? 'Leave blank to keep existing password' : 'Auto-generated if blank'}
                    value={trainerForm.password}
                    onChange={(e) => setTrainerForm({ ...trainerForm, password: e.target.value })}
                    className="w-full px-3.5 py-2.5 pr-10 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                  />
                  <button
                    type="button"
                    onClick={() => setShowTrainerNewPwd((v) => !v)}
                    className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700"
                    aria-label="Toggle trainer password visibility"
                  >
                    {showTrainerNewPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {editingTrainerId && (
                <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                  <label className="flex items-center gap-1.5 font-bold text-amber-900">
                    <ShieldCheck className="w-4 h-4 text-amber-700" />
                    <span>Admin Password (Required to Confirm Changes) *</span>
                  </label>
                  <p className="text-[11px] text-amber-800">
                    Enter your Admin password to authorize updating this trainer&apos;s profile or credentials.
                  </p>
                  <div className="relative">
                    <input
                      type={showTrainerAdminPwd ? 'text' : 'password'}
                      required
                      placeholder="Enter your Admin password"
                      value={trainerForm.admin_password}
                      onChange={(e) => setTrainerForm({ ...trainerForm, admin_password: e.target.value })}
                      className="w-full px-3.5 py-2.5 pr-10 bg-white border border-amber-300 rounded-xl"
                    />
                    <button
                      type="button"
                      onClick={() => setShowTrainerAdminPwd((v) => !v)}
                      className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700"
                      aria-label="Toggle admin verification password visibility"
                    >
                      {showTrainerAdminPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#F3F4F6]">
                <button
                  type="button"
                  onClick={() => setShowTrainerModal(false)}
                  className="px-4 py-2 border border-[#D1D5DB] text-[#374151] font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingTrainer}
                  className="px-5 py-2 bg-[#E52320] hover:bg-[#C51D1A] text-white font-bold rounded-xl shadow-sm flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Key className="w-3.5 h-3.5" />
                  {isSavingTrainer
                    ? 'Saving...'
                    : editingTrainerId
                    ? 'Save Changes'
                    : 'Create & Generate Credentials'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Credentials Modal */}
      {generatedCredentials && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl space-y-6 relative border border-emerald-200">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center mx-auto text-emerald-600">
                <CheckCircle className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-black text-[#111827]">Instructor Credentials Ready!</h3>
              <p className="text-xs text-[#6B7280]">
                Copy and share these credentials with the trainer.
              </p>
            </div>

            <div className="p-4 bg-[#F9FAFB] rounded-2xl border border-gray-200 text-xs space-y-2.5 font-mono">
              <div>
                <span className="text-[10px] text-[#6B7280] font-sans font-bold block uppercase">Name</span>
                <span className="font-bold text-[#111827] text-sm">{generatedCredentials.name}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#6B7280] font-sans font-bold block uppercase">Email</span>
                <span className="font-bold text-[#E52320]">{generatedCredentials.email}</span>
              </div>
              {generatedCredentials.login_id && (
                <div>
                  <span className="text-[10px] text-[#6B7280] font-sans font-bold block uppercase">Login ID</span>
                  <span className="font-bold text-[#111827]">{generatedCredentials.login_id}</span>
                </div>
              )}
              <div>
                <span className="text-[10px] text-[#6B7280] font-sans font-bold block uppercase">Password</span>
                <span className="font-bold text-[#111827]">{generatedCredentials.password}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={copyCredentials}
                className="flex-1 py-3 bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center justify-center gap-1.5"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy Credentials'}
              </button>
              <button
                type="button"
                onClick={() => setGeneratedCredentials(null)}
                className="px-4 py-3 bg-gray-100 hover:bg-gray-200 text-[#374151] text-xs font-bold rounded-xl"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Batch Modal */}
      {showBatchModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-xl space-y-6 relative">
            <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-4">
              <h2 className="text-xl font-bold text-[#111827]">
                {editingBatchId ? 'Edit Batch' : 'Create New Batch'}
              </h2>
              <button onClick={() => setShowBatchModal(false)} className="text-[#9CA3AF] hover:text-[#111827]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBatch} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#374151] mb-1">Batch Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Morning, Evening, Weekend"
                  value={batchForm.name}
                  onChange={(e) => setBatchForm({ ...batchForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#374151] mb-1">Course</label>
                <select
                  value={batchForm.course_id}
                  onChange={(e) => setBatchForm({ ...batchForm, course_id: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#374151] mb-1">Assign Trainer (Optional)</label>
                <select
                  value={batchForm.trainer_id}
                  onChange={(e) => setBatchForm({ ...batchForm, trainer_id: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                >
                  <option value="">Unassigned</option>
                  {trainers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#374151] mb-1">Timings</label>
                <input
                  type="text"
                  value={batchForm.timing}
                  onChange={(e) => setBatchForm({ ...batchForm, timing: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#F3F4F6]">
                <button
                  type="button"
                  onClick={() => setShowBatchModal(false)}
                  className="px-4 py-2 border border-[#D1D5DB] text-[#374151] font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#E52320] hover:bg-[#C51D1A] text-white font-bold rounded-xl shadow-sm"
                >
                  {editingBatchId ? 'Save Changes' : 'Create Batch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
