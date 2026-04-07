/**
 * api/notification.api.ts
 *
 * Client for the notification service.
 */

import { api } from './client';
import type { Notification } from './types';

export const notificationApi = {
  /**
   * Fetch all notifications for the current user.
   */
  getAll: () => api.get<Notification[]>('/notifications'),

  /**
   * Mark a single notification as read.
   */
  markRead: (id: string) => api.patch(`/notifications/${id}/read`, {}),

  /**
   * Mark all notifications as read.
   */
  markAllRead: () => api.patch('/notifications/mark-all-read', {}),

  /**
   * Delete a single notification.
   */
  delete: (id: string) => api.delete(`/notifications/${id}`),

  /**
   * Delete all notifications.
   */
  clearAll: () => api.delete('/notifications'),
};
