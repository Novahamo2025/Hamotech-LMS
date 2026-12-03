import { apiClient } from './apiClient';
import { Course } from '../types';
import { MOCK_COURSES } from '../data/mockData';

const THUMBNAILS: Record<string, string> = {
  '1': 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=600&q=80',
  '2': 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80',
  '3': 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80',
  '4': '/assets/courses/testing.jpg',
  'crs_py_101': 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=600&q=80',
};

function mapBackendCourse(raw: any): Course {
  const strId = String(raw.id ?? '1');
  const cat = String(raw.category || '').toLowerCase();
  const level: 'Beginner' | 'Intermediate' | 'Advanced' =
    raw.level || (cat.includes('advanced') ? 'Advanced' : cat.includes('intermediate') ? 'Intermediate' : 'Beginner');

  return {
    id: strId,
    code: raw.code || (raw.slug ? `HT-${raw.slug.replace(/-/g, '').toUpperCase().slice(0, 8)}` : `HT-CR-${strId}`),
    title: raw.title || 'Course Track',
    description: raw.description || 'Master step-by-step programming with real-world projects and assessments.',
    thumbnail: raw.thumbnail || THUMBNAILS[strId] || THUMBNAILS['1'],
    level,
    duration: raw.duration || raw.duration_text || '16 Weeks',
    duration_text: raw.duration_text,
    category: raw.category,
    trainer_name: raw.trainer_name,
    trainer_experience: raw.trainer_experience,
    assigned_instructor: raw.assigned_instructor,
    totalModules: raw.totalModules ?? raw.modules_count ?? 4,
    totalTopics: raw.totalTopics ?? (strId === '1' ? 10 : 12),
    enrolledCount: raw.enrolledCount ?? 350,
    rating: raw.rating ?? 4.9,
    isEnrolled: Boolean(raw.is_enrolled ?? raw.isEnrolled ?? false),
  };
}

export const courseService = {
  async getCourses(): Promise<Course[]> {
    try {
      const res = await apiClient.get<any[]>('/courses/');
      if (Array.isArray(res.data) && res.data.length > 0) {
        return res.data.map(mapBackendCourse);
      }
    } catch {
      // fallback
    }
    return MOCK_COURSES.filter((c) => c.id !== 'crs_py_101');
  },

  async getCourseById(courseId: string): Promise<Course | undefined> {
    try {
      const cleanId = String(courseId).replace(/\D/g, '') || courseId;
      const res = await apiClient.get<any>(`/courses/${cleanId}/`);
      if (res.data) {
        return mapBackendCourse(res.data);
      }
    } catch {
      // fallback
    }
    return MOCK_COURSES.find((c) => String(c.id) === String(courseId)) || MOCK_COURSES[0];
  },

  async enrollCourse(courseId: string): Promise<{ success: boolean; course?: Course }> {
    try {
      const cleanId = String(courseId).replace(/\D/g, '') || '1';
      await apiClient.post(`/courses/${cleanId}/enroll/`, {});
      return { success: true };
    } catch {
      return { success: false };
    }
  },

  async setTopicCompletion(
    topicPk: number | string,
    action: 'complete' | 'uncomplete' | 'toggle' = 'complete'
  ): Promise<boolean> {
    try {
      await apiClient.post(`/topics/${topicPk}/complete/`, { action });
      return true;
    } catch {
      return false;
    }
  },
};
