import React, { useState, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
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

// ── New Schedule Drawer ──────────────────────────────────────────────────────

interface DrawerProps {
  onClose: () => void;
  onSave: (payload: {
    name: string;
    device_id: string;
    actions: { feature_id: string; value: string }[];
    days_of_week: number[];
    time_of_day: string;
  }) => void;
  saving: boolean;
  initialDeviceId?: string | null;
  scheduleToEdit?: Schedule;
}

export default function NewScheduleDrawer({ onClose, onSave, saving, initialDeviceId, scheduleToEdit }: DrawerProps) {
  const devicesMap = useSelector((s: RootState) => s.deviceApi.devices);
  const devices    = Object.values(devicesMap);

  const [name,     setName]     = useState(scheduleToEdit?.name || '');
  const [deviceId, setDeviceId] = useState(scheduleToEdit?.device_id || initialDeviceId || '');
  const [days,     setDays]     = useState<number[]>(scheduleToEdit?.days_of_week || [1, 2, 3, 4, 5]);
  const [time,     setTime]     = useState(scheduleToEdit?.time_of_day || '07:00');

  // featureValues: Record<feature_id, value_string>
  const [featureValues, setFeatureValues] = useState<Record<string, string>>(() => {
    if (scheduleToEdit) {
      const vals: Record<string, string> = {};
      if (scheduleToEdit.actions?.length) {
        scheduleToEdit.actions.forEach(a => vals[a.feature_id] = a.value);
      } else if (scheduleToEdit.feature_id) {
        vals[scheduleToEdit.feature_id] = scheduleToEdit.value ?? '';
      }
      return vals;
    }
    return {};
  });

  // On mount or when initialDeviceId changes, prepopulate feature defaults
  // ONLY if we are not editing
  React.useEffect(() => {
    if (initialDeviceId && !scheduleToEdit) {
      const dev = devices.find(d => d.id === initialDeviceId);
      if (dev) {
        const defaults: Record<string, string> = {};
        (dev.features ?? []).filter(f => !f.read_only).forEach(f => {
          defaults[f.id] = defaultValue(f);
        });
        setFeatureValues(defaults);
      }
    }
  }, [initialDeviceId, devicesMap, scheduleToEdit]);

  const selectedDevice = useMemo(
    () => devices.find(d => d.id === deviceId),
    [devices, deviceId]
  );

  // Only writable features that this device actually has
  const writableFeatures = useMemo(
    () => (selectedDevice?.features ?? []).filter(f => !f.read_only),
    [selectedDevice]
  );

  /** When device changes, reset feature values and pre-fill defaults */
  function handleDeviceChange(id: string) {
    setDeviceId(id);
    const dev = devices.find(d => d.id === id);
    const defaults: Record<string, string> = {};
    (dev?.features ?? []).filter(f => !f.read_only).forEach(f => {
      defaults[f.id] = defaultValue(f);
    });
    setFeatureValues(defaults);
  }

  function handleValueChange(featureId: string, val: string) {
    setFeatureValues(prev => ({ ...prev, [featureId]: val }));
  }

  function toggleDay(d: number) {
    setDays(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d].sort());
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !deviceId || writableFeatures.length === 0 || days.length === 0) return;

    const actions = writableFeatures
      .filter(f => featureValues[f.id] !== undefined && featureValues[f.id] !== '')
      .map(f => ({ feature_id: f.id, value: featureValues[f.id] }));

    if (actions.length === 0) return;

    onSave({ name, device_id: deviceId, actions, days_of_week: days, time_of_day: time });
  }

  const canSubmit = name && deviceId && days.length > 0 &&
    writableFeatures.some(f => featureValues[f.id] !== undefined && featureValues[f.id] !== '');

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
        className="bg-white w-full max-w-lg rounded-t-3xl md:rounded-3xl shadow-2xl max-h-[92vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-gray-900">{scheduleToEdit ? 'Edit Schedule' : 'New Schedule'}</h2>
            <p className="text-xs text-gray-400 mt-0.5">Configure all attributes you want to set</p>
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors text-sm font-bold">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 flex flex-col gap-5">

          {/* Name */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5 tracking-wide uppercase">Schedule Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Evening Routine"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#2e5bf0]/30 focus:border-[#2e5bf0] transition"
            />
          </div>

          {/* Device */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5 tracking-wide uppercase">Device</label>
            <select
              value={deviceId}
              onChange={e => handleDeviceChange(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#2e5bf0]/30 focus:border-[#2e5bf0] transition bg-white"
            >
              <option value="">Select a device…</option>
              {devices.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>

          {/* Per-Feature Attribute Controls */}
          {deviceId && writableFeatures.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-3 tracking-wide uppercase">
                Set Attributes
              </label>
              <div className="flex flex-col gap-4">
                {writableFeatures.map(feature => (
                  <div
                    key={feature.id}
                    className="rounded-2xl border border-gray-100 bg-gray-50 p-4"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="text-sm font-semibold text-gray-800">{feature.name}</p>
                        <p className="text-xs text-gray-400 capitalize">{feature.type}</p>
                      </div>
                      {featureValues[feature.id] !== undefined && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2e5bf0] bg-blue-50 px-2 py-0.5 rounded-lg">
                          <Check size={10} />
                          Included
                        </span>
                      )}
                    </div>
                    <FeatureValueControl
                      feature={feature}
                      value={featureValues[feature.id] ?? defaultValue(feature)}
                      onChange={v => handleValueChange(feature.id, v)}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {deviceId && writableFeatures.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-4">
              This device has no configurable attributes.
            </p>
          )}

          {/* Days of Week */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5 tracking-wide uppercase">Repeat On</label>
            <div className="flex gap-1.5">
              {DAY_LABELS.map((d, i) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => toggleDay(i)}
                  className={`flex-1 py-2 text-xs font-bold rounded-xl border-2 transition ${
                    days.includes(i)
                      ? 'bg-[#2e5bf0] text-white border-[#2e5bf0]'
                      : 'bg-white text-gray-400 border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {d[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Time */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5 tracking-wide uppercase">Time</label>
            <input
              type="time"
              value={time}
              onChange={e => setTime(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#2e5bf0]/30 focus:border-[#2e5bf0] transition"
            />
          </div>

          {/* Save */}
          <button
            type="submit"
            disabled={!canSubmit || saving}
            className="w-full py-3 rounded-2xl bg-[#2e5bf0] text-white font-semibold text-sm shadow-[0_4px_14px_rgba(46,91,240,0.35)] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#2550d4] active:scale-[0.98] transition-all duration-200"
          >
            {saving ? 'Saving…' : (scheduleToEdit ? 'Save Changes' : 'Create Schedule')}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}
