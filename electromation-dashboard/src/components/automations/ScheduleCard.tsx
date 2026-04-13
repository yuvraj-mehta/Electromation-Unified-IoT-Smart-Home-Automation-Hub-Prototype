import { motion } from 'framer-motion';
import { Trash2, Zap, Edit2 } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import type { Schedule } from '../../api/types';
import { formatTime, timeAgo, deviceIcon, formatActionValue, DAY_LABELS } from './utils';

// ── Toggle Switch ────────────────────────────────────────────────────────────

function ToggleSwitch({ enabled, onChange }: { enabled: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!enabled)}
      className={`relative w-11 h-6 rounded-full transition-colors duration-300 flex-shrink-0 ${
        enabled ? 'bg-[#2e5bf0]' : 'bg-gray-200'
      }`}
      aria-label="Toggle automation"
    >
      <motion.div
        layout
        transition={{ type: 'spring', stiffness: 500, damping: 35 }}
        className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm ${
          enabled ? 'left-5' : 'left-0.5'
        }`}
      />
    </button>
  );
}

// ── Schedule Card ────────────────────────────────────────────────────────────

export default function ScheduleCard({
  schedule,
  onToggle,
  onEdit,
  onDelete,
}: {
  schedule: Schedule;
  onToggle: (id: string, val: boolean) => void;
  onEdit?: (schedule: Schedule) => void;
  onDelete: (id: string) => void;
}) {
  const enabled = Boolean(schedule.is_enabled);

  // Build a display list of actions from the device's features in Redux
  const devicesMap = useSelector((s: RootState) => s.deviceApi.devices);
  const device     = devicesMap[schedule.device_id];

  const actions = schedule.actions?.length
    ? schedule.actions
    : schedule.feature_id
      ? [{ feature_id: schedule.feature_id, value: schedule.value ?? '' }]
      : [];

  const actionLabels = actions.map(a => {
    const feat = device?.features?.find(f => f.id === a.feature_id);
    const name = feat?.name ?? a.feature_id.slice(0, 8);
    const val  = feat ? formatActionValue(feat.type, a.value) : a.value;
    return `${name}: ${val}`;
  });

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.25 }}
      className={`bg-white rounded-2xl p-5 shadow-sm border transition-all duration-300 ${
        enabled ? 'border-gray-100' : 'border-gray-100 opacity-60'
      }`}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 transition-colors ${
            enabled ? 'bg-blue-50 text-[#2e5bf0]' : 'bg-gray-100 text-gray-400'
          }`}>
            {deviceIcon(device?.type || schedule.device_type)}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-gray-900 text-sm truncate">{schedule.name}</p>
            <p className="text-xs text-gray-400 truncate">{device?.name || schedule.device_name}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <ToggleSwitch
            enabled={enabled}
            onChange={(v) => onToggle(schedule.id, v)}
          />
          {onEdit && (
            <button
              onClick={() => onEdit(schedule)}
              className="w-8 h-8 flex items-center justify-center rounded-xl text-gray-300 hover:text-blue-500 hover:bg-blue-50 transition-colors"
              aria-label="Edit schedule"
            >
              <Edit2 size={15} />
            </button>
          )}
          <button
            onClick={() => onDelete(schedule.id)}
            className="w-8 h-8 flex items-center justify-center rounded-xl text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors"
            aria-label="Delete schedule"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {/* Time display */}
      <div className="mb-3">
        <p className={`text-3xl font-bold tracking-tight leading-none ${
          enabled ? 'text-gray-900' : 'text-gray-400'
        }`}>
          {formatTime(schedule.time_of_day)}
        </p>
        <div className="flex gap-1 mt-2">
          {DAY_LABELS.map((d, i) => (
            <span
              key={d}
              className={`text-[10px] font-bold w-7 h-5 flex items-center justify-center rounded-md transition-colors ${
                schedule.days_of_week.includes(i)
                  ? enabled ? 'bg-[#2e5bf0] text-white' : 'bg-gray-300 text-white'
                  : 'bg-gray-100 text-gray-400'
              }`}
            >
              {d[0]}
            </span>
          ))}
        </div>
      </div>

      {/* Action badges */}
      <div className="flex flex-wrap gap-1.5">
        {actionLabels.map((label, i) => (
          <span
            key={i}
            className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-xl ${
              enabled ? 'bg-blue-50 text-[#2e5bf0]' : 'bg-gray-100 text-gray-400'
            }`}
          >
            <Zap size={10} />
            {label}
          </span>
        ))}
        <span className="ml-auto text-[10px] text-gray-400 font-medium self-center">
          {timeAgo(schedule.last_fired_at)}
        </span>
      </div>
    </motion.div>
  );
}
