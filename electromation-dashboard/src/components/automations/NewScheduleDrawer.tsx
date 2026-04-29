import { useState, type FormEvent } from 'react';
import { useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Sun, Sunset, Clock, Layers, X, ChevronDown, Repeat, CalendarDays } from 'lucide-react';
import type { RootState } from '../../store/store';
import type { DeviceFeature, Schedule } from '../../api/types';
import { defaultValue, DAY_LABELS } from './utils';

// ── Feature Value Control ────────────────────────────────────────────────────

function FeatureValueControl({
  feature,
  value,
  onChange,
}: {
  feature: DeviceFeature;
  value: string;
  onChange: (v: string) => void;
}) {
  if (feature.type === 'power') {
    return (
      <div className="flex gap-2">
        {['ON', 'OFF'].map(v => (
          <button
            key={v}
            type="button"
            onClick={() => onChange(v)}
            className={`flex-1 py-2 rounded-xl text-sm font-semibold border-2 transition ${
              value === v
                ? 'bg-[#2e5bf0] text-white border-[#2e5bf0] shadow-md'
                : 'bg-white text-gray-500 border-gray-200 hover:border-[#2e5bf0] hover:text-[#2e5bf0]'
            }`}
          >
            {v}
          </button>
        ))}
      </div>
    );
  }

  if (feature.type === 'speed') {
    return (
      <div className="flex gap-1.5 flex-wrap">
        {[['0', 'Off'], ['25', 'Low'], ['50', 'Med'], ['75', 'High'], ['100', 'Max']].map(([v, label]) => (
          <button
            key={v}
            type="button"
            onClick={() => onChange(v)}
            className={`flex-1 min-w-[48px] py-2 rounded-xl text-xs font-semibold border-2 transition ${
              value === v
                ? 'bg-[#2e5bf0] text-white border-[#2e5bf0] shadow-md'
                : 'bg-white text-gray-500 border-gray-200 hover:border-[#2e5bf0] hover:text-[#2e5bf0]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    );
  }

  if (feature.type === 'brightness' || feature.type === 'level') {
    const min = feature.min_value ?? 0;
    const max = feature.max_value ?? 100;
    return (
      <div className="flex items-center gap-3">
        <input
          type="range"
          min={min}
          max={max}
          value={value || '80'}
          onChange={e => onChange(e.target.value)}
          className="flex-1 accent-[#2e5bf0]"
        />
        <span className="w-12 text-sm font-semibold text-gray-700 text-right">{value}%</span>
      </div>
    );
  }

  if (feature.type === 'color') {
    return (
      <div className="flex items-center gap-3">
        <input
          type="color"
          value={value || '#ffffff'}
          onChange={e => onChange(e.target.value)}
          className="w-12 h-10 rounded-xl border border-gray-200 cursor-pointer"
        />
        <span className="text-sm font-mono text-gray-500">{value}</span>
      </div>
    );
  }

  if (feature.type === 'color_temperature') {
    const min = feature.min_value ?? 2700;
    const max = feature.max_value ?? 6500;
    return (
      <div className="flex items-center gap-3">
        <input
          type="range"
          min={min}
          max={max}
          value={value || String(min)}
          onChange={e => onChange(e.target.value)}
          className="flex-1 accent-[#2e5bf0]"
          style={{
            background: `linear-gradient(to right, #ff9a3c, #fff4e6, #9ac5ff)`,
          }}
        />
        <span className="w-16 text-sm font-semibold text-gray-700 text-right">{value}K</span>
      </div>
    );
  }

  // Generic numeric or text fallback
  return (
    <input
      type="text"
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder="Enter value…"
      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#2e5bf0]/30 focus:border-[#2e5bf0] transition"
    />
  );
}

// ── Recurrence mode type ─────────────────────────────────────────────────────

type RecurrenceMode = 'once' | 'daily' | 'weekdays' | 'custom';

function recurrenceToDays(mode: RecurrenceMode, customDays: number[]): number[] {
  switch (mode) {
    case 'once':     return [];
    case 'daily':    return [0, 1, 2, 3, 4, 5, 6];
    case 'weekdays': return [1, 2, 3, 4, 5];
    case 'custom':   return customDays;
  }
}

function detectRecurrenceMode(days: number[], isOneOff: boolean): RecurrenceMode {
  if (isOneOff) return 'once';
  if (days.length === 7) return 'daily';
  if (days.length === 5 && [1, 2, 3, 4, 5].every(d => days.includes(d))) return 'weekdays';
  if (days.length === 0) return 'once';
  return 'custom';
}

// ── New Schedule Drawer ──────────────────────────────────────────────────────

interface Action {
  device_id: string;
  feature_id: string;
  value: string;
}

interface DeviceTarget {
  deviceId: string;
  features: Record<string, string>;
}

interface DrawerProps {
  onClose: () => void;
  onSave: (payload: {
    name: string;
    type: 'time' | 'sunrise' | 'sunset' | 'timer';
    actions: Action[];
    days_of_week: number[];
    time_of_day: string;
    is_one_off: boolean;
  }) => void;
  saving: boolean;
  initialDeviceId?: string | null;
  scheduleToEdit?: Schedule;
}

export default function NewScheduleDrawer({ onClose, onSave, saving, initialDeviceId, scheduleToEdit }: DrawerProps) {
  const devicesMap = useSelector((s: RootState) => s.deviceApi.devices);
  const devices    = Object.values(devicesMap);

  const [name,        setName]        = useState(scheduleToEdit?.name || '');
  const [triggerType, setTriggerType] = useState<'time' | 'sunrise' | 'sunset' | 'timer'>(
    (scheduleToEdit?.type as any) || 'time'
  );
  const [timeValue,   setTimeValue]   = useState(scheduleToEdit?.time_of_day || '07:00');

  // ── Recurrence state (replaces day-picker + one-off toggle) ──────────────
  const [recurrence, setRecurrence] = useState<RecurrenceMode>(() =>
    scheduleToEdit
      ? detectRecurrenceMode(scheduleToEdit.days_of_week || [], Boolean(scheduleToEdit.is_one_off))
      : 'daily'
  );
  const [customDays, setCustomDays] = useState<number[]>(() => {
    if (scheduleToEdit) {
      const mode = detectRecurrenceMode(scheduleToEdit.days_of_week || [], Boolean(scheduleToEdit.is_one_off));
      return mode === 'custom' ? (scheduleToEdit.days_of_week || [1, 2, 3, 4, 5]) : [1, 2, 3, 4, 5];
    }
    return [1, 2, 3, 4, 5];
  });
  const [recurrenceOpen, setRecurrenceOpen] = useState(false);
  
  // Target Device State model
  const [targets, setTargets] = useState<DeviceTarget[]>(() => {
    if (scheduleToEdit?.actions?.length) {
      const grouped = scheduleToEdit.actions.reduce((acc, a) => {
        const id = a.device_id || scheduleToEdit.device_id || '';
        let t = acc.find(x => x.deviceId === id);
        if (!t) { t = { deviceId: id, features: {} }; acc.push(t); }
        t.features[a.feature_id] = a.value;
        return acc;
      }, [] as DeviceTarget[]);
      return grouped;
    }
    if (initialDeviceId) {
      const dev = devicesMap[initialDeviceId];
      const feats = dev?.features?.filter(f => !f.read_only) || [];
      const initFeats: Record<string, string> = {};
      feats.forEach(f => { initFeats[f.id] = defaultValue(f); });
      if (feats.length > 0) {
        return [{ deviceId: initialDeviceId, features: initFeats }];
      }
    }
    return [];
  });

  const addTarget = () => {
    const firstDev = devices[0];
    if (!firstDev) return;
    const feats = firstDev?.features?.filter(f => !f.read_only) || [];
    const initFeats: Record<string, string> = {};
    feats.forEach(f => { initFeats[f.id] = defaultValue(f); });
    setTargets([...targets, { deviceId: firstDev.id, features: initFeats }]);
  };

  const removeTarget = (index: number) => {
    setTargets(targets.filter((_, i) => i !== index));
  };

  const updateTargetDevice = (index: number, newDeviceId: string) => {
    const newTargets = [...targets];
    const dev = devicesMap[newDeviceId];
    const feats = dev?.features?.filter(f => !f.read_only) || [];
    const initFeats: Record<string, string> = {};
    feats.forEach(f => { initFeats[f.id] = defaultValue(f); });
    newTargets[index] = { deviceId: newDeviceId, features: initFeats };
    setTargets(newTargets);
  };

  const updateTargetFeature = (index: number, featureId: string, value: string) => {
    const newTargets = [...targets];
    newTargets[index] = {
      ...newTargets[index],
      features: { ...newTargets[index].features, [featureId]: value }
    };
    setTargets(newTargets);
  };

  function toggleCustomDay(d: number) {
    setCustomDays(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d].sort());
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name || targets.length === 0) return;

    const days = recurrenceToDays(recurrence, customDays);
    const isOneOff = recurrence === 'once';

    // For time-based non-one-off schedules, require at least 1 day
    if (triggerType === 'time' && !isOneOff && days.length === 0) return;

    // Flatten Device Targets -> Action Array for the backend
    const finalActions: Action[] = [];
    targets.forEach(t => {
      const dev = devicesMap[t.deviceId];
      const pFeat = dev?.features?.find(f => f.type === 'power');
      // If Power = OFF, strip all sub-attributes!
      const isOff = pFeat && t.features[pFeat.id] === 'OFF';

      Object.entries(t.features).forEach(([featId, val]) => {
        const featType = dev?.features?.find(f => f.id === featId)?.type;
        if (isOff && featType !== 'power') return; // Mask out UI sliders natively
        finalActions.push({ device_id: t.deviceId, feature_id: featId, value: val });
      });
    });
    
    onSave({ 
      name, 
      type: triggerType, 
      actions: finalActions, 
      days_of_week: days, 
      time_of_day: timeValue,
      is_one_off: isOneOff 
    });
  }

  const canSubmit = name && targets.length > 0;

  const recurrenceOptions: { id: RecurrenceMode; label: string; icon: React.ReactNode }[] = [
    { id: 'once',     label: "Doesn't repeat",        icon: <CalendarDays size={16} className="text-gray-400" /> },
    { id: 'daily',    label: 'Daily',                  icon: <Repeat size={16} className="text-[#2e5bf0]" /> },
    { id: 'weekdays', label: 'Every weekday (Mon–Fri)', icon: <Repeat size={16} className="text-[#2e5bf0]" /> },
    { id: 'custom',   label: 'Custom...',              icon: <CalendarDays size={16} className="text-gray-400" /> },
  ];

  const activeRecurrenceLabel = recurrenceOptions.find(o => o.id === recurrence)?.label || 'Daily';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/30 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 80, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 350, damping: 32 }}
        className="bg-white w-full max-w-xl rounded-t-[28px] md:rounded-[20px] shadow-2xl max-h-[92vh] flex flex-col overflow-hidden"
      >
        {/* ── Header: Close button ──────────────────────────────────────── */}
        <div className="flex items-center justify-between px-5 pt-4 pb-0">
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
          >
            <X size={20} />
          </button>
          <span className="text-[11px] font-bold text-gray-300 uppercase tracking-widest">
            {scheduleToEdit ? 'Edit' : 'New'} Schedule
          </span>
          <div className="w-9" /> {/* Spacer */}
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto flex flex-col">

          {/* ── Title Input (Google Calendar style) ─────────────────────── */}
          <div className="px-6 pt-4 pb-5">
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Add title"
              autoFocus
              className="w-full text-[22px] font-medium text-gray-900 placeholder-gray-300 bg-transparent border-0 border-b-2 border-gray-200 focus:border-[#2e5bf0] focus:outline-none py-2 transition-colors"
            />
          </div>

          <div className="px-6 flex flex-col gap-1">

            {/* ── Trigger Type (compact pill row) ────────────────────────── */}
            <div className="flex items-center gap-2 py-3">
              {[
                { id: 'time',    icon: Clock,  label: 'Time' },
                { id: 'sunrise', icon: Sun,    label: 'Sunrise' },
                { id: 'sunset',  icon: Sunset, label: 'Sunset' },
                { id: 'timer',   icon: Clock,  label: 'Timer' },
              ].map(t => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTriggerType(t.id as any)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold transition-all ${
                    triggerType === t.id 
                      ? 'bg-[#e8edfb] text-[#2e5bf0] ring-1 ring-[#2e5bf0]/20' 
                      : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'
                  }`}
                >
                  <t.icon size={14} />
                  {t.label}
                </button>
              ))}
            </div>

            {/* ── Time / Date Row (Google Calendar style) ─────────────────── */}
            {triggerType === 'time' && (
              <div className="flex items-center gap-3 py-3 border-b border-gray-100">
                <Clock size={18} className="text-gray-400 flex-shrink-0" />
                <input
                  type="time"
                  value={timeValue}
                  onChange={e => setTimeValue(e.target.value)}
                  className="bg-transparent border-0 text-base font-semibold text-gray-900 focus:outline-none focus:ring-0 py-1"
                />
              </div>
            )}

            {triggerType === 'timer' && (
              <div className="flex items-center gap-3 py-3 border-b border-gray-100">
                <Clock size={18} className="text-gray-400 flex-shrink-0" />
                <input
                  type="datetime-local"
                  value={timeValue.length < 16 ? new Date().toISOString().slice(0, 16) : timeValue}
                  onChange={e => setTimeValue(e.target.value)}
                  className="bg-transparent border-0 text-sm font-semibold text-gray-900 focus:outline-none focus:ring-0 py-1 flex-1"
                />
              </div>
            )}

            {(triggerType === 'sunrise' || triggerType === 'sunset') && (
              <div className="flex items-center gap-3 py-3 border-b border-gray-100">
                <Sun size={18} className="text-amber-500 flex-shrink-0" />
                <p className="text-sm text-gray-600 font-medium">
                  Runs at {triggerType} based on your local coordinates
                </p>
              </div>
            )}

            {/* ── Recurrence Dropdown (Google Calendar style) ─────────────── */}
            {triggerType !== 'timer' && (
              <div className="relative py-3 border-b border-gray-100">
                <button
                  type="button"
                  onClick={() => setRecurrenceOpen(!recurrenceOpen)}
                  className="flex items-center gap-3 w-full text-left group"
                >
                  <Repeat size={18} className="text-gray-400 flex-shrink-0" />
                  <span className="text-sm font-medium text-gray-700 group-hover:text-[#2e5bf0] transition-colors flex-1">
                    {activeRecurrenceLabel}
                    {recurrence === 'custom' && customDays.length > 0 && (
                      <span className="text-gray-400 ml-1">
                        ({customDays.map(d => DAY_LABELS[d]?.slice(0, 3)).join(', ')})
                      </span>
                    )}
                  </span>
                  <ChevronDown size={16} className={`text-gray-400 transition-transform ${recurrenceOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown options */}
                <AnimatePresence>
                  {recurrenceOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.15 }}
                      className="absolute left-8 right-0 top-full mt-1 bg-white rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-gray-100 z-20 py-1 overflow-hidden"
                    >
                      {recurrenceOptions.map(opt => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setRecurrence(opt.id);
                            setRecurrenceOpen(false);
                          }}
                          className={`flex items-center gap-3 w-full px-4 py-3 text-sm transition-colors ${
                            recurrence === opt.id
                              ? 'bg-blue-50 text-[#2e5bf0] font-semibold'
                              : 'text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          {opt.icon}
                          {opt.label}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* ── Custom Day Picker (only when "Custom" recurrence selected) ─── */}
            <AnimatePresence>
              {recurrence === 'custom' && triggerType !== 'timer' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="flex gap-1.5 py-3 pl-9">
                    {DAY_LABELS.map((d, i) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => toggleCustomDay(i)}
                        className={`w-9 h-9 rounded-full text-xs font-bold transition-all ${
                          customDays.includes(i)
                            ? 'bg-[#2e5bf0] text-white shadow-md shadow-blue-200'
                            : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                        }`}
                      >
                        {d[0]}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Timer one-off note */}
            {triggerType === 'timer' && (
              <div className="flex items-center gap-3 py-3 border-b border-gray-100">
                <CalendarDays size={18} className="text-gray-400 flex-shrink-0" />
                <p className="text-xs text-gray-400 font-medium">
                  Timers run once at the specified date/time and are automatically deleted.
                </p>
              </div>
            )}
          </div>

          {/* ── Target Devices Section ──────────────────────────────────── */}
          <div className="px-6 pt-5 pb-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Layers size={16} className="text-gray-400" />
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Devices</label>
              </div>
              <button 
                type="button" 
                onClick={addTarget}
                className="text-[11px] font-bold text-[#2e5bf0] bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-colors"
              >
                + Add Device
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <AnimatePresence initial={false}>
                {targets.map((target, idx) => {
                  const dev = devicesMap[target.deviceId];
                  const writableFeats = (dev?.features ?? []).filter(f => !f.read_only);

                  // Detect Power state for masking UI
                  const powerFeat = writableFeats.find(f => f.type === 'power');
                  const powerIsOff = powerFeat && target.features[powerFeat.id] === 'OFF';

                  return (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-[#F8F9FD] rounded-2xl p-4 border border-gray-100 relative group overflow-hidden"
                    >
                      <button 
                        type="button" 
                        onClick={() => removeTarget(idx)}
                        className="absolute top-3 right-3 text-gray-300 hover:text-red-500 transition-colors z-10"
                      >
                        <Trash2 size={14} />
                      </button>

                      <div className="flex flex-col gap-4">
                        <div className="pr-8">
                          <select
                            value={target.deviceId}
                            onChange={e => updateTargetDevice(idx, e.target.value)}
                            className="w-full bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-800 py-2.5 px-3 focus:ring-1 focus:ring-[#2e5bf0]/20 focus:border-[#2e5bf0] transition"
                          >
                            {devices.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                          </select>
                        </div>

                        {/* Attribute Controls */}
                        <div className="flex flex-col gap-4">
                          {writableFeats.map(feat => {
                            // Suppress sub-attributes if Power is universally commanded OFF
                            if (powerIsOff && feat.type !== 'power') return null;

                            return (
                              <div key={feat.id}>
                                <p className="text-[10px] font-bold text-gray-400 uppercase mb-1.5 tracking-wider">{feat.name}</p>
                                <FeatureValueControl
                                  feature={feat}
                                  value={target.features[feat.id] || defaultValue(feat)}
                                  onChange={v => updateTargetFeature(idx, feat.id, v)}
                                />
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
              
              {targets.length === 0 && (
                <button
                  type="button"
                  onClick={addTarget}
                  className="border-2 border-dashed border-gray-200 rounded-2xl py-8 flex flex-col items-center justify-center text-gray-400 gap-2 hover:border-[#2e5bf0]/30 hover:text-[#2e5bf0]/50 transition-colors cursor-pointer"
                >
                  <Plus size={24} className="opacity-40" />
                  <p className="text-xs font-medium">Add a device to automate</p>
                </button>
              )}
            </div>
          </div>
        </form>

        {/* ── Footer (Google Calendar style: Cancel + Save) ──────────── */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-white border-t border-gray-100">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-semibold text-[#2e5bf0] hover:bg-blue-50 rounded-full transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!canSubmit || saving}
            className="px-6 py-2.5 rounded-full bg-[#2e5bf0] text-white text-sm font-bold shadow-[0_1px_3px_rgba(46,91,240,0.4)] disabled:opacity-40 disabled:shadow-none hover:bg-[#2550d4] active:scale-[0.97] transition-all"
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
