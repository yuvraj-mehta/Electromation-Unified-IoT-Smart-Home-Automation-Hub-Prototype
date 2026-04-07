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

  // ── Local state for smooth drag + debouncing ───────────────────────────
  const [localValue, setLocalValue] = useState(storeValue);
  const [isDragging, setIsDragging] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync local state to store when NOT dragging
  useEffect(() => {
    if (!isDragging) setLocalValue(storeValue);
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

      // Debounce the API call
      if (debounceRef.current) clearTimeout(debounceRef.current);

      if (!active) {
        // Send immediately on release
        dispatch(setFeatureValue({ deviceId, featureId: dialFeature.id, value: newVal }));
      } else {
        // Throttle while dragging (50ms)
        debounceRef.current = setTimeout(() => {
          dispatch(setFeatureValue({ deviceId, featureId: dialFeature.id, value: newVal }));
        }, 50);
      }
    }
  });

  const displayValue = isDragging ? localValue : storeValue;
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
        className="bg-white rounded-[32px] soft-shadow p-7 touch-none cursor-grab active:cursor-grabbing select-none"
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
              className="transition-all duration-75" />

            {/* Progress arc */}
            <circle cx={CX} cy={CY} r={R} fill="none" stroke={`url(#${gradId})`} strokeWidth={7}
              strokeLinecap="round"
              strokeDasharray={`${filled} ${CIRC - filled}`}
              transform={`rotate(${ROT},${CX},${CY})`}
              className="transition-all duration-75 ease-out" />

            {/* Knob halo */}
            <circle cx={knob.x} cy={knob.y} r={14} fill={arcColor}
              opacity={0.15} filter={`url(#${filterId})`} className="transition-all duration-75" />

            {/* Knob */}
            <circle cx={knob.x} cy={knob.y} r={9} fill="white" stroke={arcColor} strokeWidth={2.5}
              style={{ filter: 'drop-shadow(0 2px 6px rgba(46,91,240,0.35))' }}
              className="transition-all duration-75" />
            <circle cx={knob.x} cy={knob.y} r={3.5} fill={arcColor} className="transition-all duration-75" />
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
