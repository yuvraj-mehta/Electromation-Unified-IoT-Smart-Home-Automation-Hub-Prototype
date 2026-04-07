import { AlignJustify } from 'lucide-react';
import { useSelector } from 'react-redux';
import { getFeature } from '../../api/types';
import type { RootState } from '../../store/store';
import PowerSwitchCard from '../../components/PowerSwitchCard';
import Header from '../../components/Header';
import BrightnessDial from '../../components/BrightnessDial';

interface FanProps { deviceId: string }

const speedPresets = [
  { label: 'Low',    value: 25 },
  { label: 'Medium', value: 55 },
  { label: 'High',   value: 80 },
  { label: 'Max',    value: 100 },
];

export default function Fan({ deviceId }: FanProps) {
  const device = useSelector((state: RootState) => state.deviceApi.devices[deviceId]);

  const powerFeature = device ? getFeature(device, 'power') : undefined;
  const speedFeature = device ? getFeature(device, 'speed') : undefined;

  return (
    <div className="flex flex-col min-h-screen animate-in slide-in-from-right-2 duration-300 pb-32 md:pb-10">
      <Header title={device?.name ?? 'Fan'} deviceId={deviceId} />

      {/* Desktop 2-col / Mobile stack */}
      <div className="flex-1 md:grid md:grid-cols-2 md:gap-6 md:items-start md:px-10 md:pt-6 max-w-4xl md:mx-auto md:w-full">

        {/* Left — Speed Dial */}
        <div className="md:pt-0">
          {speedFeature && <BrightnessDial deviceId={deviceId} label="Fan Speed" featureType="speed" />}
        </div>

        {/* Right — Power + Mode + Presets */}
        <div className="flex flex-col gap-4 px-6 md:px-0 mt-4 md:mt-4">
          {/* Mode row (only if we have speed) */}
          {speedFeature && (
            <div className="bg-white rounded-[32px] soft-shadow px-6 py-4 flex items-center gap-4">
              <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center text-gray-400">
                <AlignJustify size={20} />
              </div>
              <div>
                <h2 className="text-gray-900 font-semibold mb-0.5">Mode</h2>
                <p className="text-gray-500 text-[0.8125rem]">Auto mode active</p>
              </div>
            </div>
          )}

          {powerFeature && <PowerSwitchCard deviceId={deviceId} />}

          {/* Speed presets */}
          {speedFeature && (
            <div className="bg-white rounded-[32px] soft-shadow p-6">
              <h3 className="text-gray-900 font-semibold text-[0.9375rem] mb-4">Speed Presets</h3>
              <div className="grid grid-cols-4 gap-3">
                {speedPresets.map(p => (
                  <button key={p.label} className="flex flex-col items-center gap-1.5 py-3 rounded-2xl border-2 border-gray-100 bg-gray-50 hover:border-[#2e5bf0]/40 hover:bg-blue-50 transition-all">
                    <span className="text-gray-700 text-[0.8125rem] font-semibold">{p.label}</span>
                    <span className="text-gray-400 text-[0.6875rem]">{p.value}%</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
