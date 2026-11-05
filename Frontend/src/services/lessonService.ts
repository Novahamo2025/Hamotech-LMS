import { apiClient, apiFetchWithFallback } from './apiClient';
import { TopicTutorial, LanguageCode } from '../types';
import { MOCK_TOPIC_TUTORIAL, MOCK_TOPIC_LOCALIZATIONS } from '../data/mockData';

export const lessonService = {
  async getTopicTutorial(topicId: string, language: LanguageCode = 'en'): Promise<TopicTutorial> {
    return apiFetchWithFallback(
      () => apiClient.get<TopicTutorial>(`/topics/${topicId}/tutorial?lang=${language}`),
      () => {
        const base = MOCK_TOPIC_TUTORIAL[topicId] || MOCK_TOPIC_TUTORIAL['top_11'];
        const localized = MOCK_TOPIC_LOCALIZATIONS[topicId]?.[language];
        
        if (localized) {
          return {
            ...base,
            language,
            content: {
              ...base.content,
              ...localized,
            }
          };
        }
        return {
          ...base,
          language,
        };
      }
    );
  },

  async completeTopic(topicId: string): Promise<{ success: boolean; nextTopicId?: string }> {
    return apiFetchWithFallback(
      () => apiClient.post(`/topics/${topicId}/complete`),
      { success: true, nextTopicId: 'top_12' }
    );
  }
};
