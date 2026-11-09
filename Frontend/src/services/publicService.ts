import { apiClient, apiFetchWithFallback } from './apiClient';

export interface TrustStatItem {
  key: string;
  letter: string;
  label: string;
  value: string;
}

export interface PopularCourseItem {
  id: number;
  title: string;
  slug: string;
  duration: string;
  icon_letter: string;
  color?: string;
}

export interface HomePageData {
  brand: string;
  tagline: string;
  hero: {
    badge: string;
    title: string;
    subtitle: string;
  };
  trust_stats_items: TrustStatItem[];
  popular_courses: PopularCourseItem[];
}

export interface CourseDetailSyllabusItem {
  module_id: number;
  sequence_number: number;
  name: string;
  title: string;
  topic_count: number;
  topic_count_text: string;
}

export interface CourseDetailData {
  id: number;
  title: string;
  slug: string;
  duration_text: string;
  is_live_plus_recorded: boolean;
  description: string;
  fee_amount: string;
  emi_available: boolean;
  brochure_file: string;
  trainer_name: string;
  trainer_experience: string;
  tools_learned: string[];
  syllabus_summary: CourseDetailSyllabusItem[];
}

export interface PlacedAlumnus {
  id: number;
  name: string;
  company: string;
  package: string;
  role: string;
  initials: string;
}

export interface PlacementsPageData {
  title: string;
  stats: {
    placement_rate: string;
    highest_package: string;
    companies_visited: string;
  };
  recently_placed: PlacedAlumnus[];
  hiring_partners: string[];
}

export interface ContactPageData {
  title: string;
  address: string;
  phone: string;
  email: string;
  map_location_url: string;
  courses_options: { id: number; title: string; slug: string }[];
}

export interface EnquiryPayload {
  name: string;
  mobile: string;
  course_interested: string;
  message?: string;
}

// Fallbacks matching Screens W1-W4 in case backend is offline
const FALLBACK_HOME: HomePageData = {
  brand: "HAMOTECH IT Solutions",
  tagline: "Software Training and Coaching Institute",
  hero: {
    badge: "Software training and coaching",
    title: "Learn. Build. Get hired.",
    subtitle: "Live classes, real projects, mentor support and placement training."
  },
  trust_stats_items: [
    { key: "students", letter: "S", label: "Students trained", value: "[500+]" },
    { key: "partners", letter: "H", label: "Hiring partners", value: "[50+]" },
    { key: "rate", letter: "P", label: "Placement rate", value: "[90%]" },
    { key: "experience", letter: "Y", label: "Years of experience", value: "[8+]" }
  ],
  popular_courses: [
    { id: 2, title: "Full Stack Development", slug: "full-stack-development", duration: "6 months", icon_letter: "F" },
    { id: 1, title: "Python and Data Science", slug: "python-programming", duration: "4 months", icon_letter: "P" },
    { id: 3, title: "Java Programming", slug: "java-programming", duration: "4 months", icon_letter: "J" },
    { id: 4, title: "Software Testing", slug: "software-testing", duration: "3 months", icon_letter: "S" }
  ]
};

const FALLBACK_COURSE_DETAIL: CourseDetailData = {
  id: 2,
  title: "Full Stack Development",
  slug: "full-stack-development",
  duration_text: "6 months",
  is_live_plus_recorded: true,
  description: "HTML, CSS, JavaScript, Python, Django and databases with real projects.",
  fee_amount: "35000.00",
  emi_available: true,
  brochure_file: "/media/brochures/course-brochure.pdf",
  trainer_name: "[Trainer name]",
  trainer_experience: "[years] experience",
  tools_learned: ["Python", "Django", "HTML", "CSS", "JavaScript", "Git", "MySQL"],
  syllabus_summary: [
    { module_id: 1, sequence_number: 1, name: "Programming basics", title: "Module 1 · Programming basics", topic_count: 6, topic_count_text: "6 topics" },
    { module_id: 2, sequence_number: 2, name: "Web development", title: "Module 2 · Web development", topic_count: 8, topic_count_text: "8 topics" },
    { module_id: 3, sequence_number: 3, name: "Databases", title: "Module 3 · Databases", topic_count: 6, topic_count_text: "6 topics" },
    { module_id: 4, sequence_number: 4, name: "Django and projects", title: "Module 4 · Django and projects", topic_count: 9, topic_count_text: "9 topics" }
  ]
};

const FALLBACK_PLACEMENTS: PlacementsPageData = {
  title: "Placements that change careers",
  stats: {
    placement_rate: "90%",
    highest_package: "[Rs. LPA]",
    companies_visited: "[50+]"
  },
  recently_placed: [
    { id: 1, name: "Ravi Kumar", company: "[Company]", package: "[LPA]", role: "Python Developer", initials: "RK" },
    { id: 2, name: "Priya S", company: "[Company]", package: "[LPA]", role: "Software Engineer", initials: "PS" },
    { id: 3, name: "Karthik M", company: "[Company]", package: "[LPA]", role: "Full Stack Developer", initials: "KM" }
  ],
  hiring_partners: ["[Company 1]", "[Company 2]", "[Company 3]", "[Company 4]", "[Company 5]", "[Company 6]"]
};

const FALLBACK_CONTACT: ContactPageData = {
  title: "Talk to us",
  address: "[Address]",
  phone: "[Phone]",
  email: "[Email]",
  map_location_url: "https://maps.google.com",
  courses_options: [
    { id: 2, title: "Full Stack Development", slug: "full-stack-development" },
    { id: 1, title: "Python Programming", slug: "python-programming" },
    { id: 3, title: "Java Programming", slug: "java-programming" },
    { id: 4, title: "Software Testing", slug: "software-testing" }
  ]
};

export const publicService = {
  async getHomePage(): Promise<HomePageData> {
    return apiFetchWithFallback(
      () => apiClient.get<HomePageData>('/operations/public/home/'),
      FALLBACK_HOME
    );
  },

  async getCourseDetail(slug: string): Promise<CourseDetailData> {
    return apiFetchWithFallback(
      () => apiClient.get<CourseDetailData>(`/courses/${slug}/`),
      FALLBACK_COURSE_DETAIL
    );
  },

  async getPlacements(): Promise<PlacementsPageData> {
    return apiFetchWithFallback(
      () => apiClient.get<PlacementsPageData>('/operations/public/placements/'),
      FALLBACK_PLACEMENTS
    );
  },

  async getContactInfo(): Promise<ContactPageData> {
    return apiFetchWithFallback(
      () => apiClient.get<ContactPageData>('/operations/public/contact/'),
      FALLBACK_CONTACT
    );
  },

  async submitEnquiry(payload: EnquiryPayload): Promise<{ message: string; status: string }> {
    const res = await apiClient.post('/operations/public/contact/', payload);
    return res.data;
  }
};
