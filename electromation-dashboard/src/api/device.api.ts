/**
 * src/api/device.api.ts — Device endpoints + feature control
 */
import { api } from './client';
import type { Device } from './types';

export const deviceApi = {
  getAll: (roomId?: string) =>
    api.get<Device[]>(roomId ? `/devices?room_id=${roomId}` : '/devices'),

  getById: (id: string) =>
    api.get<Device>(`/devices/${id}`),

  create: (data: {
    name: string;
    type: string;
    brand?: string;
    room_id?: string;
    matter_node_id?: string;
    nickname?: string;
    icon?: string;
  }) => api.post<Device>('/devices', data),

  update: (id: string, data: {
    name?: string;
    nickname?: string;
    brand?: string;
    room_id?: string | null;
    icon?: string;
  }) => api.patch<Device>(`/devices/${id}`, data),

  delete: (id: string) =>
    api.delete<{ success: boolean }>(`/devices/${id}`),

  /**
   * Set a feature value — the universal control endpoint.
   * Value type depends on feature type:
   *   power:      "ON" | "OFF"
   *   brightness: number (0-100)
   *   color:      "#rrggbb"
   */
  setFeature: (deviceId: string, featureId: string, value: string | number) =>
    api.post<Device>(`/devices/${deviceId}/features/${featureId}/value`, { value }),
};
