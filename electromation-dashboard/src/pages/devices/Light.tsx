/**
 * Light.tsx — Phase 1 device page, server-wired.
 *
 * Implemented (LIVE):
 *   ✅ Power (on/off) via PowerSwitchCard
 *   ✅ Brightness (0-100%) via BrightnessDial
 *   ✅ Real-time state from WebSocket
 *
 * Future Work (Phase 2):
 *   🔜 Color picker — server supports it (#rrggbb feature),
 *      but no color picker UI component built yet.
 *      Scene presets currently set brightness locally only —
 *      will trigger actual API calls in Phase 2.
 */
import { useSelector, useDispatch } from 'react-redux';
import type { AppDispatch, RootState } from '../../store/store';
import { setFeatureValue } from '../../store/deviceApiSlice';
import { getFeature } from '../../api/types';
import Header from '../../components/Header';
import BrightnessDial from '../../components/BrightnessDial';
import PowerSwitchCard from '../../components/PowerSwitchCard';

interface LightProps { deviceId: string }

const scenes = [
  { name: 'Reading', emoji: '📖', value: 85 },
  { name: 'Relax',   emoji: '🌅', value: 40 },
  { name: 'Movie',   emoji: '🎬', value: 15 },
  { name: 'Bright',  emoji: '☀️', value: 100 },
];

export default function Light({ deviceId }: LightProps) {
  const dispatch = useDispatch<AppDispatch>();
  const device   = useSelector((s: RootState) => s.deviceApi.devices[deviceId]);
  const brightnessFeature = device ? getFeature(device, 'brightness') : undefined;
  const powerFeature = device ? getFeature(device, 'power') : undefined;
  const colorFeature = device ? getFeature(device, 'color') : undefined;

  const applyScene = (value: number) => {
    if (!brightnessFeature) return;
    dispatch(setFeatureValue({ deviceId, featureId: brightnessFeature.id, value }));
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
            <div className="bg-white rounded-[32px] soft-shadow p-6">
              <h3 className="text-gray-900 font-semibold text-[0.9375rem] mb-4">Scene Modes</h3>
              <div className="grid grid-cols-4 gap-3">
                {scenes.map((scene) => (
                  <button
                    key={scene.name}
                    onClick={() => applyScene(scene.value)}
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

          {/* Color Picker — Phase 2 future work */}
          {colorFeature && (
            <div className="bg-white rounded-[32px] soft-shadow p-6 opacity-60 relative overflow-hidden">
              <div className="absolute top-3 right-3 px-2 py-0.5 bg-amber-100 text-amber-700 text-[0.625rem] font-bold rounded-full uppercase tracking-wide">
                Phase 2
              </div>
              <h3 className="text-gray-400 font-semibold text-[0.9375rem] mb-3">Color</h3>
              <div className="flex gap-3">
                {['#ffffff', '#ffd700', '#ff6b6b', '#4ecdc4', '#2e5bf0', '#a78bfa'].map(c => (
                  <div key={c} className="w-8 h-8 rounded-full border-2 border-gray-200 cursor-not-allowed"
                    style={{ background: c }} title="Color picker coming in Phase 2" />
                ))}
              </div>
              <p className="text-gray-400 text-[0.75rem] mt-2">Color control coming in Phase 2</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
