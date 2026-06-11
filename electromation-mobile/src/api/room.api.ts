/**
 * src/api/room.api.ts — Room endpoints
 * Verbatim from web dashboard — no changes needed.
 */
import { api } from './client';
import type { Room, Device } from './types';

export const roomApi = {
  getAll: () =>
    api.get<Room[]>('/rooms'),

  getById: (id: string) =>
    api.get<Room>(`/rooms/${id}`),

  create: (data: { name: string; icon?: string }) =>
    api.post<Room>('/rooms', data),

  update: (id: string, data: { name?: string; icon?: string }) =>
    api.patch<Room>(`/rooms/${id}`, data),

  delete: (id: string) =>
    api.delete<{ success: boolean }>(`/rooms/${id}`),

  getDevices: (id: string) =>
    api.get<Device[]>(`/rooms/${id}/devices`),
};
