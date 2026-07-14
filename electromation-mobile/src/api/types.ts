/**
 * src/api/types.ts
 *
 * Shared TypeScript types mirroring the electromation-server response shapes.
 * Ported verbatim from electromation-dashboard — no changes needed.
 */

// ─── Auth ──────────────────────────────────────────────────────────────────

export interface AuthUser {
  id: string;
  firstname: string;
  lastname: string | null;
  email: string;
  role: 'admin';
  language: string;
  birthdate: string | null;
  profile_picture: string | null;
  secondary_emails: string[];
  created_at: string;
  updated_at: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
}

export interface AuthResponse extends AuthUser, AuthTokens {}

export interface Session {
  id: string;
  scope: string;
  user_agent: string | null;
  expires_at: string;
  created_at: string;
  revoked: number;
}

// ─── Rooms ─────────────────────────────────────────────────────────────────

export interface Room {
  id: string;
  name: string;
  icon: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

// ─── Devices ───────────────────────────────────────────────────────────────

export type FeatureType = 'power' | 'brightness' | 'color' | 'speed' | 'position' | 'lock' | 'locked' | 'contact' | 'temperature' | 'humidity' | 'motion' | 'level' | 'color_temperature';

export interface DeviceFeature {
  id: string;
  device_id: string;
  name: string;
  category: string;
  type: FeatureType;
  min_value: number;
  max_value: number;
  step: number;
  unit: string | null;
  read_only: number;
  current_value: string | null;
  matter_cluster: string | null;
  endpoint_id: number;
  last_updated: string | null;
}

export type DeviceType = 'light' | 'fan' | 'tv' | 'router' | 'curtains' | 'lock' | 'sprinkler' | 'cctv' | 'switches' | 'sensor';

export interface Device {
  id: string;
  matter_node_id: string | null;
  name: string;
  nickname: string | null;
  type: DeviceType;
  brand: string | null;
  room_id: string | null;
  vendor_name: string | null;
  product_id: string | null;
  is_online: number;
  icon: string;
  created_at: string;
  updated_at: string;
  features: DeviceFeature[];
}

// ─── Notifications ─────────────────────────────────────────────────────────

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  category: 'security' | 'energy' | 'system' | 'device';
  icon: string;
  is_read: number;
  device_id?: string;
  endpoint_id?: number;
  created_at: string;
}

// ─── Schedules (Time-Based Automations) ────────────────────────────────────

export interface ScheduleAction {
  device_id: string;
  feature_id: string;
  value: string;
}

export interface Schedule {
  id: string;
  user_id: string;
  name: string;
  type: 'time' | 'sunrise' | 'sunset' | 'timer';
  is_one_off: number; // 1 | 0
  device_id?: string;
  device_name?: string;
  device_type?: string;
  device_icon?: string;
  actions: ScheduleAction[];
  feature_id?: string;
  value?: string;
  cron_expression: string;
  days_of_week: number[];
  time_of_day: string;
  is_enabled: number;
  last_fired_at: string | null;
  created_at: string;
  updated_at: string;
}

// ─── WebSocket event payloads ───────────────────────────────────────────────

export type WsEventType =
  | 'CONNECTED'
  | 'DEVICE_STATE_CHANGED'
  | 'DEVICE_FEATURE_UPDATED'
  | 'DEVICE_DELETED'
  | 'NEW_NOTIFICATION'
  | 'SCHEDULE_FIRED'
  | 'PING'
  | 'PONG'
  | 'ERROR';

export interface WsEvent {
  type: WsEventType;
  message?: string;
  is_online?: number;
  deviceId?: string;
  featureId?: string;
  value?: string;
  last_updated?: string;
  features?: DeviceFeature[];
  notification?: Notification;
  // Automation events
  scheduleId?: string;
  last_fired_at?: string;
  is_enabled?: number;
  deleted?: boolean;
}

// ─── Helper: get feature value by type ─────────────────────────────────────

export function getFeature(device: Device, type: FeatureType): DeviceFeature | undefined {
  return device.features.find(f => f.type === type);
}

export function getFeatureValue(device: Device, type: FeatureType, fallback = ''): string {
  return getFeature(device, type)?.current_value ?? fallback;
}

export function isPowerOn(device: Device): boolean {
  const power = getFeature(device, 'power');
  if (!power) return device.is_online === 1;
  return power.current_value === 'ON';
}
