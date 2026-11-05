import { apiClient, apiFetchWithFallback } from './apiClient';
import { VideoRecording, LanguageCode } from '../types';
import { MOCK_RECORDINGS } from '../data/mockData';

export const recordingService = {
  async getRecordings(filters?: { language?: LanguageCode; topicId?: string }): Promise<VideoRecording[]> {
    return apiFetchWithFallback(
      () => apiClient.get<VideoRecording[]>('/recordings', { params: filters }),
      () => {
        let list = [...MOCK_RECORDINGS];
        if (filters?.language) {
          list = list.filter((r) => r.language === filters.language);
        }
        if (filters?.topicId) {
          list = list.filter((r) => r.topicId === filters.topicId);
        }
        return list;
      }
    );
  }
};
