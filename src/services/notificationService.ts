import { apiClient, apiFetchWithFallback } from './apiClient';
import { NotificationItem } from '../types';
import { MOCK_NOTIFICATIONS } from '../data/mockData';

export const notificationService = {
  async getNotifications(): Promise<NotificationItem[]> {
    return apiFetchWithFallback(
      () => apiClient.get<NotificationItem[]>('/notifications'),
      MOCK_NOTIFICATIONS
    );
  },

  async markAsRead(id: string): Promise<{ success: boolean }> {
    return apiFetchWithFallback(
      () => apiClient.put(`/notifications/${id}/read`),
      () => {
        const item = MOCK_NOTIFICATIONS.find(n => n.id === id);
        if (item) item.read = true;
        return { success: true };
      }
    );
  }
};
