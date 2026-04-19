import { useRef, useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useDrag } from '@use-gesture/react';
import type { AppDispatch, RootState } from '../store/store';
import { setFeatureValue } from '../store/deviceApiSlice';
import { getFeature } from '../api/types';

interface BrightnessDialProps {
  deviceId: string;
  label?: string;
  featureType?: 'brightness' | 'speed' | 'position' | 'color' | 'power' | 'locked' | 'temperature' | 'humidity';
}

// ─── Arc geometry ────────────────────────────────────────────────────────────
const CX = 100, CY = 100, R = 78;
const SWEEP = 270;
const ROT   = 135;
const CIRC  = 2 * Math.PI * R;
const TRACK = (SWEEP / 360) * CIRC;

function arcPt(deg: number) {
  const rad = (deg * Math.PI) / 180;
  return { x: CX + R * Math.cos(rad), y: CY + R * Math.sin(rad) };
}

export default function BrightnessDial({ deviceId, label = 'Brightness', featureType = 'brightness' }: BrightnessDialProps) {
  const dispatch      = useDispatch<AppDispatch>();
  const device        = useSelector((s: RootState) => s.deviceApi.devices[deviceId]);
  const containerRef  = useRef<HTMLDivElement>(null);

  const dialFeature = device ? getFeature(device, featureType) : undefined;
  const storeValue = dialFeature ? Number(dialFeature.current_value ?? 75) : 75;

  // ── Local state for smooth drag + Optimistic UI ───────────────────────
  const [localValue, setLocalValue] = useState(storeValue);
  const [isDragging, setIsDragging] = useState(false);
  const lastSentValue = useRef<number | null>(null);

  // Sync local state to store ONLY when not dragging and not waiting for an update
  useEffect(() => {
    if (!isDragging) {
      // If the store value matches what we just sent, the server has "caught up"
      if (lastSentValue.current !== null && storeValue === lastSentValue.current) {
        lastSentValue.current = null;
      }
      
      // Only overwrite local value if we aren't waiting for a pending server update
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
      const newVal = Math.max(0, Math.min(100, Math.round((mapped / SWEEP) * 100)));
      setLocalValue(newVal);

      if (!active) {
        // Mark this value as "pending" so we don't snap back to old store values
        lastSentValue.current = newVal;
        dispatch(setFeatureValue({ deviceId, featureId: dialFeature.id, value: newVal }));
      }
    }
  });

  const displayValue = localValue; // Always show local state for zero latency
  const filled       = (displayValue / 100) * TRACK;
  const knob         = arcPt(ROT + (displayValue / 100) * SWEEP);
  const gradId       = `d-grad-${deviceId}`;
  const filterId     = `d-glow-${deviceId}`;
  const arcColor     = displayValue > 60 ? '#2e5bf0' : displayValue > 30 ? '#3b82f6' : '#60a5fa';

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
              className={!isDragging ? "transition-all duration-75" : ""} />

            {/* Progress arc */}
            <circle cx={CX} cy={CY} r={R} fill="none" stroke={`url(#${gradId})`} strokeWidth={7}
              strokeLinecap="round"
              strokeDasharray={`${filled} ${CIRC - filled}`}
              transform={`rotate(${ROT},${CX},${CY})`}
              className={!isDragging ? "transition-all duration-75 ease-out" : ""} />

            {/* Knob halo */}
            <circle cx={knob.x} cy={knob.y} r={14} fill={arcColor}
              opacity={0.15} filter={`url(#${filterId})`} 
              className={!isDragging ? "transition-all duration-75" : ""} />

            {/* Knob */}
            <circle cx={knob.x} cy={knob.y} r={9} fill="white" stroke={arcColor} strokeWidth={2.5}
              style={{ filter: 'drop-shadow(0 2px 6px rgba(46,91,240,0.35))' }}
              className={!isDragging ? "transition-all duration-75" : ""} />
            <circle cx={knob.x} cy={knob.y} r={3.5} fill={arcColor} 
              className={!isDragging ? "transition-all duration-75" : ""} />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none gap-1">
            <span className="font-bold leading-none tabular-nums tracking-tight" style={{ fontSize: '2.25rem', color: '#1e293b' }}>
              {displayValue}%
            </span>
            <span className="text-[0.8125rem] font-semibold text-gray-400 uppercase tracking-widest mt-1">{label}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
