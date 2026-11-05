import { apiClient, apiFetchWithFallback } from './apiClient';
import { Module } from '../types';
import { MOCK_MODULES } from '../data/mockData';

export const moduleService = {
  /**
   * Fetches the complete module progression for a course.
   * Note: Module eligibility (AVAILABLE, IN_PROGRESS, PASSED, LOCKED) is strictly received from the backend.
   */
  async getModulesByCourse(courseId: string): Promise<Module[]> {
    return apiFetchWithFallback(
      () => apiClient.get<Module[]>(`/courses/${courseId}/modules`),
      MOCK_MODULES
    );
  },

  async getModuleById(moduleId: string): Promise<Module | undefined> {
    return apiFetchWithFallback(
      () => apiClient.get<Module>(`/modules/${moduleId}`),
      () => MOCK_MODULES.find((m) => m.id === moduleId) || MOCK_MODULES[1]
    );
  }
};
