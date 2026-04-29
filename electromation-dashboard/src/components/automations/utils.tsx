import { Power, Lightbulb, Wind, Sun, Sunset, Clock, Layers } from 'lucide-react';
import type { DeviceFeature } from '../../api/types';

export const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function formatTime(time: string): string {
  if (!time || isNaN(parseInt(time[0]))) return time || 'Dynamic';
  const [h, m] = time.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12  = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}

export function triggerIcon(type: string) {
  switch (type) {
    case 'sunrise': return <Sun size={20} className="text-amber-500" />;
    case 'sunset':  return <Sunset size={20} className="text-orange-500" />;
    case 'timer':   return <Clock size={20} className="text-blue-500" />;
    default:        return <Clock size={20} className="text-gray-400" />;
  }
}

export function timeAgo(iso: string | null): string {
  if (!iso) return 'Never run';
  const diff = Date.now() - new Date(iso).getTime();
  const mins  = Math.floor(diff / 60_000);
  const hours = Math.floor(diff / 3_600_000);
  const days  = Math.floor(diff / 86_400_000);
  if (mins < 1)   return 'Just now';
  if (mins < 60)  return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

export function deviceIcon(type?: string) {
  if (type === 'routine') return <Layers size={16} />;
  if (type === 'light')   return <Lightbulb size={16} />;
  if (type === 'fan')     return <Wind size={16} />;
  return <Power size={16} />;
}

/** Human-readable summary of a feature value */
export function formatActionValue(type: string, value: string): string {
  if (type === 'brightness') return `${value}%`;
  if (type === 'color')      return value;
  return value;
}

/** Returns the sensible default value for a feature type */
export function defaultValue(feature: DeviceFeature): string {
  switch (feature.type) {
    case 'power':             return 'ON';
    case 'speed':             return '50';
    case 'brightness':
    case 'level':             return String(feature.max_value ?? 80);
    case 'color':             return '#ffffff';
    case 'color_temperature': return String(feature.min_value ?? 2700);
    default:                  return '';
  }
}

/** Derives a human-readable recurrence label from schedule fields */
export function recurrenceLabel(schedule: { is_one_off: number; days_of_week: number[]; type: string }): string {
  if (schedule.type === 'timer') return 'Once';
  if (schedule.is_one_off) return 'Once';
  const days = schedule.days_of_week;
  if (days.length === 7) return 'Daily';
  if (days.length === 5 && [1, 2, 3, 4, 5].every(d => days.includes(d))) return 'Weekdays';
  if (days.length === 2 && [0, 6].every(d => days.includes(d))) return 'Weekends';
  if (days.length === 0) return 'No repeat';
  return days.map(d => DAY_LABELS[d]?.slice(0, 3)).join(', ');
}
