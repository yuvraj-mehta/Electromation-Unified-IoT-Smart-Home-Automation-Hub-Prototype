// @ts-nocheck
import { motion } from 'framer-motion';
import { Droplets } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store/store';
import { setDeviceTrait } from '../../store/deviceSlice';
import Header from '../../components/Header';

interface SprinklerProps { deviceId: string }

export default function Sprinkler({ deviceId }: SprinklerProps) {
  const dispatch = useDispatch();
  const spData = useSelector((state: RootState) => state.app.devices[deviceId]);
  
  const isOn = spData?.isOn ?? false;
  const isManual = spData?.isManual ?? false;
  const isAuto = spData?.isAuto ?? true;

  return (
    <div className="min-h-screen animate-in fade-in slide-in-from-bottom-2 duration-300 pb-32 md:pb-10">
      <Header title={spData?.name ?? 'Water Sprinkler'} />
      <div className="max-w-3xl md:mx-auto md:px-10 md:py-6 md:w-full">

      {/* Main Status Block */}
      <div className="mx-6 mt-2 bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
            <Droplets size={32} />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Water Sprinkler</h2>
            <p className="text-[0.9375rem] text-gray-500 mt-1">Garden Zone A</p>
          </div>
        </div>
        
        <div className="h-[1px] bg-gray-100 w-full mb-6" />
        
        <div className="flex items-center justify-between">
          <span className="text-base font-medium text-gray-900">Status</span>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => dispatch(setDeviceTrait({ id: deviceId, trait: 'isOn', val: !isOn }))}
            className={`px-6 py-2 rounded-full font-medium transition-colors ${
              isOn ? 'bg-blue-600 text-white' : 'bg-[#7A8A9E] text-white opacity-80'
            }`}
          >
            {isOn ? 'On' : 'Off'}
          </motion.button>
        </div>
      </div>

      {/* Manual Control Toggle */}
      <div className="mx-6 mt-4 bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6 flex flex-col justify-center">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-medium text-gray-900">Manual Control</h3>
            <p className="text-sm text-gray-500 mt-1">Turn sprinkler on or off manually</p>
          </div>
          
          <button
            onClick={() => dispatch(setDeviceTrait({ id: deviceId, trait: 'isManual', val: !isManual }))}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
               isManual ? 'bg-blue-600' : 'bg-gray-200'
            }`}
          >
            <motion.span
              layout
              className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
              animate={{ x: isManual ? 20 : 0 }}
            />
          </button>
        </div>
      </div>

      {/* Automatic Mode Toggle */}
      <div className="mx-6 mt-4 bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6 flex flex-col justify-center mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-medium text-gray-900">Automatic Mode</h3>
            <p className="text-sm text-gray-500 mt-1">Enable scheduled watering</p>
          </div>
          
          <button
            onClick={() => dispatch(setDeviceTrait({ id: deviceId, trait: 'isAuto', val: !isAuto }))}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
               isAuto ? 'bg-blue-600' : 'bg-gray-200'
            }`}
          >
            <motion.span
              layout
              className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
              animate={{ x: isAuto ? 20 : 0 }}
            />
          </button>
        </div>
      </div>
      
      </div>{/* max-w-3xl */}
    </div>
  );
}
