import React, { useState } from 'react';
import {
  adminService,
  AdminEnrollmentRecord,
  AdminStudentRecord,
  BatchItem,
  CourseManageItem,
} from '../../../services/adminService';
import { Edit3, Eye, EyeOff, GraduationCap, KeyRound, Plus, Search, ShieldCheck, Trash2, UserCheck, Users, X } from 'lucide-react';

interface AdminStudentsEnrollmentsTabProps {
  mode: 'students' | 'enrollments';
  students: AdminStudentRecord[];
  enrollments: AdminEnrollmentRecord[];
  courses: CourseManageItem[];
  batches: BatchItem[];
  onRefresh: () => Promise<void>;
  onToast: (message: string, type?: 'success' | 'error') => void;
  prefillStudent?: { name: string; phone: string; course: string } | null;
  onClearPrefill?: () => void;
}

export const AdminStudentsEnrollmentsTab: React.FC<AdminStudentsEnrollmentsTabProps> = ({
  mode,
  students,
  enrollments,
  courses,
  batches,
  onRefresh,
  onToast,
  prefillStudent,
  onClearPrefill,
}) => {
  const [search, setSearch] = useState('');
  const [batchFilter, setBatchFilter] = useState('all');
  const [enrollStatusFilter, setEnrollStatusFilter] = useState('all');

  // Student Modal
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState<number | null>(null);
  const [studentModalError, setStudentModalError] = useState<string | null>(null);
  const [isSavingStudent, setIsSavingStudent] = useState(false);
  const [showEditStudentPwd, setShowEditStudentPwd] = useState(false);
  const [showEditAdminPwd, setShowEditAdminPwd] = useState(false);
  const [studentForm, setStudentForm] = useState({
    name: '',
    email: '',
    phone: '',
    college: '',
    student_id_code: '',
    password: '',
    admin_password: '',
    course_id: '' as string | number,
    batch_id: '' as string | number,
    is_active: true,
  });

  // Reset Password Modal State
  const [resetPwdStudent, setResetPwdStudent] = useState<AdminStudentRecord | null>(null);
  const [resetPwdForm, setResetPwdForm] = useState({
    newPassword: '',
    confirmPassword: '',
    adminPassword: '',
  });
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showAdminPwd, setShowAdminPwd] = useState(false);
  const [resetPwdError, setResetPwdError] = useState<string | null>(null);
  const [isResettingPwd, setIsResettingPwd] = useState(false);

  // Enrollment Modal
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [enrollForm, setEnrollForm] = useState({
    student_id: '' as string | number,
    course_id: '' as string | number,
    batch_id: '' as string | number,
    status: 'active',
  });

  // Open Add Student prefilled when converted from Demo Request
  React.useEffect(() => {
    if (prefillStudent) {
      const matchedCourse = courses.find((c) =>
        c.title.toLowerCase().includes(prefillStudent.course.toLowerCase())
      );
      setEditingStudentId(null);
      setStudentModalError(null);
      setStudentForm({
        name: prefillStudent.name,
        email: '',
        phone: prefillStudent.phone,
        college: '',
        student_id_code: '',
        password: '',
        admin_password: '',
        course_id: matchedCourse?.id || '',
        batch_id: '',
        is_active: true,
      });
      setShowStudentModal(true);
      onClearPrefill?.();
    }
  }, [prefillStudent, courses, onClearPrefill]);

  const openAddStudent = () => {
    setEditingStudentId(null);
    setStudentModalError(null);
    setShowEditStudentPwd(false);
    setShowEditAdminPwd(false);
    setStudentForm({
      name: '',
      email: '',
      phone: '',
      college: '',
      student_id_code: '',
      password: '',
      admin_password: '',
      course_id: courses[0]?.id || '',
      batch_id: '',
      is_active: true,
    });
    setShowStudentModal(true);
  };

  const openEditStudent = (st: AdminStudentRecord) => {
    setEditingStudentId(st.id);
    setStudentModalError(null);
    setShowEditStudentPwd(false);
    setShowEditAdminPwd(false);
    setStudentForm({
      name: st.name,
      email: st.email,
      phone: st.phone,
      college: st.college,
      student_id_code: st.student_id_code || '',
      password: '',
      admin_password: '',
      course_id: st.course_id || '',
      batch_id: st.batch_id || '',
      is_active: st.is_active ?? true,
    });
    setShowStudentModal(true);
  };

  const openResetPasswordModal = (st: AdminStudentRecord) => {
    setResetPwdStudent(st);
    setResetPwdForm({ newPassword: '', confirmPassword: '', adminPassword: '' });
    setResetPwdError(null);
    setShowNewPwd(false);
    setShowAdminPwd(false);
  };

  const formatResetError = (err: any, fallback: string): string => {
    const status = err?.response?.status;
    const rawDetail = err?.response?.data?.detail || err?.response?.data?.error || '';
    if (status === 404) {
      return 'Password reset endpoint not found on the API server (404). Please deploy the latest backend update and try again.';
    }
    if (
      status === 401 ||
      (status === 403 && typeof rawDetail === 'string' && rawDetail.toLowerCase().includes('permission'))
    ) {
      return 'Admin permission denied: your current session is signed in with a non-Admin account (for example, if you signed in as a Student or Trainer in another tab). Please sign out and sign in again as Admin.';
    }
    if (rawDetail) return rawDetail;
    if (status === 403) {
      return 'Admin authentication failed. Please verify your admin password or sign in again as Admin.';
    }
    return fallback;
  };

  const handleConfirmResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetPwdStudent) return;
    setResetPwdError(null);

    if (resetPwdForm.newPassword.length < 6) {
      setResetPwdError('New password must be at least 6 characters.');
      return;
    }
    if (resetPwdForm.newPassword !== resetPwdForm.confirmPassword) {
      setResetPwdError('New password and confirm password do not match.');
      return;
    }
    if (!resetPwdForm.adminPassword) {
      setResetPwdError('Please enter your admin password to authorize this reset.');
      return;
    }

    setIsResettingPwd(true);
    try {
      const res = await adminService.resetStudentPassword(resetPwdStudent.id, {
        new_password: resetPwdForm.newPassword,
        admin_password: resetPwdForm.adminPassword,
      });
      onToast(res.message || `Password changed for ${resetPwdStudent.name}.`);
      setResetPwdStudent(null);
    } catch (err: any) {
      setResetPwdError(formatResetError(err, 'Failed to reset student password.'));
    } finally {
      setIsResettingPwd(false);
    }
  };

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setStudentModalError(null);
    if (!studentForm.name.trim() || !studentForm.email.trim()) {
      const msg = 'Name and email are required.';
      setStudentModalError(msg);
      onToast(msg, 'error');
      return;
    }
    if (studentForm.password && studentForm.password.length < 6) {
      const msg = 'Student password must be at least 6 characters.';
      setStudentModalError(msg);
      onToast(msg, 'error');
      return;
    }
    if (editingStudentId && studentForm.password && !studentForm.admin_password) {
      const msg = 'Enter your admin password to confirm changing the student password.';
      setStudentModalError(msg);
      onToast(msg, 'error');
      return;
    }

    setIsSavingStudent(true);
    try {
      const payload = {
        name: studentForm.name.trim(),
        email: studentForm.email.trim(),
        phone: studentForm.phone.trim(),
        college: studentForm.college.trim(),
        student_id_code: studentForm.student_id_code.trim(),
        password: studentForm.password || undefined,
        ...(editingStudentId && studentForm.password ? { admin_password: studentForm.admin_password } : {}),
        course_id: studentForm.course_id ? Number(studentForm.course_id) : undefined,
        batch_id: studentForm.batch_id ? Number(studentForm.batch_id) : undefined,
        is_active: studentForm.is_active,
      };

      if (editingStudentId) {
        await adminService.updateStudent(editingStudentId, payload);
        onToast(
          studentForm.password
            ? `Student updated and password changed for ${studentForm.name.trim()}.`
            : 'Student updated successfully.'
        );
      } else {
        await adminService.createStudent(payload);
        onToast('Student added successfully.');
      }
      setShowStudentModal(false);
      await onRefresh();
    } catch (err: any) {
      const msg = formatResetError(err, 'Failed to save student.');
      setStudentModalError(msg);
      onToast(msg, 'error');
    } finally {
      setIsSavingStudent(false);
    }
  };

  const handleDeleteStudent = async (st: AdminStudentRecord) => {
    if (!window.confirm(`Remove student "${st.name}" (${st.email})?`)) return;
    try {
      await adminService.deleteStudent(st.id);
      onToast('Student removed.');
      await onRefresh();
    } catch {
      onToast('Failed to remove student.', 'error');
    }
  };

  const handleCreateEnrollment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enrollForm.student_id || !enrollForm.course_id) {
      onToast('Select both a student and a course.', 'error');
      return;
    }
    try {
      await adminService.createEnrollment({
        student_id: Number(enrollForm.student_id),
        course_id: Number(enrollForm.course_id),
        batch_id: enrollForm.batch_id ? Number(enrollForm.batch_id) : undefined,
        status: enrollForm.status,
      });
      setShowEnrollModal(false);
      onToast('Student enrolled successfully.');
      await onRefresh();
    } catch {
      onToast('Failed to enroll student.', 'error');
    }
  };

  const handleUpdateEnrollmentStatus = async (id: number, status: string) => {
    try {
      await adminService.updateEnrollment(id, { status });
      onToast('Enrollment status updated.');
      await onRefresh();
    } catch {
      onToast('Failed to update enrollment status.', 'error');
    }
  };

  const handleDeleteEnrollment = async (id: number) => {
    if (!window.confirm('Remove this enrollment record?')) return;
    try {
      await adminService.deleteEnrollment(id);
      onToast('Enrollment removed.');
      await onRefresh();
    } catch {
      onToast('Failed to remove enrollment.', 'error');
    }
  };

  const filteredStudents = students.filter((s) => {
    const q = search.toLowerCase();
    const matchesSearch =
      s.name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      s.phone.toLowerCase().includes(q) ||
      s.course.toLowerCase().includes(q);
    const matchesBatch = batchFilter === 'all' || s.batch.toLowerCase() === batchFilter.toLowerCase();
    return matchesSearch && matchesBatch;
  });

  const filteredEnrollments = enrollments.filter((enr) => {
    const q = search.toLowerCase();
    const matchesSearch =
      enr.student_name.toLowerCase().includes(q) ||
      enr.student_email.toLowerCase().includes(q) ||
      enr.course_title.toLowerCase().includes(q);
    const matchesStatus = enrollStatusFilter === 'all' || enr.status === enrollStatusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 bg-white rounded-3xl p-6 sm:p-8 border border-[#E5E7EB] shadow-sm">
      {mode === 'students' ? (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#111827] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#E52320]" />
                <span>Registered &amp; Enrolled Students ({students.length})</span>
              </h2>
              <p className="text-xs text-[#6B7280]">
                View all students who registered on the portal or were added by Admin.
              </p>
            </div>
            <button
              onClick={openAddStudent}
              className="px-4 py-2 bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Student
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-2.5" />
              <input
                type="text"
                placeholder="Search by name, email, phone, or course..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs focus:outline-none focus:border-[#E52320] focus:bg-white"
              />
            </div>
            <select
              value={batchFilter}
              onChange={(e) => setBatchFilter(e.target.value)}
              className="px-4 py-2 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs font-medium text-[#374151]"
            >
              <option value="all">All Batches</option>
              <option value="Morning">Morning</option>
              <option value="Evening">Evening</option>
              <option value="Weekend">Weekend</option>
              <option value="Unassigned">Unassigned</option>
            </select>
          </div>

          {filteredStudents.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#6B7280]">
              No matching students found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[760px]">
                <thead className="bg-[#F9FAFB] border-b border-[#E5E7EB] text-[#6B7280] uppercase text-[10px] tracking-wider font-bold">
                  <tr>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Phone, Gender &amp; Education</th>
                    <th className="py-3 px-4">Enrolled Course &amp; Instructor</th>
                    <th className="py-3 px-4">Learning Progress</th>
                    <th className="py-3 px-4">Registered</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3F4F6]">
                  {filteredStudents.map((st) => (
                    <tr key={st.id} className="hover:bg-[#F9FAFB] transition">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-[#FFF1F1] text-[#E52320] font-bold text-xs flex items-center justify-center border border-[#FEE2E2]">
                            {st.initials}
                          </div>
                          <div>
                            <p className="font-bold text-[#111827]">{st.name}</p>
                            <p className="text-[11px] text-[#6B7280]">{st.email}</p>
                            {st.student_id_code && (
                              <p className="text-[10px] text-gray-400 font-mono">{st.student_id_code}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-[#374151]">{st.phone || '—'}</p>
                        {(st.gender || st.education_level) && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {st.gender && (
                              <span className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-700 text-[10px] font-semibold">
                                {st.gender}
                              </span>
                            )}
                            {st.education_level && (
                              <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-semibold">
                                {st.education_level}
                              </span>
                            )}
                          </div>
                        )}
                        {st.college && (
                          <p className="text-[11px] text-[#6B7280] mt-0.5">{st.college}</p>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-[#111827]">{st.course}</span>
                            {st.enrolled_courses && st.enrolled_courses.length > 1 && (
                              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-red-100 text-[#E52320] border border-red-200">
                                +{st.enrolled_courses.length - 1} more
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#6B7280]">
                            Batch: {st.batch} {st.batch_timing ? `(${st.batch_timing})` : ''}
                          </p>
                          <div className="flex items-center gap-1.5 text-[11px] bg-red-50 text-gray-800 px-2 py-0.5 rounded-md border border-red-100 w-fit">
                            <GraduationCap className="w-3.5 h-3.5 text-[#E52320]" />
                            <span className="font-semibold">
                              {st.assigned_instructor_name || 'Not Assigned'}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        {(st.enrollments_count ?? 0) === 0 ? (
                          <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                            Registered · Not Enrolled
                          </span>
                        ) : (
                          <div className="space-y-1 min-w-[130px]">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-semibold text-gray-700">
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
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-[#6B7280]">{st.created_at || '—'}</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
                            st.status === 'Active'
                              ? 'bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]'
                              : st.status === 'Fee due'
                              ? 'bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]'
                              : 'bg-[#F3F4F6] text-[#4B5563]'
                          }`}
                        >
                          {st.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openResetPasswordModal(st)}
                          className="text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2.5 py-1 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                          title="Reset student password"
                        >
                          <KeyRound className="w-3.5 h-3.5" /> Reset Password
                        </button>
                        <button
                          onClick={() => openEditStudent(st)}
                          className="text-xs font-semibold text-[#111827] hover:text-[#E52320] inline-flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          onClick={() => handleDeleteStudent(st)}
                          className="text-xs font-semibold text-red-600 hover:underline inline-flex items-center gap-1 ml-2"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#111827] flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-[#E52320]" />
                <span>Course Enrollments ({enrollments.length})</span>
              </h2>
              <p className="text-xs text-[#6B7280]">
                Track every student enrollment, batch assignment, and status.
              </p>
            </div>
            <button
              onClick={() => {
                setEnrollForm({
                  student_id: students[0]?.id || '',
                  course_id: courses[0]?.id || '',
                  batch_id: '',
                  status: 'active',
                });
                setShowEnrollModal(true);
              }}
              className="px-4 py-2 bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Enroll Student
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-2.5" />
              <input
                type="text"
                placeholder="Search enrollments by student or course..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs"
              />
            </div>
            <select
              value={enrollStatusFilter}
              onChange={(e) => setEnrollStatusFilter(e.target.value)}
              className="px-4 py-2 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs font-medium text-[#374151]"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="dropped">Dropped</option>
            </select>
          </div>

          {filteredEnrollments.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#6B7280]">No enrollments found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[780px]">
                <thead className="bg-[#F9FAFB] border-b border-[#E5E7EB] text-[#6B7280] uppercase text-[10px] tracking-wider font-bold">
                  <tr>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Course</th>
                    <th className="py-3 px-4">Progress</th>
                    <th className="py-3 px-4">Assigned Instructor</th>
                    <th className="py-3 px-4">Batch</th>
                    <th className="py-3 px-4">Enrolled Date</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3F4F6]">
                  {filteredEnrollments.map((enr) => (
                    <tr key={enr.id} className="hover:bg-[#F9FAFB] transition">
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-[#111827]">{enr.student_name}</p>
                        <p className="text-[11px] text-[#6B7280]">{enr.student_email}</p>
                        {(enr.student_gender || enr.student_education) && (
                          <p className="text-[10px] text-blue-700 font-medium mt-0.5">
                            {[enr.student_gender, enr.student_education].filter(Boolean).join(' · ')}
                          </p>
                        )}
                        {enr.student_id_code && (
                          <p className="text-[10px] text-gray-400 font-mono">{enr.student_id_code}</p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#111827]">{enr.course_title}</td>
                      <td className="py-3.5 px-4">
                        <div className="space-y-1 min-w-[120px]">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-semibold text-gray-700">
                              {enr.completed_topics ?? 0} / {enr.total_topics ?? 0}
                            </span>
                            <span className="font-extrabold text-emerald-600">
                              {enr.progress_percentage ?? 0}%
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-emerald-500 rounded-full"
                              style={{ width: `${enr.progress_percentage ?? 0}%` }}
                            />
                          </div>
                          {enr.quiz_best_score !== null && enr.quiz_best_score !== undefined && (
                            <p className="text-[10px] text-indigo-700 font-semibold">
                              Quiz: {enr.quiz_best_score}%
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5 text-xs">
                          <GraduationCap className="w-3.5 h-3.5 text-[#E52320]" />
                          <span className="font-bold text-gray-900">{enr.assigned_instructor_name || 'Mr. Arun Kumar'}</span>
                        </div>
                        <p className="text-[10px] text-gray-400 font-mono">{enr.assigned_instructor_email || 'trainer@hamotech.com'}</p>
                      </td>
                      <td className="py-3.5 px-4 text-[#4B5563]">
                        {enr.batch_name} {enr.batch_timing ? `(${enr.batch_timing})` : ''}
                      </td>
                      <td className="py-3.5 px-4 text-[#6B7280]">{enr.enrolled_at}</td>
                      <td className="py-3.5 px-4">
                        <select
                          value={enr.status}
                          onChange={(e) => handleUpdateEnrollmentStatus(enr.id, e.target.value)}
                          className="px-2.5 py-1 bg-white border border-[#E5E7EB] rounded-lg text-xs font-bold text-[#111827]"
                        >
                          <option value="active">Active</option>
                          <option value="completed">Completed</option>
                          <option value="dropped">Dropped</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleDeleteEnrollment(enr.id)}
                          className="text-red-600 hover:bg-red-50 p-1.5 rounded-lg"
                          title="Remove enrollment"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* Add / Edit Student Modal */}
      {showStudentModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-xl space-y-6 relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-4">
              <h2 className="text-xl font-bold text-[#111827]">
                {editingStudentId ? 'Edit Student' : 'Add New Student'}
              </h2>
              <button onClick={() => setShowStudentModal(false)} className="text-[#9CA3AF] hover:text-[#111827]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStudent} className="space-y-4 text-xs">
              {studentModalError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                  {studentModalError}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#374151] mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={studentForm.name}
                    onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#374151] mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={studentForm.email}
                    onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#374151] mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={studentForm.phone}
                    onChange={(e) => setStudentForm({ ...studentForm, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#374151] mb-1">College / Institute</label>
                  <input
                    type="text"
                    value={studentForm.college}
                    onChange={(e) => setStudentForm({ ...studentForm, college: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#374151] mb-1">Enroll in Course</label>
                  <select
                    value={studentForm.course_id}
                    onChange={(e) => setStudentForm({ ...studentForm, course_id: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                  >
                    <option value="">No Enrollment Yet</option>
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#374151] mb-1">Assign Batch</label>
                  <select
                    value={studentForm.batch_id}
                    onChange={(e) => setStudentForm({ ...studentForm, batch_id: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                  >
                    <option value="">Default Batch</option>
                    {batches
                      .filter((b) => !studentForm.course_id || b.course_id === Number(studentForm.course_id))
                      .map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name} ({b.course_title})
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              {editingStudentId && (() => {
                const curSt = students.find((s) => s.id === editingStudentId);
                if (!curSt?.enrolled_courses || curSt.enrolled_courses.length === 0) return null;
                return (
                  <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <p className="font-extrabold text-xs text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
                        <GraduationCap className="w-4 h-4 text-[#E52320]" />
                        <span>Enrolled Courses &amp; Assigned Instructors ({curSt.enrolled_courses.length})</span>
                      </p>
                      <span className="text-[11px] text-gray-500 font-medium">Live Active Roster</span>
                    </div>
                    <div className="space-y-2">
                      {curSt.enrolled_courses.map((ec) => (
                        <div
                          key={ec.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white p-3 rounded-xl border border-gray-200 shadow-2xs"
                        >
                          <div>
                            <span className="font-bold text-xs text-gray-900">{ec.course_title}</span>
                            <span className="text-[11px] text-gray-500 ml-2">Batch: {ec.batch_name} {ec.batch_timing ? `(${ec.batch_timing})` : ''}</span>
                          </div>
                          <div className="flex items-center gap-1.5 bg-red-50 text-gray-800 px-2.5 py-1 rounded-lg border border-red-100 text-xs shrink-0">
                            <GraduationCap className="w-3.5 h-3.5 text-[#E52320]" />
                            <span className="font-bold">{ec.assigned_instructor?.name || 'Mr. Arun Kumar'}</span>
                            <span className="text-[10px] text-gray-400 font-mono ml-1">({ec.assigned_instructor?.email || 'trainer@hamotech.com'})</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              <div className="space-y-3">
                <div>
                  <label className="block font-semibold text-[#374151] mb-1">
                    {editingStudentId ? 'Reset Password (Optional)' : 'Login Password (Optional)'}
                  </label>
                  <div className="relative">
                    <input
                      type={showEditStudentPwd ? 'text' : 'password'}
                      autoComplete="new-password"
                      minLength={6}
                      placeholder="Leave blank to keep existing (min 6 characters)"
                      value={studentForm.password}
                      onChange={(e) => setStudentForm({ ...studentForm, password: e.target.value })}
                      className="w-full px-3.5 py-2.5 pr-10 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                    />
                    <button
                      type="button"
                      onClick={() => setShowEditStudentPwd((v) => !v)}
                      className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700"
                      aria-label="Toggle student password visibility"
                    >
                      {showEditStudentPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                {editingStudentId && studentForm.password && (
                  <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 space-y-1.5">
                    <label className="block font-bold text-xs text-amber-900">
                      Enter Admin Password to Confirm Reset *
                    </label>
                    <div className="relative">
                      <input
                        type={showEditAdminPwd ? 'text' : 'password'}
                        autoComplete="current-password"
                        required
                        placeholder="Your admin password"
                        value={studentForm.admin_password}
                        onChange={(e) => setStudentForm({ ...studentForm, admin_password: e.target.value })}
                        className="w-full px-3.5 py-2 pr-10 bg-white border border-amber-300 rounded-xl text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => setShowEditAdminPwd((v) => !v)}
                        className="absolute right-3 top-2 text-gray-400 hover:text-gray-700"
                        aria-label="Toggle edit admin password visibility"
                      >
                        {showEditAdminPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#F3F4F6]">
                <button
                  type="button"
                  onClick={() => setShowStudentModal(false)}
                  className="px-4 py-2 border border-[#D1D5DB] text-[#374151] font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingStudent}
                  className="px-5 py-2 bg-[#E52320] hover:bg-[#C51D1A] text-white font-bold rounded-xl shadow-sm disabled:opacity-50"
                >
                  {isSavingStudent ? 'Saving...' : editingStudentId ? 'Save Changes' : 'Save & Enroll'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Enroll Existing Student Modal */}
      {showEnrollModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-xl space-y-6 relative">
            <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-4">
              <h2 className="text-lg font-bold text-[#111827]">Enroll Student in Course</h2>
              <button onClick={() => setShowEnrollModal(false)} className="text-[#9CA3AF] hover:text-[#111827]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEnrollment} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#374151] mb-1">Student *</label>
                <select
                  required
                  value={enrollForm.student_id}
                  onChange={(e) => setEnrollForm({ ...enrollForm, student_id: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                >
                  <option value="">Select Student</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.email})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#374151] mb-1">Course *</label>
                <select
                  required
                  value={enrollForm.course_id}
                  onChange={(e) => setEnrollForm({ ...enrollForm, course_id: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                >
                  <option value="">Select Course</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#374151] mb-1">Batch (Optional)</label>
                <select
                  value={enrollForm.batch_id}
                  onChange={(e) => setEnrollForm({ ...enrollForm, batch_id: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                >
                  <option value="">Default Batch</option>
                  {batches
                    .filter((b) => !enrollForm.course_id || b.course_id === Number(enrollForm.course_id))
                    .map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.timing})
                      </option>
                    ))}
                </select>
              </div>
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#F3F4F6]">
                <button
                  type="button"
                  onClick={() => setShowEnrollModal(false)}
                  className="px-4 py-2 border border-[#D1D5DB] text-[#374151] font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#E52320] hover:bg-[#C51D1A] text-white font-bold rounded-xl shadow-sm"
                >
                  Confirm Enrollment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin Reset Student Password Modal */}
      {resetPwdStudent && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-7 shadow-xl space-y-5 relative">
            <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-50 text-amber-700 border border-amber-200">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#111827]">Reset Student Password</h2>
                  <p className="text-[11px] text-[#6B7280]">
                    {resetPwdStudent.name} ({resetPwdStudent.email})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setResetPwdStudent(null)}
                className="text-[#9CA3AF] hover:text-[#111827]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {resetPwdError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                {resetPwdError}
              </div>
            )}

            <form onSubmit={handleConfirmResetPassword} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#374151] mb-1">
                  New Password *
                </label>
                <div className="relative">
                  <input
                    type={showNewPwd ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={6}
                    placeholder="Enter new password (min 6 characters)"
                    value={resetPwdForm.newPassword}
                    onChange={(e) =>
                      setResetPwdForm({ ...resetPwdForm, newPassword: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 pr-10 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPwd((v) => !v)}
                    className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700"
                    aria-label="Toggle new password visibility"
                  >
                    {showNewPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#374151] mb-1">
                  Confirm New Password *
                </label>
                <input
                  type={showNewPwd ? 'text' : 'password'}
                  required
                  minLength={6}
                  placeholder="Re-enter new password"
                  value={resetPwdForm.confirmPassword}
                  onChange={(e) =>
                    setResetPwdForm({ ...resetPwdForm, confirmPassword: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl"
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                <label className="flex items-center gap-1.5 font-bold text-amber-900">
                  <ShieldCheck className="w-4 h-4 text-amber-700" />
                  <span>Admin Password (Required) *</span>
                </label>
                <p className="text-[11px] text-amber-800">
                  Enter your current Admin password to authorize changing this user&apos;s password.
                </p>
                <div className="relative">
                  <input
                    type={showAdminPwd ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    placeholder="Enter your Admin password"
                    value={resetPwdForm.adminPassword}
                    onChange={(e) =>
                      setResetPwdForm({ ...resetPwdForm, adminPassword: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 pr-10 bg-white border border-amber-300 rounded-xl"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAdminPwd((v) => !v)}
                    className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700"
                    aria-label="Toggle admin password visibility"
                  >
                    {showAdminPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#F3F4F6]">
                <button
                  type="button"
                  onClick={() => setResetPwdStudent(null)}
                  className="px-4 py-2 border border-[#D1D5DB] text-[#374151] font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isResettingPwd}
                  className="px-5 py-2 bg-[#E52320] hover:bg-[#C51D1A] text-white font-bold rounded-xl shadow-sm disabled:opacity-50"
                >
                  {isResettingPwd ? 'Changing Password...' : 'Change Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
