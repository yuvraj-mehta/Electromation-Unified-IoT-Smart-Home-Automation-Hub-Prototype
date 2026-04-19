// @ts-nocheck
import { motion } from 'framer-motion';
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Power } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store/store';
import { setDeviceTrait } from '../../store/deviceSlice';
import Header from '../../components/Header';

interface CurtainsProps { deviceId: string }

export default function Curtains({ deviceId }: CurtainsProps) {
  const dispatch = useDispatch();
  const curtainsData = useSelector((state: RootState) => state.app.devices[deviceId]);
  
  const status = curtainsData?.value ?? 40;
  const isAuto = curtainsData?.isAuto ?? false;

  // Redux D-pad handler
  const handleMove = (direction: 'up' | 'down' | 'left' | 'right') => {
    let newStatus = status;
    if (direction === 'up') newStatus = Math.min(100, status + 10);
    if (direction === 'down') newStatus = Math.max(0, status - 10);
    
    if (newStatus !== status) {
      dispatch(setDeviceTrait({ id: deviceId, trait: 'value', val: newStatus }));
    }
  };

  const getStatusText = () => {
    if (status === 0) return 'Fully Closed';
    if (status === 100) return 'Fully Open';
    return 'Partially Open';
  };

  return (
    <div className="min-h-screen animate-in fade-in slide-in-from-bottom-2 duration-300 pb-32 md:pb-10">
      <Header title={curtainsData?.name ?? 'Curtains'} />
      <div className="max-w-3xl md:mx-auto md:px-10 md:py-6 md:w-full">
      
      {/* Status Card */}
      <div className="mx-6 mt-2 bg-[#F3F7FA] rounded-[24px] p-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
            <div className="w-4 h-4 rounded-full border-2 border-blue-600 flex items-center justify-center">
              <div className="w-1.5 h-1.5 bg-blue-600 rounded-full" />
            </div>
          </div>
          <div>
            <h3 className="text-[0.9375rem] font-medium text-gray-900">Current Status</h3>
            <p className="text-[0.8125rem] text-blue-600 font-medium">{getStatusText()}</p>
          </div>
        </div>
        <span className="text-2xl font-semibold text-gray-900">{status}%</span>
      </div>

      {/* Manual Control D-Pad */}
      <div className="mx-6 mt-4 bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6 flex flex-col items-center">
        <h3 className="text-[0.9375rem] font-medium text-gray-900 mb-8 self-center">Manual Control</h3>
        
        <div className="relative w-48 h-48 flex items-center justify-center">
          <motion.button 
            whileTap={{ scale: 0.9 }}
            onClick={() => handleMove('up')}
            className="absolute top-0 w-16 h-12 bg-blue-600 text-white rounded-t-full flex items-center justify-center hover:bg-blue-700 transition"
          >
            <ChevronUp size={32} />
          </motion.button>
          
          <motion.button 
            whileTap={{ scale: 0.9 }}
            onClick={() => handleMove('left')}
            className="absolute left-0 w-12 h-16 bg-blue-600 text-white rounded-l-full flex items-center justify-center hover:bg-blue-700 transition"
          >
             <ChevronLeft size={32} />
          </motion.button>
          
          <motion.button 
            whileTap={{ scale: 0.9 }}
            className="absolute w-16 h-16 bg-white border-2 border-blue-600 text-blue-600 rounded-full flex items-center justify-center hover:bg-blue-50 transition z-10"
          >
             <Power size={28} />
          </motion.button>

          <motion.button 
            whileTap={{ scale: 0.9 }}
            onClick={() => handleMove('right')}
            className="absolute right-0 w-12 h-16 bg-blue-600 text-white rounded-r-full flex items-center justify-center hover:bg-blue-700 transition"
          >
             <ChevronRight size={32} />
          </motion.button>
          
          <motion.button 
            whileTap={{ scale: 0.9 }}
            onClick={() => handleMove('down')}
            className="absolute bottom-0 w-16 h-12 bg-blue-600 text-white rounded-b-full flex items-center justify-center hover:bg-blue-700 transition"
          >
             <ChevronDown size={32} />
          </motion.button>
        </div>
        <div className="h-4" />
      </div>

      {/* Automatic Mode Toggle */}
      <div className="mx-6 mt-4 bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center">
             <div className="w-4 h-4 rounded-full border-2 border-gray-400" />
          </div>
          <div>
            <h3 className="text-[0.9375rem] font-medium text-gray-900">Automatic Mode</h3>
            <p className="text-[0.8125rem] text-gray-500 mt-0.5">Manual control only</p>
          </div>
        </div>
        
        {/* iOS-style toggle */}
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
      
      {/* Schedule Placeholder */}
      <div className="mx-6 mt-4 bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6 mb-8 opacity-50">
        <h3 className="text-lg font-medium text-gray-900">Schedule</h3>
        <div className="h-10" />
      </div>

      </div>{/* max-w-3xl */}
    </div>
  );
}
