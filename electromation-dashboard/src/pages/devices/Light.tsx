import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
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
  const device = useSelector((state: RootState) => state.app.devices[deviceId]);

  return (
    <div className="flex flex-col min-h-screen animate-in fade-in slide-in-from-bottom-2 duration-300 pb-32 md:pb-10">
      <Header title={device?.name ?? 'Light'} />

      {/* ── Desktop 2-col / Mobile stack ──────────────────────────────── */}
      <div className="flex-1 md:grid md:grid-cols-2 md:gap-6 md:items-start md:px-10 md:pt-6 max-w-4xl md:mx-auto md:w-full">

        {/* Left col — Dial */}
        <div className="md:pt-0">
          <BrightnessDial deviceId={deviceId} label="Brightness" />
        </div>

        {/* Right col — Power + Scenes */}
        <div className="flex flex-col gap-4 px-6 md:px-0 mt-4 md:mt-4">
          <PowerSwitchCard deviceId={deviceId} />

          {/* Scene Modes */}
          <div className="bg-white rounded-[32px] soft-shadow p-6">
            <h3 className="text-gray-900 font-semibold text-[0.9375rem] mb-4">Scene Modes</h3>
            <div className="grid grid-cols-4 gap-3">
              {scenes.map((scene) => (
                <button
                  key={scene.name}
                  className="flex flex-col items-center gap-2 py-4 px-2 rounded-2xl border-2 border-gray-100 bg-gray-50 hover:border-[#2e5bf0]/40 hover:bg-blue-50 transition-all"
                >
                  <span className="text-2xl">{scene.emoji}</span>
                  <span className="text-gray-700 text-[0.75rem] font-semibold">{scene.name}</span>
                  <span className="text-gray-400 text-[0.6875rem]">{scene.value}%</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
