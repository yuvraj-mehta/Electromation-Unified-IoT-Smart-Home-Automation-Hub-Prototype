// @ts-nocheck
import { motion, AnimatePresence } from 'framer-motion';
import { Lock as LockIcon, Unlock as UnlockIcon, KeyRound } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store/store';
import { setDeviceTrait } from '../../store/deviceSlice';
import Header from '../../components/Header';

interface LockProps { deviceId: string }

export default function Lock({ deviceId }: LockProps) {
  const dispatch = useDispatch();
  const lockData = useSelector((state: RootState) => state.app.devices[deviceId]);
  const isLocked = lockData?.isLocked ?? true;

  return (
    <div className="min-h-screen animate-in fade-in slide-in-from-bottom-2 duration-300 pb-32 md:pb-10">
      <Header title={lockData?.name ?? 'Smart Lock'} />
      <div className="max-w-3xl md:mx-auto md:px-10 md:py-6">

      {/* Main Status Display */}
      <div className="mx-6 mt-2">
        <motion.div 
          layout
          className={`rounded-[24px] p-8 flex flex-col items-center justify-center transition-colors duration-500 ${
            isLocked ? 'bg-[#FFF0F0]' : 'bg-[#F0FFF4]'
          }`}
        >
          <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 transition-colors duration-500 ${
            isLocked ? 'bg-[#FFE4E4]' : 'bg-[#E4FFE9]'
          }`}>
            <AnimatePresence mode="wait">
              {isLocked ? (
                <motion.div
                  key="locked"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                >
                  <LockIcon size={40} className="text-[#FF3B30]" strokeWidth={2.5} />
                </motion.div>
              ) : (
                <motion.div
                  key="unlocked"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                >
                  <UnlockIcon size={40} className="text-[#34C759]" strokeWidth={2.5} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          <h2 className={`text-2xl font-semibold mb-2 transition-colors duration-500 ${
            isLocked ? 'text-[#FF3B30]' : 'text-[#34C759]'
          }`}>
            {isLocked ? 'Locked' : 'Unlocked'}
          </h2>
          
          <p className="text-[0.9375rem] text-gray-500">
            {isLocked ? 'Door is securely locked' : 'Door is open'}
          </p>
        </motion.div>
      </div>

      {/* Remote Control Actions */}
      <div className="mx-6 mt-6">
        <h3 className="text-[0.9375rem] font-medium text-gray-900 mb-4 px-2">Remote Control</h3>
        
        <div className="bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6 flex gap-4">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => dispatch(setDeviceTrait({ id: deviceId, trait: 'isLocked', val: true }))}
            className={`flex-1 flex flex-col items-center justify-center py-6 rounded-2xl border-2 transition-all duration-300 ${
              isLocked
                ? 'border-red-200 bg-red-50 text-red-400 opacity-60'
                : 'border-gray-200 bg-white text-gray-500 hover:bg-gray-50'
            }`}
            disabled={isLocked}
          >
            <LockIcon size={24} className="mb-3" />
            <span className="text-sm font-medium">Lock Door</span>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => dispatch(setDeviceTrait({ id: deviceId, trait: 'isLocked', val: false }))}
            className={`flex-1 flex flex-col items-center justify-center py-6 rounded-2xl border-2 transition-all duration-300 ${
              !isLocked
                ? 'border-[#34C759] bg-[#F0FFF4] text-[#34C759]'
                : 'border-[#34C759] bg-white text-[#34C759] hover:bg-[#F0FFF4]'
            }`}
            disabled={!isLocked}
          >
            <UnlockIcon size={24} className="mb-3" />
            <span className="text-sm font-medium">Unlock Door</span>
          </motion.button>
        </div>
      </div>

      {/* PIN Management */}
      <div className="mx-6 mt-6 bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6 flex items-center gap-4">
        <KeyRound size={24} className="text-blue-600" />
        <span className="text-[0.9375rem] font-medium text-gray-900">PIN Management</span>
      </div>
      
      </div>
    </div>
  );
}
