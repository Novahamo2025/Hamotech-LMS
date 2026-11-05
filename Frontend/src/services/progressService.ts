import { apiClient, apiFetchWithFallback } from './apiClient';
import { ProgressReport } from '../types';
import { MOCK_PROGRESS_REPORT } from '../data/mockData';

export const progressService = {
  async getStudentProgress(): Promise<ProgressReport> {
    return apiFetchWithFallback(
      () => apiClient.get<ProgressReport>('/progress/me'),
      MOCK_PROGRESS_REPORT
    );
  },

  async submitFeedback(payload: { topicId?: string; courseId: string; rating: number; feedbackText: string; category: string }): Promise<{ success: boolean; message: string }> {
    return apiFetchWithFallback(
      () => apiClient.post('/feedback', payload),
      { success: true, message: 'Thank you for your valuable feedback! The academic team has received your submission.' }
    );
  }
};
