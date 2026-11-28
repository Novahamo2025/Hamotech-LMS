import { apiClient, apiFetchWithFallback } from './apiClient';
import { TopicTutorial, LanguageCode } from '../types';
import { MOCK_TOPIC_TUTORIAL, MOCK_TOPIC_LOCALIZATIONS } from '../data/mockData';

export const lessonService = {
  async getTopicTutorial(topicId: string, language: LanguageCode = 'en', courseId?: string): Promise<TopicTutorial> {
    const courseQuery = courseId ? `&course_id=${courseId}` : '';
    return apiFetchWithFallback(
      () => apiClient.get<TopicTutorial>(`/topics/${topicId}/tutorial?lang=${language}${courseQuery}`),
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

  async completeTopic(
    topicId: string,
    action: 'complete' | 'toggle' | 'uncomplete' = 'complete'
  ): Promise<{ success: boolean; nextTopicId?: string; isCompleted?: boolean }> {
    return apiFetchWithFallback(
      () =>
        apiClient.post<{ success: boolean; nextTopicId?: string; isCompleted?: boolean }>(
          `/topics/${topicId}/complete/`,
          { action }
        ),
      { success: true, nextTopicId: 'top_12', isCompleted: true }
    );
  }
};
