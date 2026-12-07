import { apiClient, apiFetchWithFallback } from './apiClient';

export interface AdminMetrics {
  students: number;
  trainers: number;
  courses: number;
  active_batches: number;
  enrollments: number;
  enquiries_new: number;
  enquiries_total: number;
  fees_due: string;
  placed: number;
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
  phone?: string;
  course: string;
  batch: string;
  batch_timing?: string;
  assigned_instructor_name?: string;
  created_at?: string;
}

export interface EnquiryItem {
  id: number;
  name: string;
  mobile: string;
  course_interested: string;
  message: string;
  status: 'new' | 'contacted' | 'converted' | 'closed' | string;
  follow_up_notes: string;
  created_at: string;
  updated_at?: string;
}

export interface TrainerItem {
  id: number;
  initials: string;
  name: string;
  email: string;
  login_id?: string;
  phone: string;
  specialization: string;
  experience?: string;
  batches: string[];
  students_count: number;
  rating?: string;
  status?: string;
  is_active?: boolean;
}

export interface AdminDashboardData {
  title: string;
  subtitle: string;
  metrics: AdminMetrics;
  monthly_admissions: MonthlyAdmissionItem[];
  recent_students: RecentStudentItem[];
  recent_trainers?: TrainerItem[];
  recent_enquiries?: EnquiryItem[];
}

export interface EnrolledCourseItem {
  id: number;
  enrollment_id?: number;
  course_title: string;
  course_slug?: string;
  batch_id?: number | null;
  batch_name: string;
  batch_timing?: string;
  status: string;
  enrolled_at: string;
  completed_topics?: number;
  total_topics?: number;
  progress_percentage?: number;
  quiz_best_score?: number | null;
  assigned_instructor?: {
    id?: number | null;
    name: string;
    email: string;
    phone?: string;
    specialization?: string;
  };
}

export interface AdminStudentRecord {
  id: number;
  initials: string;
  name: string;
  email: string;
  phone: string;
  gender?: string;
  education_level?: string;
  college: string;
  student_id_code?: string;
  course: string;
  course_id?: number | null;
  batch: string;
  batch_id?: number | null;
  batch_timing?: string;
  completed_topics?: number;
  total_topics?: number;
  progress_percentage?: number;
  quiz_best_score?: number | null;
  assigned_instructor_name?: string;
  assigned_instructor_email?: string;
  assigned_instructor?: {
    name: string;
    email: string;
  } | null;
  enrolled_courses?: EnrolledCourseItem[];
  status: 'Active' | 'Fee due' | 'Inactive' | string;
  is_active?: boolean;
  enrollments_count?: number;
  created_at?: string;
}

export interface AdminEnrollmentRecord {
  id: number;
  student_id: number;
  student_name: string;
  student_email: string;
  student_phone: string;
  student_gender?: string;
  student_education?: string;
  student_college?: string;
  student_id_code?: string;
  course_id: number;
  course_title: string;
  batch_id?: number | null;
  batch_name: string;
  batch_timing?: string;
  assigned_instructor_name?: string;
  assigned_instructor_email?: string;
  completed_topics?: number;
  total_topics?: number;
  progress_percentage?: number;
  quiz_best_score?: number | null;
  status: 'active' | 'completed' | 'dropped' | string;
  enrolled_at: string;
}

export interface EnrolledStudentInCourse {
  id: number;
  name: string;
  email: string;
  phone?: string;
  gender?: string;
  education_level?: string;
  college?: string;
  student_id_code?: string;
  batch_id?: number | null;
  batch_name: string;
  batch_timing?: string;
  status: string;
  enrolled_at: string;
  completed_topics?: number;
  total_topics?: number;
  progress_percentage?: number;
  quiz_best_score?: number | null;
  course_title?: string;
  course_id?: number;
}

export interface BatchItem {
  id: number;
  name: string;
  course_id?: number;
  course_title: string;
  timing: string;
  trainer_name: string;
  trainer_id?: number | null;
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
  description?: string;
  category: string;
  duration_text: string;
  fee_amount: string;
  emi_available: boolean;
  is_live_plus_recorded?: boolean;
  is_popular?: boolean;
  is_active?: boolean;
  icon_letter?: string;
  tools_learned?: string[];
  brochure_file?: string;
  trainer_name?: string;
  assigned_instructor?: {
    id: number;
    name: string;
    email: string;
  } | null;
  enrollments_count?: number;
  enrolled_students_count?: number;
  enrolled_students?: EnrolledStudentInCourse[];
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
  student_id_code?: string;
  password?: string;
  course_id?: number;
  course?: string;
  batch_id?: number;
  batch?: string;
}

export interface CreateTrainerPayload {
  name: string;
  email: string;
  login_id?: string;
  phone?: string;
  specialization: string;
  experience?: string;
  password?: string;
}

export interface GeneratedCredentials {
  email: string;
  login_id?: string;
  temporary_password: string;
  role: string;
  login_url: string;
}

export interface CreateBatchPayload {
  name: string;
  course_id?: number;
  course_title?: string;
  timing: string;
  trainer_id?: number;
}

export interface CourseSavePayload {
  title: string;
  slug?: string;
  description?: string;
  category?: string;
  duration_text?: string;
  fee_amount: number;
  emi_available?: boolean;
  is_live_plus_recorded?: boolean;
  is_popular?: boolean;
  is_active?: boolean;
  icon_letter?: string;
  tools_learned?: string[];
  assigned_instructor_id?: number | null;
  learning_path: {
    name: string;
    topics: string[];
  }[];
}

export interface SiteSettingsProfile {
  id?: number;
  company_name: string;
  tagline: string;
  badge_text: string;
  hero_title: string;
  hero_subtitle: string;
  students_trained: string;
  hiring_partners_count: string;
  placement_rate: string;
  years_experience: string;
  highest_package: string;
  companies_visited: string;
  hiring_partners_list: string[];
  address: string;
  phone: string;
  email: string;
  map_location_url: string;
  webinars_list?: any[];
  workshops_list?: any[];
}

export interface PlacementAdminItem {
  id: number;
  student_name: string;
  company: string;
  lpa_package: string;
  role: string;
  avatar_initials: string;
}

export interface EventEnrollmentItem {
  id: number;
  student_id?: number | null;
  event_type: 'webinar' | 'workshop';
  event_id: string;
  event_title: string;
  full_name: string;
  email: string;
  phone: string;
  enrolled_at: string;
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
  lesson_ms?: { title?: string; what_and_why: string };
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
  quiz_questions?: QuizQuestionDraft[];
}

export interface QuizQuestionDraft {
  id?: number;
  topic_id?: number | null;
  topic_name?: string | null;
  question_text: string;
  code_snippet?: string;
  options: string[];
  correct_index: number;
  explanation?: string;
  difficulty?: string;
}

export const adminService = {
  async getDashboard(): Promise<AdminDashboardData> {
    const res = await apiClient.get<AdminDashboardData>('/operations/admin/dashboard/');
    return res.data;
  },

  // Courses CRUD
  async getCoursesManage(): Promise<{ total_count: number; courses: CourseManageItem[] }> {
    const res = await apiClient.get('/operations/admin/courses-manage/');
    return res.data;
  },

  async createCourseWithLearningPath(
    payload: CourseSavePayload
  ): Promise<{ message: string; course_id: number; title: string; course: CourseManageItem }> {
    const res = await apiClient.post('/operations/admin/courses-manage/', payload);
    return res.data;
  },

  async updateCourse(
    courseId: number,
    payload: Partial<CourseSavePayload>
  ): Promise<{ message: string; course: CourseManageItem }> {
    const res = await apiClient.patch(`/operations/admin/courses-manage/${courseId}/`, payload);
    return res.data;
  },

  async deleteCourse(courseId: number): Promise<{ message: string }> {
    const res = await apiClient.delete(`/operations/admin/courses-manage/${courseId}/`);
    return res.data;
  },

  // Students CRUD
  async getStudents(params?: { search?: string; batch?: string }): Promise<{ total_count: number; students: AdminStudentRecord[] }> {
    const res = await apiClient.get('/operations/admin/students/', { params });
    return res.data;
  },

  async createStudent(payload: CreateStudentPayload): Promise<{ message: string; student: AdminStudentRecord }> {
    const res = await apiClient.post('/operations/admin/students/', payload);
    return res.data;
  },

  async updateStudent(
    studentId: number,
    payload: Partial<CreateStudentPayload> & { is_active?: boolean; admin_password?: string }
  ): Promise<{ message: string; student: AdminStudentRecord }> {
    const res = await apiClient.patch(`/operations/admin/students/${studentId}/`, payload);
    return res.data;
  },

  async resetStudentPassword(
    studentId: number,
    payload: { new_password: string; admin_password: string }
  ): Promise<{ message: string; student_id?: number }> {
    const res = await apiClient.post(`/operations/admin/students/${studentId}/reset-password/`, payload);
    return res.data;
  },

  async deleteStudent(studentId: number): Promise<{ message: string }> {
    const res = await apiClient.delete(`/operations/admin/students/${studentId}/`);
    return res.data;
  },

  // Enrollments CRUD
  async getEnrollments(params?: { course_id?: number; status?: string }): Promise<{ total_count: number; enrollments: AdminEnrollmentRecord[] }> {
    const res = await apiClient.get('/operations/admin/enrollments/', { params });
    return res.data;
  },

  async createEnrollment(payload: { student_id: number; course_id: number; batch_id?: number; status?: string }): Promise<{ message: string; enrollment: AdminEnrollmentRecord }> {
    const res = await apiClient.post('/operations/admin/enrollments/', payload);
    return res.data;
  },

  async updateEnrollment(enrollmentId: number, payload: { status?: string; batch_id?: number | null }): Promise<{ message: string }> {
    const res = await apiClient.patch(`/operations/admin/enrollments/${enrollmentId}/`, payload);
    return res.data;
  },

  async deleteEnrollment(enrollmentId: number): Promise<{ message: string }> {
    const res = await apiClient.delete(`/operations/admin/enrollments/${enrollmentId}/`);
    return res.data;
  },

  // Trainers CRUD
  async getTrainers(): Promise<{ total_count: number; trainers: TrainerItem[] }> {
    const res = await apiClient.get('/operations/admin/trainers/');
    return res.data;
  },

  async createTrainer(payload: CreateTrainerPayload): Promise<{
    message: string;
    trainer: TrainerItem;
    credentials?: GeneratedCredentials;
  }> {
    const res = await apiClient.post('/operations/admin/trainers/', payload);
    return res.data;
  },

  async updateTrainer(
    trainerId: number,
    payload: Partial<CreateTrainerPayload> & { is_active?: boolean; admin_password?: string }
  ): Promise<{ message: string; trainer: TrainerItem; credentials?: GeneratedCredentials }> {
    const res = await apiClient.patch(`/operations/admin/trainers/${trainerId}/`, payload);
    return res.data;
  },

  async deleteTrainer(trainerId: number): Promise<{ message: string }> {
    const res = await apiClient.delete(`/operations/admin/trainers/${trainerId}/`);
    return res.data;
  },

  // Batches CRUD
  async getBatches(): Promise<{ total_count: number; batches: BatchItem[] }> {
    const res = await apiClient.get('/operations/admin/batches/');
    return res.data;
  },

  async createBatch(payload: CreateBatchPayload): Promise<{ message: string; batch: BatchItem }> {
    const res = await apiClient.post('/operations/admin/batches/', payload);
    return res.data;
  },

  async updateBatch(batchId: number, payload: Partial<CreateBatchPayload> & { is_active?: boolean }): Promise<{ message: string }> {
    const res = await apiClient.patch(`/operations/admin/batches/${batchId}/`, payload);
    return res.data;
  },

  async deleteBatch(batchId: number): Promise<{ message: string }> {
    const res = await apiClient.delete(`/operations/admin/batches/${batchId}/`);
    return res.data;
  },

  // Demo Requests & Enquiries Follow-up
  async getEnquiries(params?: { status?: string; search?: string }): Promise<{ total_count: number; enquiries: EnquiryItem[] }> {
    const res = await apiClient.get('/operations/admin/enquiries/', { params });
    return res.data;
  },

  async updateEnquiry(enquiryId: number, payload: { status?: string; follow_up_notes?: string }): Promise<{ message: string; enquiry: EnquiryItem }> {
    const res = await apiClient.patch(`/operations/admin/enquiries/${enquiryId}/`, payload);
    return res.data;
  },

  async deleteEnquiry(enquiryId: number): Promise<{ message: string }> {
    const res = await apiClient.delete(`/operations/admin/enquiries/${enquiryId}/`);
    return res.data;
  },

  // Super Admin Website & Main Dashboard CMS
  async getSiteSettings(): Promise<SiteSettingsProfile> {
    const res = await apiClient.get('/operations/admin/site-settings/');
    return res.data;
  },

  async updateSiteSettings(payload: Partial<SiteSettingsProfile>): Promise<{ message: string; profile: SiteSettingsProfile }> {
    const res = await apiClient.put('/operations/admin/site-settings/', payload);
    return res.data;
  },

  async getStudentEvents(): Promise<{ webinars: any[]; workshops: any[]; enrolled_events?: string[] }> {
    try {
      const res = await apiClient.get('/operations/public/student-events/');
      return res.data;
    } catch (err) {
      console.warn('Failed to fetch public student events:', err);
      return { webinars: [], workshops: [], enrolled_events: [] };
    }
  },

  async enrollStudentEvent(payload: {
    event_type: 'webinar' | 'workshop';
    event_id: string;
    event_title: string;
    full_name: string;
    phone: string;
    email: string;
    password: string;
  }): Promise<{ message: string; enrollment: EventEnrollmentItem & { event_key: string } }> {
    const res = await apiClient.post('/operations/events/enroll/', payload);
    return res.data;
  },

  async getEventEnrollments(params?: {
    event_type?: 'webinar' | 'workshop';
    event_id?: string;
  }): Promise<{
    total_count: number;
    webinar_enrollments: EventEnrollmentItem[];
    workshop_enrollments: EventEnrollmentItem[];
    counts: Record<string, number>;
  }> {
    const res = await apiClient.get('/operations/admin/event-enrollments/', { params });
    return res.data;
  },

  async deleteEventEnrollment(enrollmentId: number): Promise<{ message: string }> {
    const res = await apiClient.delete(`/operations/admin/event-enrollments/${enrollmentId}/`);
    return res.data;
  },

  async getPlacements(): Promise<{ placements: PlacementAdminItem[] }> {
    const res = await apiClient.get('/operations/admin/placements/');
    return res.data;
  },

  async createPlacement(payload: Omit<PlacementAdminItem, 'id' | 'avatar_initials'> & { avatar_initials?: string }): Promise<{ message: string; placement: PlacementAdminItem }> {
    const res = await apiClient.post('/operations/admin/placements/', payload);
    return res.data;
  },

  async deletePlacement(placementId: number): Promise<{ message: string }> {
    const res = await apiClient.delete(`/operations/admin/placements/${placementId}/`);
    return res.data;
  },

  // Instructor Studio Operations
  async getInstructorAssignedCourses(trainerId?: number): Promise<{
    instructor_id?: number;
    instructor_name: string;
    instructor_email: string;
    instructor_phone?: string;
    instructor_specialization?: string;
    assigned_courses: CourseManageItem[];
    all_enrolled_students?: EnrolledStudentInCourse[];
    total_students_count?: number;
  }> {
    return apiFetchWithFallback(
      () => apiClient.get('/operations/instructor/assigned-courses/', { params: { trainer_id: trainerId } }),
      {
        instructor_name: 'Instructor',
        instructor_email: '',
        assigned_courses: [],
        all_enrolled_students: [],
        total_students_count: 0,
      }
    );
  },

  async getInstructorTopicContent(topicId: number): Promise<any> {
    const res = await apiClient.get(`/operations/instructor/topic/${topicId}/content/`);
    return res.data;
  },

  async saveInstructorTopicContent(
    topicId: number,
    payload: InstructorTopicContentPayload
  ): Promise<{ message: string; topic_id: number; content_status: string }> {
    const res = await apiClient.post(`/operations/instructor/topic/${topicId}/content/`, payload);
    return res.data;
  },

  async addInstructorModule(courseId: number, data: { name: string; sequence_number?: number; description?: string }): Promise<any> {
    const res = await apiClient.post(`/operations/instructor/courses/${courseId}/modules/`, data);
    return res.data;
  },

  async addInstructorTopic(moduleId: number, data: { name: string; order_number?: number; summary?: string; notes_text?: string; pdf_url?: string; content_status?: string; syntax_sample?: string }): Promise<any> {
    const res = await apiClient.post(`/operations/instructor/modules/${moduleId}/topics/`, data);
    return res.data;
  },

  async uploadTopicMaterial(topicId: number, data: { name?: string; summary?: string; notes_text?: string; pdf_url?: string; content_status?: string; syntax_sample?: string; file?: File }): Promise<any> {
    if (data.file) {
      const formData = new FormData();
      formData.append('pdf_file', data.file);
      if (data.name) formData.append('name', data.name);
      if (data.summary) formData.append('summary', data.summary);
      if (data.notes_text) formData.append('notes_text', data.notes_text);
      if (data.pdf_url) formData.append('pdf_url', data.pdf_url);
      if (data.content_status) formData.append('content_status', data.content_status);
      if (data.syntax_sample) formData.append('syntax_sample', data.syntax_sample);
      const res = await apiClient.post(`/operations/instructor/topics/${topicId}/upload-material/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return res.data;
    }
    const res = await apiClient.post(`/operations/instructor/topics/${topicId}/upload-material/`, data);
    return res.data;
  },

  async autoTranslateTopic(
    topicId: number,
    data?: {
      title?: string;
      what_and_why?: string;
      line_by_line_explanation?: string;
      common_mistakes?: string;
      syntax_sample?: string;
      persist?: boolean;
    }
  ): Promise<{
    message: string;
    topic_id: number;
    title: string;
    translations: {
      te: { title: string; what_and_why: string; line_by_line_explanation: string; common_mistakes: string };
      ta: { title: string; what_and_why: string; line_by_line_explanation: string; common_mistakes: string };
      ms: { title: string; what_and_why: string; line_by_line_explanation: string; common_mistakes: string };
    };
  }> {
    const res = await apiClient.post(`/operations/instructor/topics/${topicId}/auto-translate/`, data || {}, {
      timeout: 90000,
    });
    return res.data;
  },

  async deleteInstructorModule(moduleId: number): Promise<any> {
    const res = await apiClient.delete(`/operations/instructor/modules/${moduleId}/`);
    return res.data;
  },

  async deleteInstructorTopic(topicId: number): Promise<any> {
    const res = await apiClient.delete(`/operations/instructor/topics/${topicId}/`);
    return res.data;
  },

  // Document Curriculum Ingestion
  async parseCurriculumDocument(fileOrText: File | string): Promise<{ message: string; curriculum: ParsedCurriculum }> {
    if (typeof fileOrText === 'string') {
      const res = await apiClient.post('/operations/admin/courses-manage/parse-document/', { text: fileOrText });
      return res.data;
    }
    const formData = new FormData();
    formData.append('document', fileOrText);
    const res = await apiClient.post('/operations/admin/courses-manage/parse-document/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  async importCurriculum(payload: ImportCurriculumPayload): Promise<ImportCurriculumResponse> {
    const res = await apiClient.post('/operations/admin/courses-manage/import-curriculum/', payload);
    return res.data;
  },

  // Topic Content Matching & Enrichment
  async matchTopicsContent(courseId: number, fileOrText: File | string): Promise<MatchTopicsContentResponse> {
    if (typeof fileOrText === 'string') {
      const res = await apiClient.post(`/operations/admin/courses-manage/${courseId}/match-topics-content/`, { text: fileOrText });
      return res.data;
    }
    const formData = new FormData();
    formData.append('document', fileOrText);
    const res = await apiClient.post(`/operations/admin/courses-manage/${courseId}/match-topics-content/`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  async applyTopicsContent(
    courseId: number,
    updates: { topic_id: number; extracted_content: MatchedTopicExtractedContent }[]
  ): Promise<{ message: string; updated_topics_count: number; course_id: number; title: string }> {
    const res = await apiClient.post(`/operations/admin/courses-manage/${courseId}/apply-topics-content/`, { updates });
    return res.data;
  },

  // Module-Wise Content Dumping & Ingestion
  async matchModuleContent(moduleId: number, fileOrText: File | string): Promise<MatchModuleContentResponse> {
    if (typeof fileOrText === 'string') {
      const res = await apiClient.post(`/operations/admin/modules-manage/${moduleId}/match-content/`, { text: fileOrText });
      return res.data;
    }
    const formData = new FormData();
    formData.append('document', fileOrText);
    const res = await apiClient.post(`/operations/admin/modules-manage/${moduleId}/match-content/`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  async applyModuleContent(
    moduleId: number,
    updates: { topic_id?: number | null; topic_name?: string; order_number?: number; extracted_content: MatchedTopicExtractedContent }[]
  ): Promise<ApplyModuleContentResponse> {
    const res = await apiClient.post(`/operations/admin/modules-manage/${moduleId}/apply-content/`, { updates });
    return res.data;
  },

  async getInstructorModuleQuiz(moduleId: number | string): Promise<{
    module_id: number;
    module_number: number;
    module_name: string;
    title: string;
    total_questions: number;
    questions: QuizQuestionDraft[];
  }> {
    const res = await apiClient.get(`/operations/instructor/modules/${moduleId}/quiz/`);
    return res.data;
  },

  async saveInstructorModuleQuiz(
    moduleId: number | string,
    payload: { title?: string; questions: QuizQuestionDraft[] }
  ): Promise<{
    message: string;
    module_id: number;
    total_questions: number;
    questions: QuizQuestionDraft[];
  }> {
    const res = await apiClient.post(`/operations/instructor/modules/${moduleId}/quiz/`, payload);
    return res.data;
  },
};

export interface ModuleMatchedTopicItem {
  topic_id: number | null;
  module_id: number;
  order_number: number;
  order_display: string;
  topic_name: string;
  current_status: string;
  is_new_topic: boolean;
  matched: boolean;
  match_confidence: number;
  matched_section_title: string;
  extracted_content: MatchedTopicExtractedContent | null;
}

export interface MatchModuleContentResponse {
  course_id: number;
  course_title: string;
  module_id: number;
  module_number: number;
  module_name: string;
  filename: string;
  total_existing_topics: number;
  matched_topics_count: number;
  topics: ModuleMatchedTopicItem[];
  next_module: { id: number; sequence_number: number; name: string } | null;
  course_modules: { id: number; sequence_number: number; name: string; topics_count: number }[];
}

export interface ApplyModuleContentResponse {
  message: string;
  module_id: number;
  module_name: string;
  module_number: number;
  updated_topics_count: number;
  created_topics_count: number;
  total_module_topics: number;
  next_module: { id: number; sequence_number: number; name: string } | null;
}

export interface MatchedTopicExtractedContent {
  summary: string;
  what_and_why: string;
  syntax_sample: string;
  line_by_line_explanation: string;
  common_mistakes: string;
  code_examples: { title: string; code: string; explanation?: string }[];
  exercises: { title: string; prompt: string; starter_code?: string; sample_output?: string }[];
}

export interface MatchedTopicItem {
  topic_id: number;
  module_id: number;
  module_number: number;
  module_name: string;
  order_number: number;
  order_display: string;
  topic_name: string;
  current_status: string;
  matched: boolean;
  match_confidence: number;
  matched_section_title: string;
  extracted_content: MatchedTopicExtractedContent | null;
}

export interface MatchTopicsContentResponse {
  course_id: number;
  course_title: string;
  total_course_topics: number;
  matched_topics_count: number;
  filename: string;
  matched_topics: MatchedTopicItem[];
  available_topics: { id: number; order_display: string; name: string; module_name: string }[];
}


export interface ParsedCodeExample {
  title: string;
  code: string;
  explanation: string;
}

export interface ParsedExercise {
  title: string;
  prompt: string;
  starter_code: string;
  sample_output?: string;
}

export interface ParsedTopic {
  order_number: number;
  name: string;
  summary: string;
  content?: string;
  code_examples?: ParsedCodeExample[];
  exercises?: ParsedExercise[];
}

export interface ParsedModule {
  sequence_number: number;
  name: string;
  description: string;
  pass_mark?: number;
  topics: ParsedTopic[];
}

export interface ParsedCurriculum {
  course_title: string;
  category: string;
  description: string;
  duration_text?: string;
  fee_amount?: number;
  tools_learned: string[];
  modules: ParsedModule[];
  stats: {
    total_modules: number;
    total_topics: number;
    total_examples: number;
    filename?: string;
  };
}

export interface ImportCurriculumPayload {
  curriculum: ParsedCurriculum;
  course_id?: number | null;
  assigned_instructor_id?: number | null;
  publish_immediately?: boolean;
}

export interface ImportCurriculumResponse {
  message: string;
  course_id: number;
  title: string;
  slug: string;
  modules_count: number;
  topics_count: number;
  lessons_count: number;
  exercises_count: number;
}

