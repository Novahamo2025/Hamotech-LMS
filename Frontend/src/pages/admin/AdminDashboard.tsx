import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  adminService,
  AdminDashboardData,
  AdminEnrollmentRecord,
  AdminStudentRecord,
  BatchItem,
  CourseManageItem,
  EnquiryItem,
  TrainerItem,
} from '../../services/adminService';
import {
  BookOpen,
  Calendar,
  Globe,
  GraduationCap,
  MessageSquareMore,
  Phone,
  TrendingUp,
  UserCheck,
  Users,
  Video,
} from 'lucide-react';
import { AdminCoursesTab } from './components/AdminCoursesTab';
import { AdminStudentsEnrollmentsTab } from './components/AdminStudentsEnrollmentsTab';
import { AdminTrainersBatchesTab } from './components/AdminTrainersBatchesTab';
import { AdminEnquiriesCMSTab } from './components/AdminEnquiriesCMSTab';

export type AdminTabKey =
  | 'overview'
  | 'courses'
  | 'students'
  | 'enrollments'
  | 'enquiries'
  | 'trainers'
  | 'batches'
  | 'events'
  | 'site-cms';

interface AdminDashboardProps {
  initialTab?: AdminTabKey;
}

const TAB_ROUTE_MAP: Record<AdminTabKey, string> = {
  overview: '/admin/dashboard',
  courses: '/admin/courses',
  students: '/admin/students',
  enrollments: '/admin/enrollments',
  enquiries: '/admin/enquiries',
  trainers: '/admin/trainers',
  batches: '/admin/batches',
  events: '/admin/events',
  'site-cms': '/admin/site-cms',
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ initialTab = 'overview' }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<AdminTabKey>(initialTab);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Live Backend Data
  const [dashboardData, setDashboardData] = useState<AdminDashboardData | null>(null);
  const [courses, setCourses] = useState<CourseManageItem[]>([]);
  const [students, setStudents] = useState<AdminStudentRecord[]>([]);
  const [enrollments, setEnrollments] = useState<AdminEnrollmentRecord[]>([]);
  const [trainers, setTrainers] = useState<TrainerItem[]>([]);
  const [batches, setBatches] = useState<BatchItem[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);

  // Convert Demo Request -> Student prefill
  const [prefillStudent, setPrefillStudent] = useState<{
    name: string;
    phone: string;
    course: string;
  } | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  }, []);

  const loadAllData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [dash, crRes, stRes, enrRes, trRes, btRes, enqRes] = await Promise.all([
        adminService.getDashboard(),
        adminService.getCoursesManage(),
        adminService.getStudents(),
        adminService.getEnrollments(),
        adminService.getTrainers(),
        adminService.getBatches(),
        adminService.getEnquiries(),
      ]);
      setDashboardData(dash);
      setCourses(crRes.courses || []);
      setStudents(stRes.students || []);
      setEnrollments(enrRes.enrollments || []);
      setTrainers(trRes.trainers || []);
      setBatches(btRes.batches || []);
      setEnquiries(enqRes.enquiries || []);
    } catch (err: any) {
      console.error('Error loading Hamotech LMS Admin Dashboard:', err);
      setLoadError(
        err?.response?.data?.detail ||
          'Unable to load admin data. Ensure the Django server is running and you are logged in as admin.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  const handleTabSwitch = (tab: AdminTabKey) => {
    setActiveTab(tab);
    navigate(TAB_ROUTE_MAP[tab]);
  };

  const handleConvertEnquiryToStudent = (enq: EnquiryItem) => {
    setPrefillStudent({
      name: enq.name,
      phone: enq.mobile,
      course: enq.course_interested,
    });
    handleTabSwitch('students');
    void adminService.updateEnquiry(enq.id, { status: 'converted' }).then(() => loadAllData());
  };

  const newEnquiriesCount = enquiries.filter((e) => e.status === 'new').length;

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Toast Notification */}
      {notification && (
        <div
          className={`p-4 rounded-xl text-xs font-semibold flex items-center justify-between shadow-md transition-all ${
            notification.type === 'success'
              ? 'bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46]'
              : 'bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B]'
          }`}
        >
          <span>{notification.message}</span>
          <button onClick={() => setNotification(null)} className="ml-4 opacity-70 hover:opacity-100">
            ✕
          </button>
        </div>
      )}

      {/* Error Banner */}
      {loadError && (
        <div className="p-4 rounded-xl text-xs font-semibold bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] flex items-center justify-between">
          <span>{loadError}</span>
          <button
            onClick={loadAllData}
            className="ml-4 px-3 py-1 bg-white border border-red-200 rounded-lg text-[#E52320] font-bold hover:bg-red-50"
          >
            Retry
          </button>
        </div>
      )}

      {/* TAB: OVERVIEW (Main Dashboard) */}
      {activeTab === 'overview' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="space-y-8"
        >
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-[#E52320] bg-[#FFF1F1] px-2.5 py-0.5 rounded-full border border-[#FEE2E2]">
                Super Admin Control Center
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mt-1.5">
                Hamotech LMS Admin Dashboard
              </h1>
              <p className="text-xs text-[#6B7280] mt-1">
                Full control over students, trainers, courses, enrollments, demo requests, and main website content.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => handleTabSwitch('courses')}
                className="px-3.5 py-2 bg-[#111827] hover:bg-black text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#E52320]" />
                Manage Courses
              </button>
              <button
                onClick={() => handleTabSwitch('enquiries')}
                className="px-3.5 py-2 bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5"
              >
                <MessageSquareMore className="w-3.5 h-3.5" />
                Demo Requests ({newEnquiriesCount} New)
              </button>
              <button
                onClick={() => handleTabSwitch('site-cms')}
                className="px-3.5 py-2 bg-white border border-[#D1D5DB] hover:border-[#9CA3AF] text-[#374151] text-xs font-bold rounded-xl transition flex items-center gap-1.5"
              >
                <Globe className="w-3.5 h-3.5 text-[#E52320]" />
                Edit Main Site
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 border-b border-[#E5E7EB] pb-2 text-xs font-bold overflow-x-auto">
            {[
              { key: 'overview' as AdminTabKey, label: 'Overview' },
              { key: 'courses' as AdminTabKey, label: `Courses (${courses.length})`, icon: BookOpen },
              { key: 'students' as AdminTabKey, label: `Students (${students.length})`, icon: Users },
              { key: 'enrollments' as AdminTabKey, label: `Enrollments (${enrollments.length})`, icon: UserCheck },
              {
                key: 'enquiries' as AdminTabKey,
                label: `Demo Requests (${enquiries.length})`,
                icon: MessageSquareMore,
                badge: newEnquiriesCount > 0 ? String(newEnquiriesCount) : undefined,
              },
              { key: 'trainers' as AdminTabKey, label: `Trainers (${trainers.length})`, icon: GraduationCap },
              { key: 'batches' as AdminTabKey, label: `Batches (${batches.length})`, icon: Calendar },
              { key: 'events' as AdminTabKey, label: 'Webinars & Workshops', icon: Video },
              { key: 'site-cms' as AdminTabKey, label: 'Main Site & CMS', icon: Globe },
            ].map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => handleTabSwitch(tab.key)}
                  className={`px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 shrink-0 ${
                    isSelected
                      ? 'bg-[#FFF1F1] text-[#E52320] border border-[#FEE2E2]'
                      : 'text-[#6B7280] hover:text-[#111827]'
                  }`}
                >
                  {Icon && <Icon className="w-3.5 h-3.5" />}
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-[#E52320] text-white">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {[
              { letter: 'S', label: 'Registered Students', value: loading ? '...' : String(dashboardData?.metrics.students ?? 0), tab: 'students' as AdminTabKey },
              { letter: 'E', label: 'Active Enrollments', value: loading ? '...' : String(dashboardData?.metrics.enrollments ?? 0), tab: 'enrollments' as AdminTabKey },
              { letter: 'C', label: 'Published Courses', value: loading ? '...' : String(dashboardData?.metrics.courses ?? 0), tab: 'courses' as AdminTabKey },
              { letter: 'D', label: 'New Demo Requests', value: loading ? '...' : String(dashboardData?.metrics.enquiries_new ?? 0), tab: 'enquiries' as AdminTabKey },
              { letter: 'T', label: 'Trainers', value: loading ? '...' : String(dashboardData?.metrics.trainers ?? 0), tab: 'trainers' as AdminTabKey },
              { letter: 'B', label: 'Active Batches', value: loading ? '...' : String(dashboardData?.metrics.active_batches ?? 0), tab: 'batches' as AdminTabKey },
              { letter: 'F', label: 'Fees Due', value: loading ? '...' : dashboardData?.metrics.fees_due ?? 'Rs. 0', tab: 'overview' as AdminTabKey },
              { letter: 'P', label: 'Placements', value: loading ? '...' : String(dashboardData?.metrics.placed ?? 0), tab: 'site-cms' as AdminTabKey },
            ].map((kpi, idx) => (
              <motion.button
                key={kpi.label}
                type="button"
                onClick={() => handleTabSwitch(kpi.tab)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -2 }}
                transition={{ duration: 0.25, delay: idx * 0.03 }}
                className="bg-white rounded-2xl p-5 border border-[#E5E7EB] shadow-sm hover:shadow-md hover:border-red-200 transition-all flex items-center gap-4 text-left"
              >
                <div className="w-11 h-11 rounded-xl bg-[#FFF1F1] text-[#E52320] font-extrabold text-base flex items-center justify-center border border-[#FEE2E2] shrink-0">
                  {kpi.letter}
                </div>
                <div>
                  <span className="text-[11px] text-[#6B7280] font-medium block mb-0.5">{kpi.label}</span>
                  <span className="text-xl font-black text-[#111827]">{kpi.value}</span>
                </div>
              </motion.button>
            ))}
          </div>

          {/* Lower Grids: Admissions + Recent Demo Enquiries + Recent Student Registrations */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Monthly Admissions */}
            <div className="bg-white rounded-3xl p-6 border border-[#E5E7EB] shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-[#111827]">Monthly Admissions</h2>
                  <p className="text-xs text-[#6B7280]">Student registrations (last 5 months)</p>
                </div>
                <span className="text-[11px] font-bold text-[#E52320] bg-[#FFF1F1] px-2 py-0.5 rounded-md border border-[#FEE2E2] flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" /> Live
                </span>
              </div>

              {(dashboardData?.monthly_admissions || []).length === 0 ? (
                <div className="h-44 flex items-center justify-center text-xs text-[#6B7280]">
                  No admission records yet.
                </div>
              ) : (
                <div className="h-44 flex items-end justify-between gap-3 pt-4 px-2 border-b border-[#F3F4F6]">
                  {(dashboardData?.monthly_admissions || []).map((item, idx, arr) => {
                    const maxCount = Math.max(...arr.map((a) => a.count), 1);
                    const heightPercent = item.count > 0 ? Math.max(Math.round((item.count / maxCount) * 100), 10) : 4;
                    const isPeak = item.count > 0 && item.count === maxCount;
                    return (
                      <div key={item.month} className="flex-1 h-full flex flex-col items-center justify-end gap-1.5">
                        <span className="text-[10px] font-bold text-[#6B7280]">{item.count}</span>
                        <motion.div
                          initial={{ scaleY: 0 }}
                          animate={{ scaleY: 1 }}
                          transition={{ duration: 0.45, delay: idx * 0.06 }}
                          style={{ height: `${heightPercent}%`, transformOrigin: 'bottom' }}
                          className={`w-full rounded-t-lg ${
                            isPeak ? 'bg-[#E52320]' : 'bg-[#FECACA]'
                          }`}
                        />
                        <span className="text-[11px] font-semibold text-[#4B5563] mt-1">{item.month}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Recent Student Registrations */}
            <div className="bg-white rounded-3xl p-6 border border-[#E5E7EB] shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-[#111827]">Recent Registrations</h2>
                  <p className="text-xs text-[#6B7280]">Latest student signups</p>
                </div>
                <button
                  onClick={() => handleTabSwitch('students')}
                  className="text-xs font-bold text-[#E52320] hover:underline"
                >
                  View all →
                </button>
              </div>

              {(dashboardData?.recent_students || []).length === 0 ? (
                <div className="py-10 text-center text-xs text-[#6B7280]">No students registered yet.</div>
              ) : (
                <div className="divide-y divide-[#F3F4F6]">
                  {(dashboardData?.recent_students || []).slice(0, 5).map((st) => (
                    <div key={st.id} className="py-3 flex items-center justify-between">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-[#FFF1F1] text-[#E52320] font-bold text-xs flex items-center justify-center border border-[#FEE2E2] shrink-0">
                          {st.initials}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-xs text-[#111827] truncate">{st.name}</p>
                          <p className="text-[11px] text-[#6B7280] truncate">
                            {st.course} {st.assigned_instructor_name ? `• 🎓 ${st.assigned_instructor_name}` : ''}
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] font-semibold text-[#4B5563] bg-[#F9FAFB] px-2 py-0.5 rounded border border-[#E5E7EB] shrink-0">
                        {st.batch}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Demo Requests */}
            <div className="bg-white rounded-3xl p-6 border border-[#E5E7EB] shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-[#111827]">Demo Requests</h2>
                  <p className="text-xs text-[#6B7280]">Recent enquiries to follow up</p>
                </div>
                <button
                  onClick={() => handleTabSwitch('enquiries')}
                  className="text-xs font-bold text-[#E52320] hover:underline"
                >
                  Follow up →
                </button>
              </div>

              {(dashboardData?.recent_enquiries || []).length === 0 ? (
                <div className="py-10 text-center text-xs text-[#6B7280]">
                  No demo requests yet.
                </div>
              ) : (
                <div className="divide-y divide-[#F3F4F6]">
                  {(dashboardData?.recent_enquiries || []).map((enq) => (
                    <div key={enq.id} className="py-3 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-bold text-xs text-[#111827] truncate">{enq.name}</p>
                        <p className="text-[11px] text-[#6B7280] truncate flex items-center gap-1">
                          <Phone className="w-3 h-3 text-[#E52320]" /> {enq.mobile} &bull; {enq.course_interested}
                        </p>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase shrink-0 ${
                          enq.status === 'new'
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : enq.status === 'converted'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {enq.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB: COURSES & SYLLABUS */}
      {activeTab === 'courses' && (
        <AdminCoursesTab
          courses={courses}
          trainers={trainers}
          onRefresh={loadAllData}
          onToast={showToast}
        />
      )}

      {/* TAB: STUDENTS & ENROLLMENTS */}
      {(activeTab === 'students' || activeTab === 'enrollments') && (
        <AdminStudentsEnrollmentsTab
          mode={activeTab}
          students={students}
          enrollments={enrollments}
          courses={courses}
          batches={batches}
          onRefresh={loadAllData}
          onToast={showToast}
          prefillStudent={prefillStudent}
          onClearPrefill={() => setPrefillStudent(null)}
        />
      )}

      {/* TAB: DEMO REQUESTS / ENQUIRIES, EVENTS & SITE CMS */}
      {(activeTab === 'enquiries' || activeTab === 'events' || activeTab === 'site-cms') && (
        <AdminEnquiriesCMSTab
          mode={activeTab}
          enquiries={enquiries}
          onRefresh={loadAllData}
          onToast={showToast}
          onConvertEnquiryToStudent={handleConvertEnquiryToStudent}
        />
      )}

      {/* TAB: TRAINERS & BATCHES */}
      {(activeTab === 'trainers' || activeTab === 'batches') && (
        <AdminTrainersBatchesTab
          mode={activeTab}
          trainers={trainers}
          batches={batches}
          courses={courses}
          onRefresh={loadAllData}
          onToast={showToast}
        />
      )}
    </div>
  );
};
