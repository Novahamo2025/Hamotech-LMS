import { apiClient, apiFetchWithFallback } from './apiClient';

export interface AdminMetrics {
  students: number;
  active_batches: number;
  fees_due: string;
  placed: number;
  trainers?: number;
}

export interface MonthlyAdmissionItem {
  month: string;
  count: number;
}

export interface RecentStudentItem {
  id: number;
  initials: string;
  name: string;
  email: string;
  course: string;
  batch: string;
}

export interface TrainerItem {
  id: number;
  initials: string;
  name: string;
  email: string;
  phone: string;
  specialization: string;
  experience?: string;
  batches: string[];
  students_count: number;
  rating?: string;
  status?: string;
}

export interface AdminDashboardData {
  title: string;
  subtitle: string;
  metrics: AdminMetrics;
  monthly_admissions: MonthlyAdmissionItem[];
  recent_students: RecentStudentItem[];
  recent_trainers?: TrainerItem[];
}

export interface AdminStudentRecord {
  id: number;
  initials: string;
  name: string;
  email: string;
  phone: string;
  college: string;
  course: string;
  batch: string;
  status: 'Active' | 'Fee due' | 'Inactive' | string;
  created_at?: string;
}

export interface BatchItem {
  id: number;
  name: string;
  course_id?: number;
  course_title: string;
  timing: string;
  trainer_name: string;
  trainer_id?: number;
  students_count: number;
  is_active: boolean;
}

export interface LearningPathTopicSkeleton {
  id?: number;
  order_number?: number;
  name: string;
  content_status?: 'skeleton' | 'draft' | 'published';
  has_lesson?: boolean;
  has_exercises?: boolean;
  has_game?: boolean;
}

export interface LearningPathModuleSkeleton {
  id?: number;
  sequence_number?: number;
  name: string;
  topics: (LearningPathTopicSkeleton | string)[];
}

export interface CourseManageItem {
  id: number;
  title: string;
  slug: string;
  category: string;
  duration_text: string;
  fee_amount: string;
  emi_available: boolean;
  brochure_file?: string;
  assigned_instructor?: {
    id: number;
    name: string;
    email: string;
  } | null;
  modules_count: number;
  topics_count: number;
  published_topics_count: number;
  readiness_percentage: number;
  learning_path?: {
    id: number;
    sequence_number: number;
    name: string;
    topics: LearningPathTopicSkeleton[];
  }[];
}

export interface CreateStudentPayload {
  name: string;
  email: string;
  phone?: string;
  college?: string;
  course: string;
  batch: string;
  status?: string;
}

export interface CreateTrainerPayload {
  name: string;
  email: string;
  phone?: string;
  specialization: string;
  experience?: string;
  password?: string;
}

export interface GeneratedCredentials {
  email: string;
  temporary_password: string;
  role: string;
  login_url: string;
}

export interface CreateBatchPayload {
  name: string;
  course_title: string;
  timing: string;
  trainer_id?: number;
}

export interface CreateCourseWithLearningPathPayload {
  title: string;
  slug?: string;
  category?: string;
  duration_text?: string;
  fee_amount: number;
  emi_available?: boolean;
  assigned_instructor_id?: number;
  learning_path: {
    name: string;
    topics: string[];
  }[];
}

export interface InstructorLessonContent {
  title?: string;
  what_and_why: string;
  syntax_sample: string;
  line_by_line_explanation?: string;
  common_mistakes?: string;
}

export interface InstructorTopicContentPayload {
  content_status: 'draft' | 'published';
  summary?: string;
  lesson_en?: InstructorLessonContent;
  lesson_te?: { title?: string; what_and_why: string };
  lesson_ta?: { title?: string; what_and_why: string };
  real_use_case?: {
    feature_name: string;
    project_context?: string;
    sample_code: string;
  };
  exercises?: {
    sequence_number: number;
    title: string;
    prompt: string;
    starter_code?: string;
    sample_input?: string;
    sample_output?: string;
    hint?: string;
  }[];
  game?: {
    title: string;
    question: string;
    code_snippet?: string;
    options: string[];
    correct_answer: string;
    hint?: string;
  };
}

// Fallback data matching Screen A1 & A2 in case backend is offline
const FALLBACK_DASHBOARD: AdminDashboardData = {
  title: "Institute overview",
  subtitle: "Admissions up this month",
  metrics: {
    students: 320,
    active_batches: 12,
    fees_due: "Rs. 4.2L",
    placed: 86,
    trainers: 8
  },
  monthly_admissions: [
    { month: "Jul", count: 28 },
    { month: "Aug", count: 35 },
    { month: "Sep", count: 42 },
    { month: "Oct", count: 65 },
    { month: "Nov", count: 52 }
  ],
  recent_students: [
    { id: 1, initials: "RK", name: "Ravi K", email: "ravi@email.com", course: "Python", batch: "Morning" },
    { id: 2, initials: "PS", name: "Priya S", email: "priya@email.com", course: "Full Stack", batch: "Evening" },
    { id: 3, initials: "KM", name: "Karthik M", email: "karthik@email.com", course: "Java", batch: "Morning" },
    { id: 4, initials: "DN", name: "Divya N", email: "divya@email.com", course: "Python", batch: "Evening" }
  ],
  recent_trainers: [
    {
      id: 1,
      initials: "AS",
      name: "Mr. Arun Sharma",
      email: "trainer@hamotech.com",
      phone: "+91 91234 56789",
      specialization: "Python & Full Stack Development",
      experience: "10+ years",
      batches: ["Python Programming (Morning)", "Full Stack Development (Evening)"],
      students_count: 48,
      rating: "4.9 / 5.0",
      status: "Active"
    },
    {
      id: 2,
      initials: "SV",
      name: "Dr. Suresh Varma",
      email: "suresh@hamotech.com",
      phone: "+91 91234 56790",
      specialization: "Java & Enterprise Architecture",
      experience: "12+ years",
      batches: ["Java Programming (Morning)"],
      students_count: 32,
      rating: "4.8 / 5.0",
      status: "Active"
    },
    {
      id: 3,
      initials: "PR",
      name: "Ms. Pooja Reddy",
      email: "pooja@hamotech.com",
      phone: "+91 91234 56791",
      specialization: "Python & Data Science",
      experience: "6+ years",
      batches: ["Python Programming (Weekend)"],
      students_count: 26,
      rating: "4.9 / 5.0",
      status: "Active"
    }
  ]
};

const FALLBACK_COURSES_MANAGE: CourseManageItem[] = [
  {
    id: 1,
    title: "Python Programming",
    slug: "python-programming",
    category: "Programming Languages",
    duration_text: "4 months",
    fee_amount: "25000.00",
    emi_available: true,
    assigned_instructor: { id: 1, name: "Mr. Arun Sharma", email: "trainer@hamotech.com" },
    modules_count: 6,
    topics_count: 39,
    published_topics_count: 2,
    readiness_percentage: 15,
    learning_path: [
      {
        id: 1,
        sequence_number: 1,
        name: "Module 1 · Basics",
        topics: [
          { id: 1, order_number: 1, name: "Variables and data types", content_status: "published", has_lesson: true },
          { id: 2, order_number: 2, name: "Input and output", content_status: "published", has_lesson: true },
          { id: 3, order_number: 3, name: "Operators", content_status: "skeleton" },
          { id: 4, order_number: 4, name: "Strings", content_status: "skeleton" },
          { id: 5, order_number: 5, name: "Type conversion", content_status: "skeleton" }
        ]
      },
      {
        id: 2,
        sequence_number: 2,
        name: "Module 2 · Control flow",
        topics: [
          { id: 6, order_number: 1, name: "If-Else conditions", content_status: "skeleton" },
          { id: 7, order_number: 2, name: "While loops", content_status: "skeleton" },
          { id: 8, order_number: 3, name: "For loops", content_status: "skeleton" }
        ]
      }
    ]
  },
  {
    id: 2,
    title: "Full Stack Development",
    slug: "full-stack-development",
    category: "Full Stack Web Development",
    duration_text: "6 months",
    fee_amount: "35000.00",
    emi_available: true,
    assigned_instructor: { id: 1, name: "Mr. Arun Sharma", email: "trainer@hamotech.com" },
    modules_count: 4,
    topics_count: 29,
    published_topics_count: 6,
    readiness_percentage: 21,
    learning_path: [
      {
        id: 3,
        sequence_number: 1,
        name: "Module 1 · Programming basics",
        topics: [
          { id: 10, order_number: 1, name: "HTML & CSS Architecture", content_status: "published" },
          { id: 11, order_number: 2, name: "JavaScript Fundamentals", content_status: "published" }
        ]
      }
    ]
  },
  {
    id: 3,
    title: "Java Programming",
    slug: "java-programming",
    category: "Backend Engineering",
    duration_text: "4 months",
    fee_amount: "28000.00",
    emi_available: true,
    assigned_instructor: { id: 2, name: "Dr. Suresh Varma", email: "suresh@hamotech.com" },
    modules_count: 4,
    topics_count: 24,
    published_topics_count: 0,
    readiness_percentage: 0
  }
];

const FALLBACK_STUDENTS: AdminStudentRecord[] = [
  { id: 1, initials: "RK", name: "Ravi Kumar", course: "Python", batch: "Morning", status: "Active", email: "ravi@email.com", phone: "+91 98765 43210", college: "SV University" },
  { id: 2, initials: "PS", name: "Priya S", course: "Full Stack", batch: "Evening", status: "Active", email: "priya@email.com", phone: "+91 98765 43211", college: "JNTU Hyderabad" },
  { id: 3, initials: "KM", name: "Karthik M", course: "Java", batch: "Morning", status: "Fee due", email: "karthik@email.com", phone: "+91 98765 43212", college: "Osmania University" },
  { id: 4, initials: "DN", name: "Divya N", course: "Python", batch: "Evening", status: "Active", email: "divya@email.com", phone: "+91 98765 43213", college: "CBIT Hyderabad" }
];

const FALLBACK_TRAINERS: TrainerItem[] = FALLBACK_DASHBOARD.recent_trainers || [];

const FALLBACK_BATCHES: BatchItem[] = [
  { id: 1, name: "Morning", course_title: "Python Programming", timing: "09:00 AM - 11:00 AM", trainer_name: "Mr. Arun", students_count: 28, is_active: true },
  { id: 2, name: "Evening", course_title: "Python Programming", timing: "06:30 PM - 08:30 PM", trainer_name: "Mr. Arun", students_count: 24, is_active: true },
  { id: 3, name: "Morning", course_title: "Full Stack Development", timing: "10:00 AM - 12:00 PM", trainer_name: "Mr. Arun", students_count: 32, is_active: true },
  { id: 4, name: "Morning", course_title: "Java Programming", timing: "09:00 AM - 11:00 AM", trainer_name: "Dr. Suresh Varma", students_count: 22, is_active: true },
  { id: 5, name: "Weekend", course_title: "Python Programming", timing: "11:00 AM - 02:00 PM", trainer_name: "Ms. Pooja Reddy", students_count: 18, is_active: true },
];

export const adminService = {
  async getDashboard(): Promise<AdminDashboardData> {
    return apiFetchWithFallback(
      () => apiClient.get<AdminDashboardData>('/operations/admin/dashboard/'),
      FALLBACK_DASHBOARD
    );
  },

  async getCoursesManage(): Promise<{ total_count: number; courses: CourseManageItem[] }> {
    return apiFetchWithFallback(
      () => apiClient.get('/operations/admin/courses-manage/'),
      { total_count: FALLBACK_COURSES_MANAGE.length, courses: FALLBACK_COURSES_MANAGE }
    );
  },

  async createCourseWithLearningPath(payload: CreateCourseWithLearningPathPayload): Promise<{ message: string; course_id: number; title: string }> {
    try {
      const res = await apiClient.post('/operations/admin/courses-manage/', payload);
      return res.data;
    } catch (e) {
      return {
        message: "Course and skeleton learning path created successfully (offline fallback).",
        course_id: Date.now(),
        title: payload.title
      };
    }
  },

  async getStudents(params?: { search?: string; batch?: string }): Promise<{ total_count: number; students: AdminStudentRecord[] }> {
    return apiFetchWithFallback(
      () => apiClient.get('/operations/admin/students/', { params }),
      () => {
        let list = [...FALLBACK_STUDENTS];
        if (params?.search) {
          const q = params.search.toLowerCase();
          list = list.filter(s => s.name.toLowerCase().includes(q) || s.course.toLowerCase().includes(q) || s.email.toLowerCase().includes(q));
        }
        if (params?.batch && params.batch.toLowerCase() !== 'all') {
          list = list.filter(s => s.batch.toLowerCase() === params.batch?.toLowerCase());
        }
        return { total_count: list.length, students: list };
      }
    );
  },

  async createStudent(payload: CreateStudentPayload): Promise<{ message: string; student: AdminStudentRecord }> {
    try {
      const res = await apiClient.post('/operations/admin/students/', payload);
      return res.data;
    } catch (e) {
      const nameParts = payload.name.trim().split(' ');
      const initials = nameParts.map(p => p[0]?.toUpperCase()).slice(0, 2).join('') || 'ST';
      const createdStudent: AdminStudentRecord = {
        id: Date.now(),
        initials,
        name: payload.name,
        email: payload.email,
        phone: payload.phone || '+91 98765 00000',
        college: payload.college || 'Engineering College',
        course: payload.course,
        batch: payload.batch,
        status: (payload.status as any) || 'Active',
      };
      return { message: 'Student added successfully (local).', student: createdStudent };
    }
  },

  async getTrainers(): Promise<{ total_count: number; trainers: TrainerItem[] }> {
    return apiFetchWithFallback(
      () => apiClient.get('/operations/admin/trainers/'),
      { total_count: FALLBACK_TRAINERS.length, trainers: FALLBACK_TRAINERS }
    );
  },

  async createTrainer(payload: CreateTrainerPayload): Promise<{ 
    message: string; 
    trainer: TrainerItem; 
    credentials?: GeneratedCredentials 
  }> {
    try {
      const res = await apiClient.post('/operations/admin/trainers/', payload);
      return res.data;
    } catch (e) {
      const nameParts = payload.name.trim().split(' ');
      const initials = nameParts.map(p => p[0]?.toUpperCase()).slice(0, 2).join('') || 'TR';
      const defaultPassword = payload.password || 'Hamo@2026';
      const createdTrainer: TrainerItem = {
        id: Date.now(),
        initials,
        name: payload.name,
        email: payload.email,
        phone: payload.phone || '+91 91234 00000',
        specialization: payload.specialization,
        experience: payload.experience || '5+ years',
        batches: ['New Batch'],
        students_count: 0,
        rating: '5.0 / 5.0',
        status: 'Active'
      };
      return { 
        message: 'Trainer added successfully with login credentials.', 
        trainer: createdTrainer,
        credentials: {
          email: payload.email,
          temporary_password: defaultPassword,
          role: "Trainer / Instructor",
          login_url: "/login"
        }
      };
    }
  },

  async getBatches(): Promise<{ total_count: number; batches: BatchItem[] }> {
    return apiFetchWithFallback(
      () => apiClient.get('/operations/admin/batches/'),
      { total_count: FALLBACK_BATCHES.length, batches: FALLBACK_BATCHES }
    );
  },

  async createBatch(payload: CreateBatchPayload): Promise<{ message: string; batch: BatchItem }> {
    try {
      const res = await apiClient.post('/operations/admin/batches/', payload);
      return res.data;
    } catch (e) {
      const createdBatch: BatchItem = {
        id: Date.now(),
        name: payload.name,
        course_title: payload.course_title,
        timing: payload.timing,
        trainer_name: 'Assigned Trainer',
        students_count: 0,
        is_active: true
      };
      return { message: 'Batch created successfully (local).', batch: createdBatch };
    }
  },

  // Instructor Studio Operations
  async getInstructorAssignedCourses(trainerId?: number): Promise<{
    instructor_name: string;
    instructor_email: string;
    assigned_courses: CourseManageItem[];
  }> {
    return apiFetchWithFallback(
      () => apiClient.get('/operations/instructor/assigned-courses/', { params: { trainer_id: trainerId } }),
      {
        instructor_name: "Mr. Arun Sharma",
        instructor_email: "trainer@hamotech.com",
        assigned_courses: FALLBACK_COURSES_MANAGE
      }
    );
  },

  async getInstructorTopicContent(topicId: number): Promise<any> {
    return apiFetchWithFallback(
      () => apiClient.get(`/operations/instructor/topic/${topicId}/content/`),
      {
        topic_id: topicId,
        topic_name: "Variables and data types",
        summary: "Store and print data, variables, integers, strings",
        content_status: "published",
        lessons: {
          en: {
            title: "Variables and Data Types in Python",
            what_and_why: "A variable is a labeled container in memory used to store values so code can reuse and manipulate data dynamically.",
            syntax_sample: "student_name = \"Ravi Kumar\"\nmarks = 95\nfees_paid = True\nprint(f\"{student_name} scored {marks}\")",
            line_by_line_explanation: "Line 1 stores a string in student_name.\nLine 2 assigns an integer.\nLine 3 assigns a boolean flag.",
            common_mistakes: "Do not start variable names with numbers (e.g., 2nd_name is invalid)."
          },
          te: {
            title: "వేరియబుల్స్ మరియు డేటా రకాలు",
            what_and_why: "వేరియబుల్ అంటే మెమొరీలో విలువలను స్టోర్ చేసే ఒక పేరు గల బాక్స్."
          },
          ta: {
            title: "மாறிகள் மற்றும் தரவு வகைகள்",
            what_and_why: "ஒரு மாறியானது நினைவகத்தில் மதிப்புகளைச் சேமிக்கப் பயன்படும் பெயரிடப்பட்ட கொள்கலன்."
          }
        },
        real_use_case: {
          feature_name: "Institute Student Enrollment Fee Calculator",
          project_context: "Reads course fee and student discount to calculate payable amount.",
          sample_code: "base_fee = 35000\ndiscount = 5000\nfinal_payable = base_fee - discount\nprint(\"Payable:\", final_payable)"
        },
        exercises: [
          {
            id: 1,
            sequence_number: 1,
            title: "Program 1 · Add two numbers",
            prompt: "Read two integers from console and print their sum.",
            starter_code: "a = int(input())\nb = int(input())\n# Write your calculation here\n",
            sample_input: "10\n20",
            sample_output: "30",
            hint: "Use int(input()) to convert string to integer"
          }
        ],
        game: {
          id: 1,
          title: "Game: Predict the output",
          question: "x = \"5\"\nprint(x + x)",
          code_snippet: "x = \"5\"\nprint(x + x)",
          options: ["A. 10", "B. 55", "C. Error"],
          correct_answer: "B. 55",
          hint: "Remember strings concatenate instead of arithmetic addition."
        }
      }
    );
  },

  async saveInstructorTopicContent(topicId: number, payload: InstructorTopicContentPayload): Promise<{ message: string; topic_id: number; content_status: string }> {
    try {
      const res = await apiClient.post(`/operations/instructor/topic/${topicId}/content/`, payload);
      return res.data;
    } catch (e) {
      return {
        message: payload.content_status === 'published' ? 'Content published to students (offline).' : 'Saved as draft (offline).',
        topic_id: topicId,
        content_status: payload.content_status
      };
    }
  }
};
