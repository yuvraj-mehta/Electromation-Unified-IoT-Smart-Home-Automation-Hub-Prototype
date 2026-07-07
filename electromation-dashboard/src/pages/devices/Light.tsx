/**
 * Light.tsx — Phase 1 & 2 device page, server-wired.
 *
 * Implemented (LIVE):
 *   ✅ Power (on/off) via PowerSwitchCard
 *   ✅ Brightness (0-100%) via BrightnessDial
 *   ✅ Color (RGB Picker) via ColorPickerCard
 *   ✅ Scene Modes (Integrated Preset Logic)
 *   ✅ Real-time state from WebSocket
 *
 * Performance:
 *   - Atmospheric 500ms transitions on all commands.
 *   - 50ms debounced interaction layer for dials and pickers.
 */
import { useSelector, useDispatch } from 'react-redux';
import type { AppDispatch, RootState } from '../../store/store';
import { setFeatureValue } from '../../store/deviceApiSlice';
import { getFeature } from '../../api/types';
import Header from '../../components/Header';
import BrightnessDial from '../../components/BrightnessDial';
import PowerSwitchCard from '../../components/PowerSwitchCard';
import ColorPickerCard from '../../components/ColorPickerCard';
import DeviceAutomationsCard from '../../components/automations/DeviceAutomationsCard';
import DeviceSettingsCard from '../../components/DeviceSettingsCard';

interface LightProps { deviceId: string }

const scenes = [
  { name: 'Reading', emoji: '📖', value: 85, color: '#fde047' }, // warm yellow
  { name: 'Relax',   emoji: '🌅', value: 40, color: '#ffedd5' }, // sunset orange
  { name: 'Movie',   emoji: '🎬', value: 15, color: '#818cf8' }, // theater blue
  { name: 'Bright',  emoji: '☀️', value: 100, color: '#ffffff' }, // pure white
];

export default function Light({ deviceId }: LightProps) {
  const dispatch = useDispatch<AppDispatch>();
  const device   = useSelector((s: RootState) => s.deviceApi.devices[deviceId]);
  const brightnessFeature = device ? getFeature(device, 'brightness') : undefined;
  const powerFeature = device ? getFeature(device, 'power') : undefined;
  const colorFeature = device ? getFeature(device, 'color') : undefined;

  const applyScene = (value: number, color: string) => {
    if (brightnessFeature) {
      dispatch(setFeatureValue({ deviceId, featureId: brightnessFeature.id, value }));
    }
    if (colorFeature) {
      dispatch(setFeatureValue({ deviceId, featureId: colorFeature.id, value: color }));
    }
  };

  return (
    <div className="flex flex-col min-h-screen animate-in fade-in slide-in-from-bottom-2 duration-300 pb-32 md:pb-10">
      <Header title={device?.name ?? 'Light'} deviceId={deviceId} />

      {/* ── Desktop 2-col / Mobile stack ──────────────────────────────── */}
      <div className="flex-1 md:grid md:grid-cols-2 md:gap-6 md:items-start md:px-10 md:pt-6 max-w-4xl md:mx-auto md:w-full">

        {/* Left col — Brightness Dial (wired ✅) */}
        <div className="md:pt-0">
          {brightnessFeature && <BrightnessDial deviceId={deviceId} label="Brightness" />}
        </div>

        {/* Right col — Power + Scenes */}
        <div className="flex flex-col gap-4 px-6 md:px-0 mt-4 md:mt-4">
          {/* Power Switch (wired ✅) */}
          {powerFeature && <PowerSwitchCard deviceId={deviceId} />}

          {/* Scene Modes (wired ✅ — sets brightness via API) */}
          {brightnessFeature && (
            <div className="bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6">
              <h3 className="text-gray-900 font-semibold text-[0.9375rem] mb-4">Scene Modes</h3>
              <div className="grid grid-cols-4 gap-3">
                {scenes.map((scene) => (
                  <button
                    key={scene.name}
                    onClick={() => applyScene(scene.value, scene.color)}
                    className="flex flex-col items-center gap-2 py-4 px-2 rounded-[20px] border-2 border-transparent bg-gray-50 hover:border-[#2e5bf0]/40 hover:bg-blue-50 hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(46,91,240,0.1)] transition-all active:scale-95"
                  >
                    <span className="text-2xl">{scene.emoji}</span>
                    <span className="text-gray-700 text-[0.75rem] font-semibold">{scene.name}</span>
                    <span className="text-gray-400 text-[0.6875rem]">{scene.value}%</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Color Picker (wired ✅) */}
          {colorFeature && <ColorPickerCard deviceId={deviceId} />}

          {/* Device Settings */}
          <DeviceSettingsCard deviceId={deviceId} />

          {/* Automations Card */}
          <DeviceAutomationsCard deviceId={deviceId} />
        </div>
      </div>
    </div>
  );
}
