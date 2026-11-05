import { apiClient, apiFetchWithFallback } from './apiClient';
import { Course } from '../types';
import { MOCK_COURSES } from '../data/mockData';

export const courseService = {
  async getCourses(): Promise<Course[]> {
    return apiFetchWithFallback(
      () => apiClient.get<Course[]>('/courses'),
      MOCK_COURSES
    );
  },

  async getCourseById(courseId: string): Promise<Course | undefined> {
    return apiFetchWithFallback(
      () => apiClient.get<Course>(`/courses/${courseId}`),
      () => MOCK_COURSES.find((c) => c.id === courseId) || MOCK_COURSES[0]
    );
  },

  async enrollCourse(courseId: string): Promise<{ success: boolean; course: Course }> {
    return apiFetchWithFallback(
      () => apiClient.post(`/courses/${courseId}/enroll`),
      () => {
        const found = MOCK_COURSES.find((c) => c.id === courseId) || MOCK_COURSES[0];
        return { success: true, course: { ...found, isEnrolled: true } };
      }
    );
  }
};
