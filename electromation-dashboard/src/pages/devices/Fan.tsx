import { AlignJustify } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { getFeature } from '../../api/types';
import type { RootState } from '../../store/store';
import { setFeatureValue } from '../../store/deviceApiSlice';
import PowerSwitchCard from '../../components/PowerSwitchCard';
import Header from '../../components/Header';
import SpeedDial from '../../components/SpeedDial';
import DeviceAutomationsCard from '../../components/automations/DeviceAutomationsCard';
import DeviceSettingsCard from '../../components/DeviceSettingsCard';

interface FanProps { deviceId: string }

import { PRESETS as speedPresets } from '../../components/SpeedDial';

export default function Fan({ deviceId }: FanProps) {
  const dispatch = useDispatch();
  const device = useSelector((state: RootState) => state.deviceApi.devices[deviceId]);

  const powerFeature = device ? getFeature(device, 'power') : undefined;
  const speedFeature = device ? getFeature(device, 'speed') : undefined;

  const currentSpeed = speedFeature ? Number(speedFeature.current_value ?? 0) : 0;

  const handlePresetClick = (value: number) => {
    if (speedFeature) {
      dispatch(setFeatureValue({ 
        deviceId, 
        featureId: speedFeature.id, 
        value 
      }) as any);
    }
  };

  return (
    <div className="flex flex-col min-h-screen animate-in slide-in-from-right-2 duration-300 pb-32 md:pb-10">
      <Header title={device?.name ?? 'Fan'} deviceId={deviceId} />

      {/* Desktop 2-col / Mobile stack */}
      <div className="flex-1 md:grid md:grid-cols-2 md:gap-6 md:items-start md:px-10 md:pt-6 max-w-4xl md:mx-auto md:w-full">

        {/* Left — Speed Dial */}
        <div className="md:pt-0">
          {speedFeature && <SpeedDial deviceId={deviceId} label="Fan Speed" featureType="speed" />}
        </div>

        {/* Right — Power + Mode + Presets */}
        <div className="flex flex-col gap-4 px-6 md:px-0 mt-4 md:mt-4">
          {/* Mode row (only if we have speed) */}
          {speedFeature && (
            <div className="bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] px-6 py-4 flex items-center gap-4">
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
            <div className="bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6">
              <h3 className="text-gray-900 font-semibold text-[0.9375rem] mb-4">Speed Presets</h3>
              <div className="grid grid-cols-4 gap-3">
                {speedPresets.filter(p => p.value > 0).map(p => {
                  const isActive = Math.abs(currentSpeed - p.value) < 5;
                  return (
                    <button 
                      key={p.label} 
                      onClick={() => handlePresetClick(p.value)}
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

          {/* Device Settings */}
          <DeviceSettingsCard deviceId={deviceId} />

          {/* Automations Card */}
          <DeviceAutomationsCard deviceId={deviceId} />
        </div>
      </div>
    </div>
  );
}
