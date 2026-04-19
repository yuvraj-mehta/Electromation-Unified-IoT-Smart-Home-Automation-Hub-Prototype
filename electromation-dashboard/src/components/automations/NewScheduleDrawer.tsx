import React, { useState, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Plus, Trash2, Sun, Sunset, Clock, Layers, AlertTriangle, Zap } from 'lucide-react';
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
  const [days,        setDays]        = useState<number[]>(scheduleToEdit?.days_of_week || [1, 2, 3, 4, 5]);
  const [timeValue,   setTimeValue]   = useState(scheduleToEdit?.time_of_day || '07:00');
  const [isOneOff,    setIsOneOff]    = useState(Boolean(scheduleToEdit?.is_one_off));
  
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

  function toggleDay(d: number) {
    setDays(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d].sort());
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || targets.length === 0 || (triggerType === 'time' && days.length === 0)) return;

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

  const canSubmit = name && targets.length > 0 && (triggerType !== 'time' || days.length > 0);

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
        className="bg-[#F8F9FD] w-full max-w-xl rounded-t-[24px] md:rounded-[24px] shadow-2xl max-h-[92vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 bg-white border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-gray-900">{scheduleToEdit ? 'Edit Routine' : 'New Routine'}</h2>
            <p className="text-xs text-gray-400 mt-0.5">Automate multiple devices at once</p>
          </div>
          <button type="button" onClick={onClose} className="w-9 h-9 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors">
            <Plus className="rotate-45" size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-6">

          {/* Routine Name */}
          <div className="bg-white p-5 rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] border border-gray-100">
            <label className="block text-[11px] font-bold text-gray-400 mb-2 uppercase tracking-widest">Routine Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Movie Night"
              className="w-full px-0 py-1 text-lg font-bold text-gray-900 placeholder-gray-300 bg-transparent border-0 focus:ring-0"
            />
          </div>

          {/* Trigger Section */}
          <div className="bg-white p-5 rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] border border-gray-100">
            <label className="block text-[11px] font-bold text-gray-400 mb-4 uppercase tracking-widest">When should it run?</label>
            
            <div className="grid grid-cols-4 gap-2 mb-6">
              {[
                { id: 'time',    icon: Clock, label: 'Time' },
                { id: 'sunrise', icon: Sun,   label: 'Sunrise' },
                { id: 'sunset',  icon: Sunset,label: 'Sunset' },
                { id: 'timer',   icon: Clock, label: 'Timer' },
              ].map(t => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTriggerType(t.id as any)}
                  className={`flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all ${
                    triggerType === t.id 
                      ? 'bg-blue-50 border-[#2e5bf0] text-[#2e5bf0]' 
                      : 'bg-gray-50 border-transparent text-gray-400 hover:bg-gray-100'
                  }`}
                >
                  <t.icon size={20} />
                  <span className="text-[10px] font-bold">{t.label}</span>
                </button>
              ))}
            </div>

            {triggerType === 'time' && (
              <div className="flex flex-col gap-5">
                <input
                  type="time"
                  value={timeValue}
                  onChange={e => setTimeValue(e.target.value)}
                  className="w-full bg-gray-50 border-0 rounded-2xl px-5 py-3 text-lg font-bold text-gray-900 focus:ring-2 focus:ring-[#2e5bf0]/20"
                />
                <div>
                  <div className="flex gap-1">
                    {DAY_LABELS.map((d, i) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => toggleDay(i)}
                        className={`flex-1 py-2.5 text-xs font-bold rounded-xl border-2 transition-all ${
                          days.includes(i)
                            ? 'bg-[#2e5bf0] text-white border-[#2e5bf0] shadow-md shadow-blue-200'
                            : 'bg-gray-50 text-gray-400 border-transparent hover:border-gray-200'
                        }`}
                      >
                        {d[0]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {(triggerType === 'sunrise' || triggerType === 'sunset') && (
              <div className="flex flex-col gap-4">
                <div className="bg-amber-50 rounded-2xl p-4 flex gap-3 items-center">
                  <Sun className="text-amber-500" size={20} />
                  <p className="text-xs text-amber-800 font-medium">
                    Executed automatically based on your local coordinates at {triggerType}.
                  </p>
                </div>
                <div className="flex gap-1">
                   {DAY_LABELS.map((d, i) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => toggleDay(i)}
                        className={`flex-1 py-2.5 text-xs font-bold rounded-xl border-2 transition-all ${
                          days.includes(i)
                            ? 'bg-[#2e5bf0] text-white border-[#2e5bf0]'
                            : 'bg-gray-50 text-gray-400 border-transparent'
                        }`}
                      >
                        {d[0]}
                      </button>
                    ))}
                </div>
              </div>
            )}

            {triggerType === 'timer' && (
              <div className="flex flex-col gap-4">
                <input
                  type="datetime-local"
                  value={timeValue.length < 16 ? new Date().toISOString().slice(0, 16) : timeValue}
                  onChange={e => setTimeValue(e.target.value)}
                  className="w-full bg-gray-50 border-0 rounded-2xl px-5 py-3 text-sm font-bold text-gray-900 focus:ring-2 focus:ring-[#2e5bf0]/20"
                />
                <p className="text-[10px] text-gray-400 px-1">Sets a one-time execution for a specific date and time.</p>
              </div>
            )}
            
            <label className="flex items-center gap-3 mt-6 p-1 cursor-pointer group">
              <div className="relative">
                <input 
                  type="checkbox" 
                  checked={isOneOff} 
                  onChange={e => setIsOneOff(e.target.checked)} 
                  className="sr-only"
                />
                <div className={`w-10 h-6 rounded-full transition-colors ${isOneOff ? 'bg-[#2e5bf0]' : 'bg-gray-200'}`} />
                <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${isOneOff ? 'translate-x-4' : ''}`} />
              </div>
              <span className="text-xs font-semibold text-gray-600 group-hover:text-gray-900 transition-colors">Run only once (Disable after execution)</span>
            </label>
          </div>

          {/* Target Devices Section */}
          <div>
            <div className="flex items-center justify-between mb-3 px-1">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Execute Targets</label>
              <button 
                type="button" 
                onClick={addTarget}
                className="text-[10px] font-bold text-[#2e5bf0] bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-colors"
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
                      className="bg-white rounded-[24px] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.04)] border border-gray-100 relative group overflow-hidden"
                    >
                      <button 
                        type="button" 
                        onClick={() => removeTarget(idx)}
                        className="absolute top-4 right-4 text-gray-300 hover:text-red-500 transition-colors z-10"
                      >
                        <Trash2 size={16} />
                      </button>

                      <div className="flex flex-col gap-5">
                        <div className="pr-8">
                          <p className="text-[9px] font-bold text-gray-400 uppercase mb-1 px-1">Target Device</p>
                          <select
                            value={target.deviceId}
                            onChange={e => updateTargetDevice(idx, e.target.value)}
                            className="w-full bg-gray-50 border-0 rounded-xl text-sm font-bold text-gray-800 py-3 px-4 focus:ring-1 focus:ring-blue-100"
                          >
                            {devices.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                          </select>
                        </div>

                        {/* Attribute Controls */}
                        <div className="flex flex-col gap-5 bg-gray-50/50 -mx-5 px-5 pt-5 pb-2 border-t border-gray-50">
                          {writableFeats.map(feat => {
                            // Suppress sub-attributes if Power is universally commanded OFF
                            if (powerIsOff && feat.type !== 'power') return null;

                            return (
                              <div key={feat.id}>
                                <p className="text-[10px] font-bold text-gray-400 uppercase mb-2 px-1 tracking-wider">{feat.name}</p>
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
                <div className="bg-dashed border-2 border-dashed border-gray-200 rounded-[24px] py-10 flex flex-col items-center justify-center text-gray-400 gap-2">
                  <Layers size={32} className="opacity-20" />
                  <p className="text-xs font-medium">No devices configured</p>
                </div>
              )}
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="p-6 bg-white border-t border-gray-100">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!canSubmit || saving}
            className="w-full py-4 rounded-[24px] bg-[#2e5bf0] text-white font-bold text-sm shadow-[0_12px_24px_rgba(46,91,240,0.3)] disabled:opacity-40 disabled:shadow-none hover:bg-[#2550d4] active:scale-[0.98] transition-all"
          >
            {saving ? 'Saving…' : (scheduleToEdit ? 'Save Changes' : 'Activate Routine')}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
