import { apiClient, apiFetchWithFallback } from './apiClient';
import { DoubtItem } from '../types';
import { MOCK_DOUBTS } from '../data/mockData';

export const doubtService = {
  async getDoubts(): Promise<DoubtItem[]> {
    return apiFetchWithFallback(
      () => apiClient.get<DoubtItem[]>('/doubts'),
      MOCK_DOUBTS
    );
  },

  async askDoubt(payload: { topicId: string; topicTitle: string; question: string; codeSnippet?: string }): Promise<DoubtItem> {
    return apiFetchWithFallback(
      () => apiClient.post<DoubtItem>('/doubts', payload),
      () => {
        const newDoubt: DoubtItem = {
          id: `dbt_${Date.now()}`,
          studentId: 'usr_std_101',
          studentName: 'Arun Kumar',
          topicId: payload.topicId,
          topicTitle: payload.topicTitle,
          question: payload.question,
          codeSnippet: payload.codeSnippet,
          status: 'OPEN',
          createdAt: new Date().toISOString(),
          replies: []
        };
        MOCK_DOUBTS.unshift(newDoubt);
        return newDoubt;
      }
    );
  },

  async replyDoubt(doubtId: string, message: string, authorName: string = 'Dr. Suresh Varma', authorRole: any = 'trainer'): Promise<DoubtItem> {
    return apiFetchWithFallback(
      () => apiClient.post<DoubtItem>(`/doubts/${doubtId}/reply`, { message }),
      () => {
        const doubt = MOCK_DOUBTS.find((d) => d.id === doubtId);
        if (doubt) {
          doubt.replies.push({
            id: `rep_${Date.now()}`,
            authorName,
            authorRole,
            message,
            createdAt: new Date().toISOString()
          });
          return doubt;
        }
        return MOCK_DOUBTS[0];
      }
    );
  },

  async reopenDoubt(doubtId: string): Promise<DoubtItem> {
    return apiFetchWithFallback(
      () => apiClient.put<DoubtItem>(`/doubts/${doubtId}/reopen`),
      () => {
        const doubt = MOCK_DOUBTS.find((d) => d.id === doubtId);
        if (doubt) {
          doubt.status = 'OPEN';
          return doubt;
        }
        return MOCK_DOUBTS[0];
      }
    );
  }
};
