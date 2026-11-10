import React, { useEffect, useState } from 'react';
import { 
  adminService, 
  AdminDashboardData, 
  AdminStudentRecord, 
  TrainerItem, 
  BatchItem,
  CourseManageItem,
  GeneratedCredentials,
  CreateCourseWithLearningPathPayload
} from '../../services/adminService';
import { 
  Users, 
  Calendar, 
  CreditCard, 
  Award, 
  Plus, 
  Search, 
  Filter, 
  GraduationCap, 
  BookOpen, 
  CheckCircle, 
  AlertCircle, 
  ChevronRight,
  TrendingUp,
  Download,
  Mail,
  Phone,
  Key,
  Copy,
  Check,
  Layers,
  FileCode2,
  Trash2,
  X
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'students' | 'trainers' | 'courses' | 'batches'>('overview');
  
  // Data States
  const [dashboardData, setDashboardData] = useState<AdminDashboardData | null>(null);
  const [students, setStudents] = useState<AdminStudentRecord[]>([]);
  const [trainers, setTrainers] = useState<TrainerItem[]>([]);
  const [courses, setCourses] = useState<CourseManageItem[]>([]);
  const [batches, setBatches] = useState<BatchItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [studentSearch, setStudentSearch] = useState('');
  const [batchFilter, setBatchFilter] = useState('all');
  const [trainerSearch, setTrainerSearch] = useState('');
  const [courseSearch, setCourseSearch] = useState('');

  // Modals
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [showAddTrainerModal, setShowAddTrainerModal] = useState(false);
  const [showCreateBatchModal, setShowCreateBatchModal] = useState(false);
  const [showCreateCourseModal, setShowCreateCourseModal] = useState(false);

  // Generated Credentials Modal State
  const [generatedCredentials, setGeneratedCredentials] = useState<{
    name: string;
    email: string;
    password?: string;
    role: string;
    login_url: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  // Form States
  const [newStudent, setNewStudent] = useState({
    name: '',
    email: '',
    phone: '',
    college: '',
    course: 'Full Stack Development',
    batch: 'Morning',
    status: 'Active'
  });

  const [newTrainer, setNewTrainer] = useState({
    name: '',
    email: '',
    phone: '',
    specialization: 'Python & Full Stack Development',
    experience: '8+ years',
    password: ''
  });

  const [newBatch, setNewBatch] = useState({
    name: '',
    course_title: 'Full Stack Development',
    timing: '09:00 AM - 11:00 AM',
    trainer_name: 'Mr. Arun'
  });

  // Course & Learning Path Form
  const [newCourse, setNewCourse] = useState<{
    title: string;
    category: string;
    duration_text: string;
    fee_amount: number;
    emi_available: boolean;
    assigned_instructor_id?: number;
    learning_path: { name: string; topics: string[] }[];
  }>({
    title: '',
    category: 'Full Stack Web Development',
    duration_text: '6 months',
    fee_amount: 35000,
    emi_available: true,
    assigned_instructor_id: undefined,
    learning_path: [
      { name: 'Module 1 · Programming Basics', topics: ['Variables & Datatypes', 'Input and Output', 'Operators'] },
      { name: 'Module 2 · Web Architecture', topics: ['HTML & CSS Layouts', 'Responsive Flexbox & Grid', 'JavaScript DOM'] }
    ]
  });

  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [dash, stRes, trRes, btRes, crRes] = await Promise.all([
        adminService.getDashboard(),
        adminService.getStudents(),
        adminService.getTrainers(),
        adminService.getBatches(),
        adminService.getCoursesManage(),
      ]);
      setDashboardData(dash);
      setStudents(stRes.students);
      setTrainers(trRes.trainers);
      setBatches(btRes.batches);
      setCourses(crRes.courses);
    } catch (err) {
      console.error("Error loading admin data:", err);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudent.name || !newStudent.email) {
      showToast("Name and email are required.", "error");
      return;
    }

    try {
      const res = await adminService.createStudent(newStudent);
      setStudents([res.student, ...students]);
      setShowAddStudentModal(false);
      setNewStudent({
        name: '',
        email: '',
        phone: '',
        college: '',
        course: 'Full Stack Development',
        batch: 'Morning',
        status: 'Active'
      });
      showToast(res.message || "Student added successfully!");
      adminService.getDashboard().then(d => setDashboardData(d));
    } catch (err) {
      showToast("Failed to create student.", "error");
    }
  };

  const handleCreateTrainer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTrainer.name || !newTrainer.email) {
      showToast("Name and email are required.", "error");
      return;
    }

    const generatedPass = newTrainer.password || `Hamo@${Math.floor(1000 + Math.random() * 9000)}`;

    try {
      const res = await adminService.createTrainer({
        ...newTrainer,
        password: generatedPass
      });
      setTrainers([res.trainer, ...trainers]);
      setShowAddTrainerModal(false);

      // Display the credentials modal so Super Admin can copy
      setGeneratedCredentials({
        name: res.trainer.name,
        email: res.trainer.email,
        password: generatedPass,
        role: "Instructor / Trainer",
        login_url: "/login"
      });

      setNewTrainer({
        name: '',
        email: '',
        phone: '',
        specialization: 'Python & Full Stack Development',
        experience: '8+ years',
        password: ''
      });
      showToast("Instructor account created! Credentials generated below.");
    } catch (err) {
      showToast("Failed to add trainer.", "error");
    }
  };

  const handleCreateCourseWithSkeleton = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourse.title) {
      showToast("Course title is required.", "error");
      return;
    }

    try {
      const res = await adminService.createCourseWithLearningPath(newCourse);
      setShowCreateCourseModal(false);
      showToast(res.message || "Course and learning path outline created successfully!");
      // Reload courses
      adminService.getCoursesManage().then(r => setCourses(r.courses));
    } catch (err) {
      showToast("Failed to create course.", "error");
    }
  };

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBatch.name) {
      showToast("Batch name is required.", "error");
      return;
    }

    try {
      const res = await adminService.createBatch(newBatch);
      setBatches([...batches, res.batch]);
      setShowCreateBatchModal(false);
      setNewBatch({
        name: '',
        course_title: 'Full Stack Development',
        timing: '09:00 AM - 11:00 AM',
        trainer_name: 'Mr. Arun'
      });
      showToast(res.message || "Batch created successfully!");
    } catch (err) {
      showToast("Failed to create batch.", "error");
    }
  };

  const copyCredentialsToClipboard = () => {
    if (!generatedCredentials) return;
    const text = `HAMOTECH LMS - Instructor Credentials\nName: ${generatedCredentials.name}\nEmail/Username: ${generatedCredentials.email}\nTemporary Password: ${generatedCredentials.password}\nLogin Portal: ${window.location.origin}${generatedCredentials.login_url}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  // Learning Path Builder Helpers
  const addModuleToNewCourse = () => {
    const nextNum = newCourse.learning_path.length + 1;
    setNewCourse({
      ...newCourse,
      learning_path: [
        ...newCourse.learning_path,
        { name: `Module ${nextNum} · New Module`, topics: ['Topic 1', 'Topic 2'] }
      ]
    });
  };

  const addTopicToModule = (mIdx: number) => {
    const updated = [...newCourse.learning_path];
    updated[mIdx].topics.push(`Topic ${updated[mIdx].topics.length + 1}`);
    setNewCourse({ ...newCourse, learning_path: updated });
  };

  const removeTopicFromModule = (mIdx: number, tIdx: number) => {
    const updated = [...newCourse.learning_path];
    updated[mIdx].topics.splice(tIdx, 1);
    setNewCourse({ ...newCourse, learning_path: updated });
  };

  const removeModuleFromNewCourse = (mIdx: number) => {
    const updated = [...newCourse.learning_path];
    updated.splice(mIdx, 1);
    setNewCourse({ ...newCourse, learning_path: updated });
  };

  const filteredStudents = students.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
                          s.course.toLowerCase().includes(studentSearch.toLowerCase()) ||
                          s.email.toLowerCase().includes(studentSearch.toLowerCase());
    const matchesBatch = batchFilter === 'all' || s.batch.toLowerCase() === batchFilter.toLowerCase();
    return matchesSearch && matchesBatch;
  });

  const filteredTrainers = trainers.filter(t => 
    t.name.toLowerCase().includes(trainerSearch.toLowerCase()) ||
    t.specialization.toLowerCase().includes(trainerSearch.toLowerCase()) ||
    t.email.toLowerCase().includes(trainerSearch.toLowerCase())
  );

  const filteredCourses = courses.filter(c =>
    c.title.toLowerCase().includes(courseSearch.toLowerCase()) ||
    c.category.toLowerCase().includes(courseSearch.toLowerCase()) ||
    (c.assigned_instructor?.name || '').toLowerCase().includes(courseSearch.toLowerCase())
  );

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Toast Notification */}
      {notification && (
        <div className={`p-4 rounded-xl text-xs font-semibold flex items-center justify-between shadow-md transition-all ${
          notification.type === 'success' 
            ? 'bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46]' 
            : 'bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B]'
        }`}>
          <span>{notification.message}</span>
          <button onClick={() => setNotification(null)} className="ml-4 opacity-70 hover:opacity-100">✕</button>
        </div>
      )}

      {/* Screen A1 Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold text-[#E52320] bg-[#FFF1F1] px-2.5 py-0.5 rounded-full border border-[#FEE2E2]">
              Super Admin Control Center
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-[#111827] tracking-tight">
            Institute overview
          </h1>
          <p className="text-xs text-[#6B7280] mt-1">
            3-Way Communication Hub: Super Admin creates Learning Paths &amp; Credentials &bull; Instructors author granular content &bull; Students learn &amp; practice
          </p>
        </div>

        {/* Primary Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setShowCreateCourseModal(true)}
            className="px-4 py-2.5 bg-[#111827] hover:bg-black text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5"
          >
            <BookOpen className="w-4 h-4 text-[#E52320]" />
            Add course &amp; price
          </button>
          <button
            onClick={() => setShowAddStudentModal(true)}
            className="px-4 py-2.5 bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Add student
          </button>
          <button
            onClick={() => setShowAddTrainerModal(true)}
            className="px-4 py-2.5 bg-white border border-[#D1D5DB] hover:border-[#9CA3AF] text-[#374151] text-xs font-bold rounded-xl transition flex items-center gap-1.5"
          >
            <Key className="w-4 h-4 text-[#E52320]" />
            Add instructor &amp; credentials
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-[#E5E7EB] pb-2 text-xs font-bold overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-xl transition shrink-0 ${
            activeTab === 'overview'
              ? 'bg-[#FFF1F1] text-[#E52320] border border-[#FEE2E2]'
              : 'text-[#6B7280] hover:text-[#111827]'
          }`}
        >
          Overview (Screen A1)
        </button>
        <button
          onClick={() => setActiveTab('courses')}
          className={`px-4 py-2 rounded-xl transition flex items-center gap-1.5 shrink-0 ${
            activeTab === 'courses'
              ? 'bg-[#FFF1F1] text-[#E52320] border border-[#FEE2E2]'
              : 'text-[#6B7280] hover:text-[#111827]'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          Courses &amp; Pricing ({courses.length})
        </button>
        <button
          onClick={() => setActiveTab('students')}
          className={`px-4 py-2 rounded-xl transition flex items-center gap-1.5 shrink-0 ${
            activeTab === 'students'
              ? 'bg-[#FFF1F1] text-[#E52320] border border-[#FEE2E2]'
              : 'text-[#6B7280] hover:text-[#111827]'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          Students Directory ({students.length})
        </button>
        <button
          onClick={() => setActiveTab('trainers')}
          className={`px-4 py-2 rounded-xl transition flex items-center gap-1.5 shrink-0 ${
            activeTab === 'trainers'
              ? 'bg-[#FFF1F1] text-[#E52320] border border-[#FEE2E2]'
              : 'text-[#6B7280] hover:text-[#111827]'
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5" />
          Instructors &amp; Credentials ({trainers.length})
        </button>
        <button
          onClick={() => setActiveTab('batches')}
          className={`px-4 py-2 rounded-xl transition flex items-center gap-1.5 shrink-0 ${
            activeTab === 'batches'
              ? 'bg-[#FFF1F1] text-[#E52320] border border-[#FEE2E2]'
              : 'text-[#6B7280] hover:text-[#111827]'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          Batches ({batches.length})
        </button>
      </div>

      {/* TAB 1: OVERVIEW (Screen A1) */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* 4 Metric Cards matching Screen A1 */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#FFF1F1] text-[#E52320] font-extrabold text-lg flex items-center justify-center border border-[#FEE2E2] shrink-0">
                S
              </div>
              <div>
                <span className="text-xs text-[#6B7280] font-medium block mb-1">Students</span>
                <span className="text-2xl font-black text-[#111827]">
                  [{dashboardData?.metrics.students ?? 320}]
                </span>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#FFF1F1] text-[#E52320] font-extrabold text-lg flex items-center justify-center border border-[#FEE2E2] shrink-0">
                B
              </div>
              <div>
                <span className="text-xs text-[#6B7280] font-medium block mb-1">Active batches</span>
                <span className="text-2xl font-black text-[#111827]">
                  [{dashboardData?.metrics.active_batches ?? 12}]
                </span>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#FFF1F1] text-[#E52320] font-extrabold text-lg flex items-center justify-center border border-[#FEE2E2] shrink-0">
                F
              </div>
              <div>
                <span className="text-xs text-[#6B7280] font-medium block mb-1">Fees due</span>
                <span className="text-2xl font-black text-[#111827]">
                  [{dashboardData?.metrics.fees_due ?? "Rs. 4.2L"}]
                </span>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#FFF1F1] text-[#E52320] font-extrabold text-lg flex items-center justify-center border border-[#FEE2E2] shrink-0">
                P
              </div>
              <div>
                <span className="text-xs text-[#6B7280] font-medium block mb-1">Placed</span>
                <span className="text-2xl font-black text-[#111827]">
                  [{dashboardData?.metrics.placed ?? 86}]
                </span>
              </div>
            </div>
          </div>

          {/* 3-Way Tri-directional Overview Banner */}
          <div className="bg-gradient-to-r from-red-50 via-white to-pink-50 rounded-3xl p-6 border border-red-100 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-extrabold text-sm text-[#111827] flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#E52320]" />
                3-Way Institute Delegation Model Active
              </h3>
              <p className="text-xs text-[#4B5563]">
                Super Admin configures Learning Path skeletons &bull; Instructors log in to author live content &bull; Enrolled students study seamlessly.
              </p>
            </div>
            <button
              onClick={() => setActiveTab('courses')}
              className="px-4 py-2 bg-white border border-[#E52320] text-[#E52320] hover:bg-red-50 font-bold text-xs rounded-xl shadow-xs transition shrink-0"
            >
              View Learning Paths →
            </button>
          </div>

          {/* Two-Column Lower Section matching Screen A1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            {/* Monthly Admissions Bar Chart */}
            <div className="bg-white rounded-3xl p-8 border border-[#E5E7EB] shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-[#111827]">Monthly admissions</h2>
                  <p className="text-xs text-[#6B7280]">Admissions trend for recent months</p>
                </div>
                <span className="text-xs font-bold text-[#E52320] bg-[#FFF1F1] px-2.5 py-1 rounded-md border border-[#FEE2E2] flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5" /> +24% growth
                </span>
              </div>

              <div className="h-48 flex items-end justify-between gap-4 pt-6 px-4 border-b border-[#F3F4F6]">
                {(dashboardData?.monthly_admissions || [
                  { month: "Jul", count: 28 },
                  { month: "Aug", count: 35 },
                  { month: "Sep", count: 42 },
                  { month: "Oct", count: 65 },
                  { month: "Nov", count: 52 },
                ]).map((item, idx, arr) => {
                  const maxCount = Math.max(...arr.map(a => a.count));
                  const heightPercent = Math.round((item.count / maxCount) * 100);
                  const isPeak = item.count === maxCount;
                  return (
                    <div key={item.month} className="flex-1 flex flex-col items-center gap-2 group">
                      <span className="text-[10px] font-bold text-[#6B7280] opacity-0 group-hover:opacity-100 transition">
                        {item.count}
                      </span>
                      <div
                        style={{ height: `${heightPercent}%` }}
                        className={`w-full rounded-t-xl transition-all ${
                          isPeak
                            ? 'bg-[#E52320] shadow-sm'
                            : 'bg-[#FECACA] hover:bg-[#FCA5A5]'
                        }`}
                      />
                      <span className="text-xs font-semibold text-[#4B5563] mt-2">
                        {item.month}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent Students matching Screen A1 */}
            <div className="bg-white rounded-3xl p-8 border border-[#E5E7EB] shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-[#111827]">Recent students</h2>
                  <p className="text-xs text-[#6B7280]">Latest student admissions</p>
                </div>
                <button
                  onClick={() => setActiveTab('students')}
                  className="text-xs font-bold text-[#E52320] hover:underline"
                >
                  View all →
                </button>
              </div>

              <div className="divide-y divide-[#F3F4F6]">
                {(dashboardData?.recent_students || [
                  { id: 1, initials: "RK", name: "Ravi K", course: "Python", batch: "Morning" },
                  { id: 2, initials: "PS", name: "Priya S", course: "Full Stack", batch: "Evening" },
                  { id: 3, initials: "KM", name: "Karthik M", course: "Java", batch: "Morning" },
                ]).map((st) => (
                  <div key={st.id} className="py-3.5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#FFF1F1] text-[#E52320] font-bold text-xs flex items-center justify-center border border-[#FEE2E2]">
                        {st.initials}
                      </div>
                      <div>
                        <p className="font-bold text-sm text-[#111827]">{st.name}</p>
                        <p className="text-xs text-[#6B7280]">{st.course}</p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#4B5563] bg-[#F9FAFB] px-2.5 py-1 rounded-md border border-[#E5E7EB]">
                      {st.batch}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: COURSES & PRICING (Super Admin Learning Path Hub) */}
      {activeTab === 'courses' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#111827]">Courses, Pricing &amp; Learning Paths</h2>
              <p className="text-xs text-[#6B7280]">
                Super Admin sets Course Fees &amp; Outline Skeletons &bull; Instructors Author Granular Content
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative w-64">
                <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-3" />
                <input
                  type="text"
                  placeholder="Search courses..."
                  value={courseSearch}
                  onChange={(e) => setCourseSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-white border border-[#E5E7EB] rounded-xl text-xs focus:outline-none focus:border-[#E52320]"
                />
              </div>

              <button
                onClick={() => setShowCreateCourseModal(true)}
                className="px-4 py-2 bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Add course &amp; learning path
              </button>
            </div>
          </div>

          {/* Courses Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredCourses.map((c) => (
              <div key={c.id} className="bg-white rounded-3xl p-6 border border-[#E5E7EB] shadow-sm space-y-5">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="px-2.5 py-0.5 bg-[#FFF1F1] text-[#E52320] font-bold text-[10px] rounded-md border border-[#FEE2E2]">
                      {c.category} &bull; {c.duration_text}
                    </span>
                    <h3 className="font-extrabold text-lg text-[#111827] mt-1.5">{c.title}</h3>
                  </div>

                  <div className="text-right">
                    <span className="text-lg font-black text-[#111827]">Rs. {Number(c.fee_amount).toLocaleString('en-IN')}</span>
                    {c.emi_available && (
                      <span className="block text-[10px] font-bold text-emerald-600">EMI Available</span>
                    )}
                  </div>
                </div>

                {/* Assigned Instructor Glimpse */}
                <div className="p-3 bg-[#F9FAFB] rounded-xl border border-[#E5E7EB] flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[10px] text-[#6B7280] uppercase tracking-wider block font-bold">Assigned Instructor</span>
                    <span className="font-bold text-[#111827]">
                      {c.assigned_instructor ? c.assigned_instructor.name : "⚠️ No Instructor Assigned"}
                    </span>
                  </div>
                  {c.assigned_instructor && (
                    <span className="text-[11px] text-[#6B7280]">{c.assigned_instructor.email}</span>
                  )}
                </div>

                {/* Content Readiness Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#6B7280]">Instructor Content Readiness</span>
                    <span className="text-[#E52320]">{c.readiness_percentage}% Published</span>
                  </div>
                  <div className="w-full h-2 bg-[#F3F4F6] rounded-full overflow-hidden">
                    <div 
                      style={{ width: `${c.readiness_percentage}%` }}
                      className="h-full bg-[#E52320] rounded-full transition-all"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#6B7280]">
                    <span>{c.modules_count} Modules defined</span>
                    <span>{c.published_topics_count} of {c.topics_count} Topics published</span>
                  </div>
                </div>

                {/* Super Admin Learning Path Outline Preview */}
                <div className="pt-3 border-t border-[#F3F4F6] space-y-2">
                  <span className="text-[11px] font-bold text-[#374151] uppercase tracking-wider block">
                    Learning Path Skeleton
                  </span>
                  <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                    {(c.learning_path || []).map((mod, mIdx) => (
                      <div key={mod.id || mIdx} className="text-xs bg-[#F9FAFB] p-2 rounded-lg border border-gray-100 flex items-center justify-between">
                        <span className="font-semibold text-[#1F2937] truncate">{mod.name}</span>
                        <span className="text-[10px] bg-white px-2 py-0.5 rounded border border-gray-200 text-[#6B7280] shrink-0">
                          {mod.topics?.length || 0} topics
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: STUDENTS DIRECTORY (Screen A2) */}
      {activeTab === 'students' && (
        <div className="space-y-6 bg-white rounded-3xl p-8 border border-[#E5E7EB] shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#111827]">Students</h2>
              <p className="text-xs text-[#6B7280]">[{students.length}] registered students</p>
            </div>

            <button
              onClick={() => setShowAddStudentModal(true)}
              className="px-4 py-2 bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Add student
            </button>
          </div>

          {/* Filter Bar matching Screen A2 */}
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search by name, email or ID"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs focus:outline-none focus:border-[#E52320] focus:bg-white transition"
              />
            </div>

            <select
              value={batchFilter}
              onChange={(e) => setBatchFilter(e.target.value)}
              className="px-4 py-2 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs font-medium text-[#374151] focus:outline-none focus:border-[#E52320]"
            >
              <option value="all">All Batches</option>
              <option value="morning">Batch: Morning</option>
              <option value="evening">Batch: Evening</option>
              <option value="weekend">Batch: Weekend</option>
            </select>
          </div>

          {/* Student Table matching Screen A2 */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[700px]">
              <thead className="bg-[#F9FAFB] border-b border-[#E5E7EB] text-[#6B7280] uppercase text-[10px] tracking-wider font-bold">
                <tr>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Course</th>
                  <th className="py-3 px-4">Batch</th>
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
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#374151]">
                      {st.course}
                    </td>
                    <td className="py-3.5 px-4 text-[#4B5563]">
                      {st.batch}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
                        st.status === 'Active'
                          ? 'bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]'
                          : st.status === 'Fee due'
                          ? 'bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]'
                          : 'bg-[#F3F4F6] text-[#4B5563]'
                      }`}>
                        {st.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => showToast(`Managing student ${st.name}`)}
                        className="text-xs font-semibold text-[#E52320] hover:underline"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: INSTRUCTORS & CREDENTIALS */}
      {activeTab === 'trainers' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#111827]">Instructors Directory &amp; Credentials</h2>
              <p className="text-xs text-[#6B7280]">
                Super Admin creates trainer login credentials &bull; Instructors log in to author content for assigned courses
              </p>
            </div>

            <button
              onClick={() => setShowAddTrainerModal(true)}
              className="px-4 py-2 bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5 shrink-0"
            >
              <Key className="w-3.5 h-3.5" />
              Add instructor &amp; credentials
            </button>
          </div>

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
                      <p className="text-[11px] text-[#6B7280]">{tr.experience || "8+ years"}</p>
                    </div>
                  </div>

                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                    {tr.rating || "4.9 ★"}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-[#4B5563] pt-2 border-t border-[#F3F4F6]">
                  <p className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-[#9CA3AF]" /> {tr.email}
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-[#9CA3AF]" /> {tr.phone}
                  </p>
                </div>

                <div className="space-y-2 pt-2 border-t border-[#F3F4F6]">
                  <span className="text-[11px] font-bold uppercase text-[#6B7280] tracking-wider block">
                    Assigned Courses &amp; Batches
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {tr.batches?.map((b, idx) => (
                      <span key={idx} className="px-2.5 py-1 bg-[#F9FAFB] border border-[#E5E7EB] text-xs font-semibold text-[#374151] rounded-lg">
                        {b}
                      </span>
                    )) || <span className="text-xs text-[#9CA3AF]">None</span>}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#F3F4F6] flex items-center justify-between text-xs">
                  <span className="font-bold text-[#111827]">
                    {tr.students_count} Enrolled Learners
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setGeneratedCredentials({
                          name: tr.name,
                          email: tr.email,
                          password: "•••••••• (Pre-configured)",
                          role: "Trainer / Instructor",
                          login_url: "/login"
                        });
                      }}
                      className="font-bold text-xs text-[#4B5563] bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-100 flex items-center gap-1"
                    >
                      <Key className="w-3 h-3 text-[#E52320]" />
                      Credentials
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: BATCHES */}
      {activeTab === 'batches' && (
        <div className="space-y-6 bg-white rounded-3xl p-8 border border-[#E5E7EB] shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-[#111827]">Active Batches</h2>
              <p className="text-xs text-[#6B7280]">Course schedules and trainer allocations</p>
            </div>
            <button
              onClick={() => setShowCreateBatchModal(true)}
              className="px-4 py-2 bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Create batch
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {batches.map((b) => (
              <div key={b.id} className="p-6 rounded-2xl bg-[#F9FAFB] border border-[#E5E7EB] space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 bg-[#FFF1F1] text-[#E52320] text-xs font-bold rounded-lg border border-[#FEE2E2]">
                    {b.name}
                  </span>
                  <span className="text-xs text-emerald-600 font-bold">Active</span>
                </div>
                <div>
                  <h3 className="font-bold text-base text-[#111827]">{b.course_title}</h3>
                  <p className="text-xs text-[#6B7280] mt-1">{b.timing}</p>
                </div>
                <div className="pt-3 border-t border-[#E5E7EB] text-xs text-[#4B5563] flex items-center justify-between">
                  <span>Trainer: <strong>{b.trainer_name}</strong></span>
                  <span>{b.students_count} enrolled</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL 1: ADD STUDENT */}
      {showAddStudentModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-xl space-y-6 relative">
            <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-4">
              <h2 className="text-xl font-bold text-[#111827]">Add New Student</h2>
              <button onClick={() => setShowAddStudentModal(false)} className="text-[#9CA3AF] hover:text-[#111827]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateStudent} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#374151] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh G"
                  value={newStudent.name}
                  onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl focus:border-[#E52320] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#374151] mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. ramesh@email.com"
                  value={newStudent.email}
                  onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl focus:border-[#E52320] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#374151] mb-1">Phone Number</label>
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={newStudent.phone}
                    onChange={(e) => setNewStudent({ ...newStudent, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl focus:border-[#E52320] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#374151] mb-1">College</label>
                  <input
                    type="text"
                    placeholder="e.g. Osmania University"
                    value={newStudent.college}
                    onChange={(e) => setNewStudent({ ...newStudent, college: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl focus:border-[#E52320] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#374151] mb-1">Course</label>
                  <select
                    value={newStudent.course}
                    onChange={(e) => setNewStudent({ ...newStudent, course: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl focus:border-[#E52320] focus:outline-none"
                  >
                    {courses.map(c => (
                      <option key={c.id} value={c.title}>{c.title}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#374151] mb-1">Batch</label>
                  <select
                    value={newStudent.batch}
                    onChange={(e) => setNewStudent({ ...newStudent, batch: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl focus:border-[#E52320] focus:outline-none"
                  >
                    <option value="Morning">Morning (09:00 AM)</option>
                    <option value="Evening">Evening (06:30 PM)</option>
                    <option value="Weekend">Weekend (11:00 AM)</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#F3F4F6]">
                <button
                  type="button"
                  onClick={() => setShowAddStudentModal(false)}
                  className="px-4 py-2 border border-[#D1D5DB] text-[#374151] font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#E52320] hover:bg-[#C51D1A] text-white font-bold rounded-xl shadow-sm"
                >
                  Save &amp; Enroll
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD INSTRUCTOR & GENERATE CREDENTIALS */}
      {showAddTrainerModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-xl space-y-6 relative">
            <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-4">
              <div>
                <h2 className="text-xl font-bold text-[#111827]">Add Instructor &amp; Generate Credentials</h2>
                <p className="text-xs text-[#6B7280]">Credentials allow the instructor to log in and author course content</p>
              </div>
              <button onClick={() => setShowAddTrainerModal(false)} className="text-[#9CA3AF] hover:text-[#111827]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTrainer} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#374151] mb-1">Instructor Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Suresh Varma"
                  value={newTrainer.name}
                  onChange={(e) => setNewTrainer({ ...newTrainer, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl focus:border-[#E52320] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#374151] mb-1">Instructor Email Address (Login Username) *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. suresh@hamotech.com"
                  value={newTrainer.email}
                  onChange={(e) => setNewTrainer({ ...newTrainer, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl focus:border-[#E52320] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#374151] mb-1">Specialization</label>
                  <input
                    type="text"
                    placeholder="e.g. Python & Full Stack"
                    value={newTrainer.specialization}
                    onChange={(e) => setNewTrainer({ ...newTrainer, specialization: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl focus:border-[#E52320] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#374151] mb-1">Initial Password (Optional)</label>
                  <input
                    type="text"
                    placeholder="Default: Hamo@2026"
                    value={newTrainer.password}
                    onChange={(e) => setNewTrainer({ ...newTrainer, password: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl focus:border-[#E52320] focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#F3F4F6]">
                <button
                  type="button"
                  onClick={() => setShowAddTrainerModal(false)}
                  className="px-4 py-2 border border-[#D1D5DB] text-[#374151] font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#E52320] hover:bg-[#C51D1A] text-white font-bold rounded-xl shadow-sm flex items-center gap-1.5"
                >
                  <Key className="w-3.5 h-3.5" />
                  Generate Credentials
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* POPUP MODAL: CREDENTIALS GENERATED CARD */}
      {generatedCredentials && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl space-y-6 relative border border-emerald-200">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center mx-auto text-emerald-600">
                <CheckCircle className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-black text-[#111827]">Instructor Credentials Ready!</h3>
              <p className="text-xs text-[#6B7280]">
                Copy these credentials and share them with the instructor to log in to their assigned course content studio.
              </p>
            </div>

            <div className="p-4 bg-[#F9FAFB] rounded-2xl border border-gray-200 text-xs space-y-2.5 font-mono">
              <div>
                <span className="text-[10px] text-[#6B7280] font-sans font-bold block uppercase">Instructor Name</span>
                <span className="font-bold text-[#111827] text-sm">{generatedCredentials.name}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#6B7280] font-sans font-bold block uppercase">Login Email</span>
                <span className="font-bold text-[#E52320]">{generatedCredentials.email}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#6B7280] font-sans font-bold block uppercase">Password</span>
                <span className="font-bold text-[#111827]">{generatedCredentials.password}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#6B7280] font-sans font-bold block uppercase">Login Portal</span>
                <span className="text-blue-600">{window.location.origin}{generatedCredentials.login_url}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={copyCredentialsToClipboard}
                className="flex-1 py-3 bg-[#E52320] hover:bg-[#C51D1A] text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center justify-center gap-1.5"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? "Copied Credentials!" : "Copy Credentials"}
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

      {/* MODAL 3: CREATE COURSE & LEARNING PATH (Super Admin Outline Builder) */}
      {showCreateCourseModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-8 shadow-xl space-y-6 relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-4">
              <div>
                <h2 className="text-xl font-bold text-[#111827]">New Course &amp; Learning Path Outline</h2>
                <p className="text-xs text-[#6B7280]">
                  Define course price and module/topic skeleton &bull; Assigned instructor will author content
                </p>
              </div>
              <button onClick={() => setShowCreateCourseModal(false)} className="text-[#9CA3AF] hover:text-[#111827]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCourseWithSkeleton} className="space-y-5 text-xs">
              {/* Basic Info */}
              <div className="space-y-4 p-4 bg-[#F9FAFB] rounded-2xl border border-[#E5E7EB]">
                <span className="font-bold text-[#111827] block">1. Course Details &amp; Pricing</span>
                
                <div>
                  <label className="block font-semibold text-[#374151] mb-1">Course Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. MERN Stack Cloud Engineering"
                    value={newCourse.title}
                    onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E5E7EB] rounded-xl text-xs focus:border-[#E52320]"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-[#374151] mb-1">Duration</label>
                    <input
                      type="text"
                      value={newCourse.duration_text}
                      onChange={(e) => setNewCourse({ ...newCourse, duration_text: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#374151] mb-1">Course Fee (₹) *</label>
                    <input
                      type="number"
                      required
                      value={newCourse.fee_amount}
                      onChange={(e) => setNewCourse({ ...newCourse, fee_amount: Number(e.target.value) })}
                      className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#374151] mb-1">Assign Instructor</label>
                    <select
                      value={newCourse.assigned_instructor_id || ''}
                      onChange={(e) => setNewCourse({ ...newCourse, assigned_instructor_id: e.target.value ? Number(e.target.value) : undefined })}
                      className="w-full px-3 py-2 bg-white border border-[#E5E7EB] rounded-xl text-xs"
                    >
                      <option value="">Select Instructor</option>
                      {trainers.map(t => (
                        <option key={t.id} value={t.id}>{t.name} ({t.specialization})</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Dynamic Learning Path Skeleton Builder */}
              <div className="space-y-4 p-4 bg-[#FFF5F5] rounded-2xl border border-[#FEE2E2]">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-[#E52320] block">2. Learning Path Skeleton (Outline Only)</span>
                    <p className="text-[11px] text-[#6B7280]">
                      Add the module and topic titles. Granular tutorials and tests will be authored by the instructor.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addModuleToNewCourse}
                    className="px-3 py-1.5 bg-white border border-[#E52320] text-[#E52320] font-bold rounded-lg hover:bg-red-50 flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Module
                  </button>
                </div>

                <div className="space-y-3">
                  {newCourse.learning_path.map((mod, mIdx) => (
                    <div key={mIdx} className="bg-white p-3.5 rounded-xl border border-red-100 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={mod.name}
                          onChange={(e) => {
                            const updated = [...newCourse.learning_path];
                            updated[mIdx].name = e.target.value;
                            setNewCourse({ ...newCourse, learning_path: updated });
                          }}
                          className="font-bold text-xs text-[#111827] flex-1 px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => removeModuleFromNewCourse(mIdx)}
                          className="text-red-500 hover:text-red-700 p-1"
                          title="Remove Module"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Topics */}
                      <div className="space-y-1.5 pl-2">
                        {mod.topics.map((tName, tIdx) => (
                          <div key={tIdx} className="flex items-center gap-2">
                            <span className="text-[10px] text-gray-400">{mIdx + 1}.{tIdx + 1}</span>
                            <input
                              type="text"
                              value={tName}
                              onChange={(e) => {
                                const updated = [...newCourse.learning_path];
                                updated[mIdx].topics[tIdx] = e.target.value;
                                setNewCourse({ ...newCourse, learning_path: updated });
                              }}
                              className="text-xs px-2 py-1 bg-white border border-gray-200 rounded-lg flex-1"
                            />
                            <button
                              type="button"
                              onClick={() => removeTopicFromModule(mIdx, tIdx)}
                              className="text-gray-400 hover:text-red-500 text-[10px]"
                            >
                              ✕
                            </button>
                          </div>
                        ))}

                        <button
                          type="button"
                          onClick={() => addTopicToModule(mIdx)}
                          className="text-[11px] font-semibold text-[#E52320] hover:underline flex items-center gap-1 pt-1"
                        >
                          + Add Topic to this Module
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#F3F4F6]">
                <button
                  type="button"
                  onClick={() => setShowCreateCourseModal(false)}
                  className="px-4 py-2 border border-[#D1D5DB] text-[#374151] font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#E52320] hover:bg-[#C51D1A] text-white font-bold rounded-xl shadow-sm"
                >
                  Publish Course &amp; Learning Path
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: CREATE BATCH */}
      {showCreateBatchModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-xl space-y-6 relative">
            <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-4">
              <h2 className="text-xl font-bold text-[#111827]">Create New Batch</h2>
              <button onClick={() => setShowCreateBatchModal(false)} className="text-[#9CA3AF] hover:text-[#111827]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateBatch} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#374151] mb-1">Batch Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Morning, Evening, Fast Track"
                  value={newBatch.name}
                  onChange={(e) => setNewBatch({ ...newBatch, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl focus:border-[#E52320] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#374151] mb-1">Course</label>
                <select
                  value={newBatch.course_title}
                  onChange={(e) => setNewBatch({ ...newBatch, course_title: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl focus:border-[#E52320] focus:outline-none"
                >
                  {courses.map(c => (
                    <option key={c.id} value={c.title}>{c.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#374151] mb-1">Timings</label>
                <input
                  type="text"
                  placeholder="e.g. 09:00 AM - 11:00 AM"
                  value={newBatch.timing}
                  onChange={(e) => setNewBatch({ ...newBatch, timing: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl focus:border-[#E52320] focus:outline-none"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#F3F4F6]">
                <button
                  type="button"
                  onClick={() => setShowCreateBatchModal(false)}
                  className="px-4 py-2 border border-[#D1D5DB] text-[#374151] font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#E52320] hover:bg-[#C51D1A] text-white font-bold rounded-xl shadow-sm"
                >
                  Create Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
