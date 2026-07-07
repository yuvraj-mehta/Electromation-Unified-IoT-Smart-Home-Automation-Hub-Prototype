/**
 * GenericDevice.tsx
 *
 * Universal device detail page — renders UI based on what feature types EXIST
 * on the device, not what device.type is.
 *
 * Control features (read_only = 0):
 *   power      → PowerSwitchCard
 *   brightness → BrightnessDial + Scene Modes
 *   speed      → SpeedDial + Speed Presets
 *   color      → ColorPickerCard
 *
 * Sensor features (read_only = 1):
 *   temperature → temperature card
 *   humidity    → humidity card
 *   motion      → occupancy card
 *
 * This is the destination for all newly-commissioned Matter devices.
 * Existing devices continue to route to their legacy typed pages.
 */

import { useSelector, useDispatch } from 'react-redux';
import type { AppDispatch, RootState } from '../../store/store';
import { setFeatureValue } from '../../store/deviceApiSlice';
import { getFeature } from '../../api/types';
import type { DeviceFeature } from '../../api/types';
import Header from '../../components/Header';
import BrightnessDial from '../../components/BrightnessDial';
import SpeedDial from '../../components/SpeedDial';
import PowerSwitchCard from '../../components/PowerSwitchCard';
import ColorPickerCard from '../../components/ColorPickerCard';
import DeviceAutomationsCard from '../../components/automations/DeviceAutomationsCard';
import DeviceSettingsCard from '../../components/DeviceSettingsCard';
import { PRESETS as speedPresets } from '../../components/SpeedDial';
import { Thermometer, Droplets, Activity, Wifi, ShieldAlert } from 'lucide-react';

interface GenericDeviceProps {
  deviceId: string;
}

// ── Scene Modes (shown when brightness feature is present) ──────────────────
const scenes = [
  { name: 'Reading', emoji: '📖', value: 85,  color: '#fde047' },
  { name: 'Relax',   emoji: '🌅', value: 40,  color: '#ffedd5' },
  { name: 'Movie',   emoji: '🎬', value: 15,  color: '#818cf8' },
  { name: 'Bright',  emoji: '☀️', value: 100, color: '#ffffff' },
];

// ── Sensor Cards ─────────────────────────────────────────────────────────────

function TemperatureCard({ feature }: { feature: DeviceFeature }) {
  const val = feature.current_value ?? '—';
  return (
    <div className="bg-white border border-gray-100 rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[0.75rem] font-semibold uppercase tracking-[0.24em] text-orange-500">
            Temperature
          </p>
          <h2 className="mt-2 text-4xl font-bold text-gray-900">
            {val}<span className="text-2xl ml-1">°C</span>
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Live from{' '}
            <span className="font-semibold text-gray-700">TemperatureMeasurement</span> cluster
          </p>
        </div>
        <div className="w-16 h-16 rounded-full bg-orange-50 flex items-center justify-center shrink-0">
          <Thermometer size={32} className="text-orange-500" strokeWidth={2} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 mt-5">
        <div className="rounded-2xl bg-gray-50 border border-gray-100 px-4 py-3">
          <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-gray-400">Min</p>
          <p className="mt-1 text-sm font-bold text-gray-900">{feature.min_value}°C</p>
        </div>
        <div className="rounded-2xl bg-gray-50 border border-gray-100 px-4 py-3">
          <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-gray-400">Max</p>
          <p className="mt-1 text-sm font-bold text-gray-900">{feature.max_value}°C</p>
        </div>
      </div>
    </div>
  );
}

function HumidityCard({ feature }: { feature: DeviceFeature }) {
  const val = feature.current_value ?? '—';
  const pct = Number(val);
  return (
    <div className="bg-white border border-gray-100 rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[0.75rem] font-semibold uppercase tracking-[0.24em] text-blue-500">
            Humidity
          </p>
          <h2 className="mt-2 text-4xl font-bold text-gray-900">
            {val}<span className="text-2xl ml-1">%</span>
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Live from{' '}
            <span className="font-semibold text-gray-700">RelativeHumidityMeasurement</span> cluster
          </p>
        </div>
        <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
          <Droplets size={32} className="text-blue-500" strokeWidth={2} />
        </div>
      </div>
      {/* Progress bar */}
      <div className="mt-5">
        <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-blue-400 transition-all duration-500"
            style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
          />
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-[0.6875rem] text-gray-400">0%</span>
          <span className="text-[0.6875rem] text-gray-400">100%</span>
        </div>
      </div>
    </div>
  );
}

function MotionCard({ feature }: { feature: DeviceFeature }) {
  const isOccupied = feature.current_value === 'ON';
  const statusTone = isOccupied
    ? 'border-blue-500 bg-blue-50'
    : 'border-gray-100 bg-white';

  return (
    <div className={`rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6 border ${statusTone}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[0.75rem] font-semibold uppercase tracking-[0.24em] text-blue-500">
            PIR Occupancy
          </p>
          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            {isOccupied ? 'Occupied' : 'Clear'}
          </h2>
          <p className="mt-2 text-sm text-gray-500 max-w-xs leading-relaxed">
            Live from{' '}
            <span className="font-semibold text-gray-700">OccupancySensing</span> cluster
          </p>
        </div>
        <div
          className={`w-16 h-16 rounded-full flex items-center justify-center shrink-0 ${
            isOccupied ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-500'
          }`}
        >
          <Activity size={30} strokeWidth={2.2} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 mt-5">
        <div className="rounded-2xl bg-white/70 border border-white/60 px-4 py-3">
          <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-gray-400">Live State</p>
          <p className="mt-1 text-sm font-bold text-gray-900">
            {isOccupied ? 'Motion detected' : 'No motion'}
          </p>
        </div>
        <div className="rounded-2xl bg-white/70 border border-white/60 px-4 py-3">
          <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-gray-400">Transport</p>
          <p className="mt-1 text-sm font-bold text-gray-900 flex items-center gap-1.5">
            <Wifi size={14} className="text-blue-500" /> Matter live
          </p>
        </div>
      </div>
      <div className="mt-3 bg-white border border-gray-100 rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] px-4 py-3 flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isOccupied ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-500'}`}>
          <ShieldAlert size={20} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900">OccupancySensing.Occupancy</p>
        </div>
        <span className={`text-xs font-bold uppercase tracking-[0.24em] px-3 py-1.5 rounded-full border ${
          isOccupied ? 'bg-blue-50 border-blue-100 text-blue-600' : 'bg-gray-50 border-gray-100 text-gray-500'
        }`}>
          {isOccupied ? 'Occupied' : 'Clear'}
        </span>
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function GenericDevice({ deviceId }: GenericDeviceProps) {
  const dispatch = useDispatch<AppDispatch>();
  const device = useSelector((s: RootState) => s.deviceApi.devices[deviceId]);

  // ── Feature presence checks ──────────────────────────────────────────────
  const powerFeature      = device ? getFeature(device, 'power')       : undefined;
  const brightnessFeature = device ? getFeature(device, 'brightness')  : undefined;
  const speedFeature      = device ? getFeature(device, 'speed')       : undefined;
  const colorFeature      = device ? getFeature(device, 'color')       : undefined;
  const tempFeature       = device ? getFeature(device, 'temperature') : undefined;
  const humidityFeature   = device ? getFeature(device, 'humidity')    : undefined;
  const motionFeature     = device ? getFeature(device, 'motion')      : undefined;

  const hasSensorSection = !!(tempFeature || humidityFeature || motionFeature);
  const hasControlSection = !!(
    (powerFeature && !powerFeature.read_only) ||
    brightnessFeature ||
    speedFeature ||
    colorFeature
  );

  const currentSpeed = speedFeature ? Number(speedFeature.current_value ?? 0) : 0;

  const applyScene = (value: number, color: string) => {
    if (brightnessFeature)
      dispatch(setFeatureValue({ deviceId, featureId: brightnessFeature.id, value }));
    if (colorFeature)
      dispatch(setFeatureValue({ deviceId, featureId: colorFeature.id, value: color }));
  };

  const handleSpeedPreset = (value: number) => {
    if (speedFeature)
      dispatch(setFeatureValue({ deviceId, featureId: speedFeature.id, value }) as any);
  };

  return (
    <div className="flex flex-col min-h-screen animate-in fade-in slide-in-from-bottom-2 duration-300 pb-32 md:pb-10">
      <Header title={device?.name ?? 'Device'} deviceId={deviceId} />

      <div className="flex-1 max-w-4xl md:mx-auto md:w-full">

        {/* ── Control section (writable features) ─────────────────────────── */}
        {hasControlSection && (
          <div className="md:grid md:grid-cols-2 md:gap-6 md:px-10 md:pt-6 md:items-start">

            {/* Dials — left col on desktop */}
            <div>
              {brightnessFeature && (
                <BrightnessDial deviceId={deviceId} label="Brightness" />
              )}
              {speedFeature && !brightnessFeature && (
                <SpeedDial deviceId={deviceId} label="Fan Speed" featureType="speed" />
              )}
            </div>

            {/* Cards — right col on desktop */}
            <div className="flex flex-col gap-4 px-6 md:px-0 mt-4 md:mt-4">
              {powerFeature && !powerFeature.read_only && (
                <PowerSwitchCard deviceId={deviceId} />
              )}

              {/* Scene Modes — when brightness exists */}
              {brightnessFeature && (
                <div className="bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6">
                  <h3 className="text-gray-900 font-semibold text-[0.9375rem] mb-4">Scene Modes</h3>
                  <div className="grid grid-cols-4 gap-3">
                    {scenes.map((scene) => (
                      <button
                        key={scene.name}
                        onClick={() => applyScene(scene.value, scene.color)}
                        className="flex flex-col items-center gap-2 py-4 px-2 rounded-2xl border-2 border-gray-100 bg-gray-50 hover:border-[#2e5bf0]/40 hover:bg-blue-50 transition-all active:scale-95"
                      >
                        <span className="text-2xl">{scene.emoji}</span>
                        <span className="text-gray-700 text-[0.75rem] font-semibold">{scene.name}</span>
                        <span className="text-gray-400 text-[0.6875rem]">{scene.value}%</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Color Picker */}
              {colorFeature && <ColorPickerCard deviceId={deviceId} />}

              {/* Speed Presets — when speed exists */}
              {speedFeature && (
                <div className="bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6">
                  <h3 className="text-gray-900 font-semibold text-[0.9375rem] mb-4">Speed Presets</h3>
                  <div className="grid grid-cols-4 gap-3">
                    {speedPresets.filter((p) => p.value > 0).map((p) => {
                      const isActive = Math.abs(currentSpeed - p.value) < 5;
                      return (
                        <button
                          key={p.label}
                          onClick={() => handleSpeedPreset(p.value)}
                          className={`flex flex-col items-center gap-1.5 py-3 rounded-2xl border-2 transition-all ${
                            isActive
                              ? 'border-[#2e5bf0] bg-blue-50/50 shadow-sm'
                              : 'border-gray-100 bg-gray-50 hover:border-[#2e5bf0]/40 hover:bg-blue-50'
                          }`}
                        >
                          <span className={`text-[0.8125rem] font-semibold ${isActive ? 'text-[#2e5bf0]' : 'text-gray-700'}`}>
                            {p.label}
                          </span>
                          <span className={`text-[0.6875rem] ${isActive ? 'text-blue-400' : 'text-gray-400'}`}>
                            {p.value}%
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Sensor section (read-only features) ─────────────────────────── */}
        {hasSensorSection && (
          <div className="flex flex-col gap-5 px-6 md:px-10 mt-6">
            {hasControlSection && (
              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-gray-200" />
                <span className="text-[0.75rem] font-semibold uppercase tracking-[0.18em] text-gray-400">
                  Sensor Readings
                </span>
                <div className="h-px flex-1 bg-gray-200" />
              </div>
            )}
            {tempFeature     && <TemperatureCard feature={tempFeature} />}
            {humidityFeature && <HumidityCard    feature={humidityFeature} />}
            {motionFeature   && <MotionCard      feature={motionFeature} />}
          </div>
        )}

        {/* ── Device Settings ──────────────────────────────────────────────── */}
        <div className="px-6 md:px-10 mt-6">
          <DeviceSettingsCard deviceId={deviceId} />
        </div>

        {/* ── Automations ─────────────────────────────────────────────────── */}
        <div className="px-6 md:px-10 mt-6">
          <DeviceAutomationsCard deviceId={deviceId} />
        </div>

      </div>
    </div>
  );
}
