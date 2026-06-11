/**
 * api/notification.api.ts
 * Verbatim from web dashboard — no changes needed.
 */
import { api } from './client';
import type { Notification } from './types';

export const notificationApi = {
  getAll: () => api.get<Notification[]>('/notifications'),
  markRead: (id: string) => api.patch(`/notifications/${id}/read`, {}),
  markAllRead: () => api.patch('/notifications/mark-all-read', {}),
  delete: (id: string) => api.delete(`/notifications/${id}`),
  clearAll: () => api.delete('/notifications'),
};
