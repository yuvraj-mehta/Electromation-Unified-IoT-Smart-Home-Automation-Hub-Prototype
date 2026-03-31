import { useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useDrag } from '@use-gesture/react';
import { setValue } from '../store/deviceSlice';

interface BrightnessDialProps {
  deviceId?: string;
  label?: string;
}

// ─── Arc geometry ────────────────────────────────────────────────────────────
// Gap at the BOTTOM — conventional "knob/dial" orientation
// rotate(135) → arc starts at 7:30-clock, sweeps 270° CW to 4:30-clock
const CX = 100, CY = 100, R = 78;
const SWEEP = 270;
const ROT   = 135;
const CIRC  = 2 * Math.PI * R;
const TRACK = (SWEEP / 360) * CIRC;

function arcPt(deg: number) {
  const rad = (deg * Math.PI) / 180;
  return { x: CX + R * Math.cos(rad), y: CY + R * Math.sin(rad) };
}

export default function BrightnessDial({ deviceId = 'light', label = 'Brightness' }: BrightnessDialProps) {
  const dispatch    = useDispatch();
  const value: number = useSelector((state: any) => state.app.devices[deviceId]?.value ?? 75);
  const containerRef = useRef<HTMLDivElement>(null);

  // ── Drag handler ────────────────────────────────────────────────────────
  const bind = useDrag((state: any) => {
    const { xy: [x, y], active } = state;
    if (!active || !containerRef.current) return;
    const { left, top, width, height } = containerRef.current.getBoundingClientRect();
    let angle = (Math.atan2(y - top - height / 2, x - left - width / 2) * 180) / Math.PI;
    if (angle < 0) angle += 360;
    let mapped = angle - ROT;
    if (mapped < 0) mapped += 360;
    if (mapped <= SWEEP) {
      dispatch(setValue({ id: deviceId, val: Math.max(0, Math.min(100, Math.round((mapped / SWEEP) * 100))) }));
    }
  });

  // ── Derived values ───────────────────────────────────────────────────────
  const filled     = (value / 100) * TRACK;
  const knob       = arcPt(ROT + (value / 100) * SWEEP); // moving handle
  const gradId     = `d-grad-${deviceId}`;
  const filterId   = `d-glow-${deviceId}`;

  // Arc colour shifts warm when high, cool when low
  const arcColor   = value > 60 ? '#2e5bf0' : value > 30 ? '#3b82f6' : '#60a5fa';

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
              {/* Gradient along the arc direction */}
              <linearGradient id={gradId} x1="1" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor="#818cf8" />
                <stop offset="100%" stopColor={arcColor} />
              </linearGradient>

              {/* Soft blur for knob glow */}
              <filter id={filterId} x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="5" />
              </filter>
            </defs>

            {/* ① Track rail — full 270°, light */}
            <circle
              cx={CX} cy={CY} r={R}
              fill="none"
              stroke="#e8edf8"
              strokeWidth={7}
              strokeLinecap="round"
              strokeDasharray={`${TRACK} ${CIRC - TRACK}`}
              transform={`rotate(${ROT},${CX},${CY})`}
            />

            {/* ② Subtle glow behind progress arc */}
            <circle
              cx={CX} cy={CY} r={R}
              fill="none"
              stroke={arcColor}
              strokeWidth={12}
              strokeLinecap="round"
              strokeDasharray={`${filled} ${CIRC - filled}`}
              transform={`rotate(${ROT},${CX},${CY})`}
              opacity={0.18}
              filter={`url(#${filterId})`}
              className="transition-all duration-75"
            />

            {/* ③ Progress arc — crisp, gradient */}
            <circle
              cx={CX} cy={CY} r={R}
              fill="none"
              stroke={`url(#${gradId})`}
              strokeWidth={7}
              strokeLinecap="round"
              strokeDasharray={`${filled} ${CIRC - filled}`}
              transform={`rotate(${ROT},${CX},${CY})`}
              className="transition-all duration-75 ease-out"
            />

            {/* ④ Knob glow halo */}
            <circle
              cx={knob.x} cy={knob.y} r={14}
              fill={arcColor}
              opacity={0.15}
              filter={`url(#${filterId})`}
              className="transition-all duration-75"
            />

            {/* ⑤ Knob: white outer, gradient fill dot */}
            <circle
              cx={knob.x} cy={knob.y} r={9}
              fill="white"
              stroke={arcColor}
              strokeWidth={2.5}
              style={{ filter: 'drop-shadow(0 2px 6px rgba(46,91,240,0.35))' }}
              className="transition-all duration-75"
            />
            <circle
              cx={knob.x} cy={knob.y} r={3.5}
              fill={arcColor}
              className="transition-all duration-75"
            />
          </svg>

          {/* ── Center readout ─────────────────────────────────────────────── */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none gap-1">
            <span
              className="font-bold leading-none tabular-nums tracking-tight"
              style={{ fontSize: 'clamp(32px, 12vw, 44px)', color: '#1e293b' }}
            >
              {value}%
            </span>
            <span className="text-[0.8125rem] font-semibold text-gray-400 uppercase tracking-widest mt-1">
              {label}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
