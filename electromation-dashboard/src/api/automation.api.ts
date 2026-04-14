/**
 * src/api/automation.api.ts
 *
 * HTTP client methods for the /api/v1/automations endpoints.
 */

import { api } from './client';
import type { Schedule } from './types';

interface CreateSchedulePayload {
  name: string;
  type: 'time' | 'sunrise' | 'sunset' | 'timer';
  is_one_off?: boolean;
  device_id?: string;
  actions: { device_id: string; feature_id: string; value: string }[];
  days_of_week: number[];
  time_of_day: string;
}

interface UpdateSchedulePayload {
  name?: string;
  type?: 'time' | 'sunrise' | 'sunset' | 'timer';
  is_one_off?: boolean;
  device_id?: string;
  actions?: { device_id: string; feature_id: string; value: string }[];
  days_of_week?: number[];
  time_of_day?: string;
}

export const automationApi = {
  getAll: () =>
    api.get<Schedule[]>('/automations'),

  getById: (id: string) =>
    api.get<Schedule>(`/automations/${id}`),

  create: (payload: CreateSchedulePayload) =>
    api.post<Schedule>('/automations', payload),

  update: (id: string, payload: UpdateSchedulePayload) =>
    api.patch<Schedule>(`/automations/${id}`, payload),

  toggle: (id: string, is_enabled: boolean) =>
    api.patch<Schedule>(`/automations/${id}/toggle`, { is_enabled }),

  delete: (id: string) =>
    api.delete<{ success: boolean }>(`/automations/${id}`),
};
