import { useDispatch, useSelector } from 'react-redux';
import { Power } from 'lucide-react';
import { motion } from 'framer-motion';
import { togglePower } from '../store/deviceSlice';
import type { RootState } from '../store/store';

interface PowerSwitchCardProps { deviceId?: string }

export default function PowerSwitchCard({ deviceId = 'light' }: PowerSwitchCardProps) {
  const dispatch = useDispatch();
  const device = useSelector((state: RootState) => state.app.devices[deviceId]) || { isOn: false, value: 0 };
  const isPowerOn = device.isOn;

  return (
    /* mx-6 on mobile → mx-0 when inside a desktop column (parent controls horizontal margin) */
    <div className="mx-6 md:mx-0 bg-white rounded-[32px] soft-shadow p-6 flex items-center justify-between mb-4 md:mb-0 overflow-hidden hover:shadow-lg transition-shadow">
      <div className="flex items-center gap-4">
        <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors ${isPowerOn ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-400'}`}>
          <Power size={24} strokeWidth={2.5} />
        </div>
        <div>
          <h3 className="text-gray-900 font-semibold text-lg leading-tight mb-1">Switch {isPowerOn ? 'On' : 'Off'}</h3>
          <p className="text-gray-500 text-sm">Device is currently {isPowerOn ? 'ON' : 'OFF'}</p>
        </div>
      </div>
      <motion.button
        onClick={() => dispatch(togglePower(deviceId))}
        className={`w-16 h-9 rounded-full p-1 flex items-center shadow-inner tap-highlight-transparent ${isPowerOn ? 'bg-blue-600' : 'bg-gray-200'}`}
        whileTap={{ scale: 0.9 }}
        transition={{ duration: 0.2 }}
      >
        <motion.div
          className="w-7 h-7 bg-white rounded-full shadow-md" layout initial={false}
          animate={{ x: isPowerOn ? 28 : 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      </motion.button>
    </div>
  );
}
