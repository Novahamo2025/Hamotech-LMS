import { apiClient, apiFetchWithFallback } from './apiClient';
import { TopicLesson, createDefaultBlock } from '../types/lesson';

export const lessonContentService = {
  async getTopicLesson(topicId: number | string, courseId?: number | string, lang?: string): Promise<TopicLesson> {
    const params = new URLSearchParams();
    if (courseId) params.append('course_id', String(courseId));
    if (lang) params.append('lang', lang);
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiFetchWithFallback(
      () => apiClient.get<TopicLesson>(`/topics/${topicId}/lesson/${query}`),
      () => {
        // Fallback mock structure if backend is unreachable
        return {
          id: topicId,
          topic_id: topicId,
          module_id: 1,
          module_number: 1,
          module_name: 'Introduction to Python',
          order_number: 1,
          order_display: '1.1',
          name: 'What is Python?',
          lesson_title: '1.1 Introduction to Python & Architecture',
          content_status: 'published',
          content_blocks: [
            createDefaultBlock('heading'),
            createDefaultBlock('paragraph'),
            createDefaultBlock('note'),
            createDefaultBlock('code'),
            createDefaultBlock('table'),
            createDefaultBlock('practice'),
          ],
        } as TopicLesson;
      }
    );
  },

  async saveTopicLesson(topicId: number | string, data: Partial<TopicLesson>): Promise<TopicLesson> {
    const res = await apiClient.put<TopicLesson>(`/topics/${topicId}/lesson/`, data, { timeout: 60000 });
    return res.data;
  },

  async publishLesson(topicId: number | string, lessonTitle?: string, blocks?: any[]): Promise<TopicLesson> {
    const payload: Partial<TopicLesson> = {
      content_status: 'published',
    };
    if (lessonTitle) payload.lesson_title = lessonTitle;
    if (blocks) payload.content_blocks = blocks;
    const res = await apiClient.put<TopicLesson>(`/topics/${topicId}/lesson/`, payload, { timeout: 60000 });
    return res.data;
  },

  async saveDraftLesson(topicId: number | string, lessonTitle?: string, blocks?: any[]): Promise<TopicLesson> {
    const payload: Partial<TopicLesson> = {
      content_status: 'draft',
    };
    if (lessonTitle) payload.lesson_title = lessonTitle;
    if (blocks) payload.content_blocks = blocks;
    const res = await apiClient.put<TopicLesson>(`/topics/${topicId}/lesson/`, payload, { timeout: 60000 });
    return res.data;
  },

  async autoTranslateLesson(
    topicId: number | string,
    data?: {
      title?: string;
      lesson_title?: string;
      what_and_why?: string;
      line_by_line_explanation?: string;
      common_mistakes?: string;
      syntax_sample?: string;
      content_blocks?: any[];
      persist?: boolean;
    }
  ): Promise<any> {
    const res = await apiClient.post(`/topics/${topicId}/auto-translate/`, data || {}, { timeout: 90000 });
    return res.data;
  },
};
