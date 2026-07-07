import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import type { AppDispatch, RootState } from '../../store/store';
import { setFeatureValue } from '../../store/deviceApiSlice';
import Header from '../../components/Header';
import DeviceAutomationsCard from '../../components/automations/DeviceAutomationsCard';
import DeviceSettingsCard from '../../components/DeviceSettingsCard';

interface SwitchesProps { deviceId: string }

export default function Switches({ deviceId }: SwitchesProps) {
  const dispatch = useDispatch<AppDispatch>();
  const device = useSelector((state: RootState) => state.deviceApi.devices[deviceId]);
  
  // Provide a fallback if no power features exist yet
  const switches = device?.features.filter(f => f.type === 'power') ?? [];

  const toggleSwitch = (featureId: string, currentVal: string) => {
    dispatch(setFeatureValue({ 
      deviceId, 
      featureId, 
      value: currentVal === 'ON' ? 'OFF' : 'ON' 
    }));
  };

  return (
    <div className="min-h-screen animate-in fade-in slide-in-from-bottom-2 duration-300 pb-32 md:pb-10">
      <Header title={device?.name ?? 'Switches'} deviceId={deviceId} />
      <div className="max-w-3xl md:mx-auto md:px-10 md:py-6 md:w-full">

      {/* Switch List */}
      <div className="mx-6 mt-2 flex flex-col gap-3">
        {switches.map((s) => (
          <motion.div
            key={s.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-5 flex items-center justify-between"
          >
            <div className="flex items-center gap-4">
              {/* Icon Bubble */}
              <div className="app-icon-bubble bg-blue-50 text-blue-600">
                <Zap size={20} className={s.current_value === 'ON' ? "fill-blue-600" : ""} />
              </div>
              
              {/* Info Text */}
              <div>
                <h3 className="text-base font-medium text-gray-900">{s.name}</h3>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className={`text-[0.75rem] font-semibold tracking-wider ${
                    s.current_value === 'ON' ? 'text-green-500' : 'text-gray-400'
                  }`}>
                    {s.current_value === 'ON' ? 'ON' : 'OFF'}
                  </span>
                </div>
              </div>
            </div>

            {/* iOS-style toggle */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => toggleSwitch(s.id, s.current_value || 'OFF')}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  s.current_value === 'ON' ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <motion.span
                  layout
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
                  animate={{ x: s.current_value === 'ON' ? 20 : 0 }}
                />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
      
      {/* Device Settings */}
      <div className="mx-6 mt-6">
        <DeviceSettingsCard deviceId={deviceId} />
      </div>
      
      {/* Automations Card */}
      <div className="mx-6 mt-6">
        <DeviceAutomationsCard deviceId={deviceId} />
      </div>

      </div>{/* max-w-3xl */}
    </div>
  );
}
