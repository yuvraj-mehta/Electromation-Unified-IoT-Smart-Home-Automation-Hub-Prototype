import { useDispatch, useSelector } from 'react-redux';
import { Power } from 'lucide-react';
import { motion } from 'framer-motion';
import type { AppDispatch, RootState } from '../store/store';
import { setFeatureValue } from '../store/deviceApiSlice';
import { getFeature } from '../api/types';

interface PowerSwitchCardProps { deviceId: string }

export default function PowerSwitchCard({ deviceId }: PowerSwitchCardProps) {
  const dispatch = useDispatch<AppDispatch>();
  const device   = useSelector((s: RootState) => s.deviceApi.devices[deviceId]);

  const powerFeature = device ? getFeature(device, 'power') : undefined;
  const isOn = powerFeature?.current_value === 'ON';

  const handleToggle = () => {
    if (!powerFeature) return;
    dispatch(setFeatureValue({
      deviceId,
      featureId: powerFeature.id,
      value: isOn ? 'OFF' : 'ON',
    }));
  };

  return (
    <div className="mx-6 md:mx-0 bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6 flex items-center justify-between mb-4 md:mb-0 overflow-hidden hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition-all duration-300">
      <div className="flex items-center gap-4">
        <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors ${isOn ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-400'}`}>
          <Power size={24} strokeWidth={2.5} />
        </div>
        <div>
          <h3 className="app-section-title leading-tight mb-1">Switch {isOn ? 'On' : 'Off'}</h3>
          <p className="text-gray-500 text-sm">Device is currently {isOn ? 'ON' : 'OFF'}</p>
        </div>
      </div>
      <motion.button
        onClick={handleToggle}
        disabled={!powerFeature}
        className={`w-16 h-9 rounded-full p-1 flex items-center shadow-inner tap-highlight-transparent disabled:opacity-50 ${isOn ? 'bg-[#2e5bf0]' : 'bg-gray-200'}`}
        whileTap={{ scale: 0.9 }}
        transition={{ duration: 0.2 }}
      >
        <motion.div
          className="w-7 h-7 bg-white rounded-full shadow-md" layout initial={false}
          animate={{ x: isOn ? 28 : 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      </motion.button>
    </div>
  );
}
