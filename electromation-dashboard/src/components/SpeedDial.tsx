import { useRef, useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useDrag } from '@use-gesture/react';
import type { AppDispatch, RootState } from '../store/store';
import { setFeatureValue } from '../store/deviceApiSlice';
import { getFeature, isPowerOn } from '../api/types';

interface SpeedDialProps {
  deviceId: string;
  label?: string;
  featureType?: 'brightness' | 'speed' | 'position' | 'color' | 'power' | 'locked' | 'temperature' | 'humidity';
}

// ── Discrete speed presets ────────────────────────────────────────────────────
export const PRESETS = [
  { label: 'OFF',  value: 0,   color: '#94a3b8' },
  { label: 'LOW',  value: 25,  color: '#60a5fa' },
  { label: 'MED',  value: 55,  color: '#3b82f6' },
  { label: 'HIGH', value: 80,  color: '#2563eb' },
  { label: 'MAX',  value: 100, color: '#2e5bf0' },
];

function snapToPreset(value: number): number {
  return PRESETS.reduce((prev, curr) =>
    Math.abs(curr.value - value) < Math.abs(prev.value - value) ? curr : prev
  ).value;
}

function presetFromValue(value: number) {
  return PRESETS.find(p => p.value === value) ?? PRESETS[0];
}

// ── Arc geometry ──────────────────────────────────────────────────────────────
const CX = 100, CY = 100, R = 78;
const SWEEP = 270;
const ROT   = 135;
const CIRC  = 2 * Math.PI * R;
const TRACK = (SWEEP / 360) * CIRC;

function arcPt(deg: number) {
  const rad = (deg * Math.PI) / 180;
  return { x: CX + R * Math.cos(rad), y: CY + R * Math.sin(rad) };
}

// ── Speed indicator dots (one per preset) ─────────────────────────────────────
function PresetDot({ preset, active }: { preset: typeof PRESETS[0]; active: boolean }) {
  const pct = preset.value / 100;
  const pt  = arcPt(ROT + pct * SWEEP);
  return (
    <circle
      cx={pt.x} cy={pt.y} r={active ? 5 : 3.5}
      fill={active ? preset.color : '#cbd5e1'}
      className="transition-all duration-200"
    />
  );
}

export default function SpeedDial({ deviceId, label = 'Fan Speed', featureType = 'speed' }: SpeedDialProps) {
  const dispatch     = useDispatch<AppDispatch>();
  const device       = useSelector((s: RootState) => s.deviceApi.devices[deviceId]);
  const containerRef = useRef<HTMLDivElement>(null);

  const dialFeature = device ? getFeature(device, featureType) : undefined;
  const storeValue  = snapToPreset(dialFeature ? Number(dialFeature.current_value ?? 0) : 0);

  // ── Local state for smooth drag + Optimistic UI ───────────────────────
  const [localValue, setLocalValue] = useState(storeValue);
  const [isDragging, setIsDragging] = useState(false);
  const lastSentValue = useRef<number | null>(null);

  // Sync from store ONLY when not dragging and not waiting for an update
  useEffect(() => {
    if (!isDragging) {
      if (lastSentValue.current !== null && storeValue === lastSentValue.current) {
        lastSentValue.current = null;
      }
      if (lastSentValue.current === null) {
        setLocalValue(storeValue);
      }
    }
  }, [storeValue, isDragging]);

  const bind = useDrag((state: any) => {
    const { xy: [x, y], active } = state;
    if (!containerRef.current || !dialFeature) return;
    setIsDragging(active);

    const { left, top, width, height } = containerRef.current.getBoundingClientRect();
    let angle = (Math.atan2(y - top - height / 2, x - left - width / 2) * 180) / Math.PI;
    if (angle < 0) angle += 360;
    let mapped = angle - ROT;
    if (mapped < 0) mapped += 360;

    if (mapped <= SWEEP) {
      const raw = Math.max(0, Math.min(100, Math.round((mapped / SWEEP) * 100)));
      const snapped = snapToPreset(raw);
      setLocalValue(snapped);

      if (!active) {
        // Send ONLY on release to reduce server pressure
        lastSentValue.current = snapped;
        dispatch(setFeatureValue({ deviceId, featureId: dialFeature.id, value: snapped }) as any);
      }
    }
  });

  const handlePresetClick = (value: number) => {
    if (!dialFeature) return;
    setLocalValue(value);
    lastSentValue.current = value;
    dispatch(setFeatureValue({ deviceId, featureId: dialFeature.id, value }) as any);
  };

  const displayValue = localValue; // Always show local state for zero latency
  const activePreset = presetFromValue(displayValue);
  const filled        = (displayValue / 100) * TRACK;
  const knob          = arcPt(ROT + (displayValue / 100) * SWEEP);
  const gradId        = `sd-grad-${deviceId}`;
  const filterId      = `sd-glow-${deviceId}`;
  
  const isOn          = device ? isPowerOn(device) : false;
  // If the device is explicitly OFF, gray out the arc to indicate it's inactive (but still pre-settable)
  const arcColor      = isOn ? activePreset.color : '#94a3b8';

  return (
    <div className="mx-6 md:mx-0 mt-4">
      <div
        ref={containerRef}
        {...bind()}
        className="bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-7 touch-none cursor-grab active:cursor-grabbing select-none"
      >
        <div className="relative w-full" style={{ aspectRatio: '1/1' }}>
          <svg viewBox="0 0 200 200" className="w-full h-full overflow-visible">
            <defs>
              <linearGradient id={gradId} x1="1" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor="#818cf8" />
                <stop offset="100%" stopColor={arcColor} />
              </linearGradient>
              <filter id={filterId} x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="5" />
              </filter>
            </defs>

            {/* Track rail */}
            <circle cx={CX} cy={CY} r={R} fill="none" stroke="#e8edf8" strokeWidth={7}
              strokeLinecap="round"
              strokeDasharray={`${TRACK} ${CIRC - TRACK}`}
              transform={`rotate(${ROT},${CX},${CY})`} />

            {/* Glow behind arc */}
            <circle cx={CX} cy={CY} r={R} fill="none" stroke={arcColor} strokeWidth={12}
              strokeLinecap="round"
              strokeDasharray={`${filled} ${CIRC - filled}`}
              transform={`rotate(${ROT},${CX},${CY})`}
              opacity={0.18} filter={`url(#${filterId})`}
              className={!isDragging ? "transition-all duration-150" : ""} />

            {/* Progress arc */}
            <circle cx={CX} cy={CY} r={R} fill="none" stroke={`url(#${gradId})`} strokeWidth={7}
              strokeLinecap="round"
              strokeDasharray={`${filled} ${CIRC - filled}`}
              transform={`rotate(${ROT},${CX},${CY})`}
              className={!isDragging ? "transition-all duration-150 ease-out" : ""} />

            {/* Preset dots */}
            {PRESETS.map(p => {
              const pct = p.value / 100;
              const pt  = arcPt(ROT + pct * SWEEP);
              const isActive = p.value === displayValue;
              return (
                <circle
                  key={p.label}
                  cx={pt.x} cy={pt.y} r={isActive ? 5 : 3.5}
                  fill={isActive ? p.color : '#cbd5e1'}
                  className="transition-all duration-200 cursor-pointer pointer-events-auto"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePresetClick(p.value);
                  }}
                />
              );
            })}

            {/* Knob halo */}
            <circle cx={knob.x} cy={knob.y} r={14} fill={arcColor}
              opacity={0.15} filter={`url(#${filterId})`} 
              className={!isDragging ? "transition-all duration-150" : ""} />

            {/* Knob */}
            <circle cx={knob.x} cy={knob.y} r={9} fill="white" stroke={arcColor} strokeWidth={2.5}
              style={{ filter: 'drop-shadow(0 2px 6px rgba(46,91,240,0.35))' }}
              className={!isDragging ? "transition-all duration-150" : ""} />
            <circle cx={knob.x} cy={knob.y} r={3.5} fill={arcColor} 
              className={!isDragging ? "transition-all duration-150" : ""} />
          </svg>

          {/* Center readout aligned with BrightnessDial style */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none gap-0.5">
            <span
              className="font-bold leading-none tabular-nums tracking-tight transition-all duration-300"
              style={{ fontSize: '2.5rem', color: (!isOn || activePreset.value === 0) ? '#94a3b8' : '#1e293b' }}
            >
              {displayValue}<span className="text-xl ml-0.5 opacity-60">%</span>
            </span>
            <div className="flex flex-col items-center opacity-90">
              <span className="text-[0.75rem] font-extrabold text-blue-500 uppercase tracking-widest">
                {activePreset.label}
              </span>
              <span className="text-[0.6875rem] font-semibold text-gray-400 uppercase tracking-wider mt-0.5">
                {label}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
