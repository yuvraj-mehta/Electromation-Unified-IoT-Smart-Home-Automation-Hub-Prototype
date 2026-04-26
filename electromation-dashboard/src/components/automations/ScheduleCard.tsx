import { motion } from 'framer-motion';
import { Trash2, Zap, Edit2, Layers } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import type { Schedule } from '../../api/types';
import { formatTime, triggerIcon, timeAgo, deviceIcon, formatActionValue, DAY_LABELS } from './utils';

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
        className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-[0_4px_20px_rgba(0,0,0,0.04)] ${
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
  const devicesMap = useSelector((s: RootState) => s.deviceApi.devices);

  const actions = schedule.actions?.length
    ? schedule.actions
    : schedule.feature_id
      ? [{ device_id: schedule.device_id, feature_id: schedule.feature_id, value: schedule.value ?? '' }]
      : [];

  const isRoutine = actions.some(a => a.device_id && a.device_id !== actions[0].device_id) || actions.length > 2;
  const primaryDevice = devicesMap[(schedule.device_id || actions[0]?.device_id || '')];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className={`bg-white rounded-[24px] p-5 border shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] transition-all duration-300 ${
        enabled ? 'border-gray-100 hover:shadow-md' : 'border-gray-50 opacity-60'
      }`}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-11 h-11 rounded-[14px] flex items-center justify-center flex-shrink-0 transition-colors ${
            enabled ? 'bg-blue-50 text-[#2e5bf0]' : 'bg-gray-50 text-gray-300'
          }`}>
            {isRoutine ? <Layers size={22} /> : deviceIcon(primaryDevice?.type || schedule.device_type)}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <p className="font-bold text-gray-900 text-[15px] truncate">{schedule.name}</p>
              {schedule.is_one_off && (
                <span className="flex-shrink-0 text-[9px] font-bold bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-md uppercase tracking-tighter">Once</span>
              )}
            </div>
            <p className="text-[11px] text-gray-400 truncate">
              {isRoutine ? `${actions.length} devices in routine` : primaryDevice?.name || schedule.device_name}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <ToggleSwitch
            enabled={enabled}
            onChange={(v) => onToggle(schedule.id, v)}
          />
          {onEdit && (
            <button
              onClick={() => onEdit(schedule)}
              className="w-8 h-8 flex items-center justify-center rounded-full text-gray-300 hover:text-blue-500 hover:bg-blue-50 transition-colors"
            >
              <Edit2 size={15} />
            </button>
          )}
          <button
            onClick={() => onDelete(schedule.id)}
            className="w-8 h-8 flex items-center justify-center rounded-full text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {/* Trigger Display */}
      <div className="mb-4 flex items-center gap-3">
        <div className="flex items-center gap-2">
          {triggerIcon(schedule.type || 'time')}
          <span className={`text-2xl font-black tracking-tight ${enabled ? 'text-gray-900' : 'text-gray-400'}`}>
            {schedule.type === 'sunrise' || schedule.type === 'sunset' 
              ? (schedule.type === 'sunrise' ? 'Sunrise' : 'Sunset') 
              : formatTime(schedule.time_of_day)}
          </span>
        </div>
        
        {schedule.type !== 'timer' && (
          <div className="flex gap-0.5 ml-auto">
            {DAY_LABELS.map((d, i) => (
              <div
                key={d}
                className={`text-[9px] font-black w-6 h-4 flex items-center justify-center rounded-[4px] transition-colors ${
                  schedule.days_of_week.includes(i)
                    ? enabled ? 'bg-[#2e5bf0] text-white shadow-[0_4px_20px_rgba(0,0,0,0.04)] shadow-blue-100' : 'bg-gray-200 text-white'
                    : 'text-gray-200'
                }`}
              >
                {d[0]}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Action Row */}
      <div className="flex flex-wrap gap-1.5 pt-3 border-t border-gray-50">
        {actions.slice(0, 3).map((a, i) => {
          const dev = devicesMap[a.device_id || ''];
          const feat = dev?.features?.find((f: any) => f.id === a.feature_id);
          const val  = feat ? formatActionValue(feat.type, a.value) : a.value;
          
          return (
            <span
              key={i}
              className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-lg ${
                enabled ? 'bg-blue-50/50 text-[#2e5bf0]' : 'bg-gray-50 text-gray-400'
              }`}
            >
              <Zap size={8} fill="currentColor" />
              {isRoutine ? `${dev?.name || 'Device'}: ${val}` : `${feat?.name || 'Action'}: ${val}`}
            </span>
          );
        })}
        {actions.length > 3 && (
          <span className="text-[10px] font-bold text-gray-300 self-center">+{actions.length - 3} more</span>
        )}
        <span className="ml-auto text-[10px] text-gray-300 font-bold self-center uppercase tracking-tighter">
          {timeAgo(schedule.last_fired_at)}
        </span>
      </div>
    </motion.div>
  );
}
