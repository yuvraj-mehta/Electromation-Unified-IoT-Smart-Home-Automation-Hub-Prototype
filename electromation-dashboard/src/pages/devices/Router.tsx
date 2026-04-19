// @ts-nocheck
import { Wifi, Globe, Signal } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store/store';
import { togglePower } from '../../store/deviceSlice';
import Header from '../../components/Header';
import { motion } from 'framer-motion';

interface RouterProps { deviceId: string }

const connectedDevices = [
  { name: "Yuvraj's iPhone", ip: '192.168.1.5', signal: 95 },
  { name: 'Smart TV', ip: '192.168.1.8', signal: 80 },
  { name: 'Laptop', ip: '192.168.1.12', signal: 70 },
];

export default function Router({ deviceId }: RouterProps) {
  const dispatch = useDispatch();
  const routerData = useSelector((state: RootState) => state.app.devices[deviceId]);
  const isOn = routerData?.isOn ?? true;

  return (
    <div className="min-h-screen animate-in fade-in slide-in-from-bottom-2 duration-300 pb-32 md:pb-10">
      <Header title={routerData?.name ?? 'Wi-Fi Router'} />
      <div className="max-w-3xl md:mx-auto md:px-10 md:py-6 md:w-full">

        {/* Status Card */}
        <div className="mx-6 mt-2 bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors ${isOn ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-400'}`}>
              <Wifi size={24} strokeWidth={2.5} />
            </div>
            <div>
              <h3 className="text-gray-900 font-semibold text-lg leading-tight mb-1">
                {isOn ? 'Online' : 'Offline'}
              </h3>
              <p className="text-gray-500 text-sm">TP-Link Archer AX90</p>
            </div>
          </div>
          <motion.button
            onClick={() => dispatch(togglePower('router'))}
            whileTap={{ scale: 0.9 }}
            className={`w-16 h-9 rounded-full p-1 flex items-center shadow-inner tap-highlight-transparent ${isOn ? 'bg-blue-600' : 'bg-gray-200'}`}
          >
            <motion.div
              className="w-7 h-7 bg-white rounded-full shadow-md"
              layout initial={false}
              animate={{ x: isOn ? 28 : 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            />
          </motion.button>
        </div>

        {/* Network Info */}
        <div className="mx-6 mt-4 bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6">
          <div className="flex items-center gap-3 mb-5">
            <Globe size={20} className="text-blue-600" />
            <h3 className="text-gray-900 font-semibold text-[0.9375rem]">Network Info</h3>
          </div>
          <div className="flex flex-col gap-3">
            {[
              { label: 'Network Name', value: 'Electromations_5G' },
              { label: 'Band', value: '5 GHz (Wi-Fi 6)' },
              { label: 'IP Address', value: '192.168.1.1' },
              { label: 'Connected Devices', value: `${connectedDevices.length} devices` },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between py-1 border-b border-gray-50 last:border-0">
                <span className="text-gray-500 text-sm font-medium">{label}</span>
                <span className="text-gray-900 text-sm font-semibold">{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Connected Devices */}
        <div className="mx-6 mt-4 bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6">
          <div className="flex items-center gap-3 mb-5">
            <Signal size={20} className="text-blue-600" />
            <h3 className="text-gray-900 font-semibold text-[0.9375rem]">Connected Devices</h3>
          </div>
          <div className="flex flex-col gap-4">
            {connectedDevices.map((dev) => (
              <div key={dev.name} className="flex items-center justify-between">
                <div>
                  <p className="text-gray-900 text-sm font-semibold">{dev.name}</p>
                  <p className="text-gray-400 text-[0.75rem] font-medium mt-0.5">{dev.ip}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className={`w-2 h-2 rounded-full ${dev.signal > 80 ? 'bg-green-400' : 'bg-yellow-400'}`} />
                  <span className="text-[0.8125rem] font-semibold text-gray-500">{dev.signal}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>{/* max-w-3xl */}
    </div>
  );
}
