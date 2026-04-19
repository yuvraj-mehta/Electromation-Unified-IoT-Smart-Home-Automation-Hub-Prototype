// @ts-nocheck
import { motion, AnimatePresence } from 'framer-motion';
import { Grid, Maximize2, Settings, Circle, Camera as CameraIcon, HardDrive, Play } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store/store';
import { setDeviceTrait } from '../../store/deviceSlice';
import Header from '../../components/Header';

interface CCTVProps { deviceId: string }

export default function CCTV({ deviceId }: CCTVProps) {
  const dispatch = useDispatch();
  const cctvData = useSelector((state: RootState) => state.app.devices[deviceId]);
  
  const activeTab = cctvData?.activeTab ?? 'live';
  const isRecording = cctvData?.isRecording ?? true;

  return (
    <div className="min-h-screen animate-in fade-in slide-in-from-bottom-2 duration-300 pb-32 md:pb-10">
      <Header title={cctvData?.name ?? 'CCTV'} />
      <div className="max-w-3xl md:mx-auto md:px-10 md:py-4 md:w-full">

      {/* Segmented Controls */}
      <div className="mx-6 mt-2 bg-[#f0f2f8] rounded-full p-1.5 flex shadow-[0_4px_20px_rgba(0,0,0,0.04)] relative">
        {(['live', 'recordings'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => dispatch(setDeviceTrait({ id: deviceId, trait: 'activeTab', val: tab }))}
            className="relative flex-1 py-2.5 rounded-full text-sm font-medium transition-colors z-10"
          >
            {activeTab === tab && (
              <motion.div
                layoutId="cctv-tab-indicator"
                className="absolute inset-0 bg-white rounded-full shadow"
                transition={{ type: 'spring', stiffness: 400, damping: 35 }}
              />
            )}
            <span className={`relative z-10 transition-colors duration-200 ${
              activeTab === tab ? 'text-gray-900' : 'text-gray-500'
            }`}>
              {tab === 'live' ? 'Live View' : 'Recordings'}
            </span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'live' ? (
          <motion.div 
            key="live"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="mt-6"
          >
            {/* Live Camera Grid Mock */}
            <div className="mx-6 rounded-[24px] overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.04)] bg-gray-900 aspect-[4/5] relative flex flex-col">
              
              {/* Camera 01 (Top Full) */}
              <div className="relative flex-1 bg-gradient-to-b from-[#2a3038] to-[#1e2329]">
                <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1554995207-c18c203602cb?q=80&w=800&auto=format&fit=crop')] bg-cover bg-center" />
                <div className="absolute top-4 left-4 right-4 flex justify-between items-center text-white/90">
                  <span className="text-xs tracking-wider font-semibold shadow-sm">CAMERA 01</span>
                  <div className="flex items-center gap-1.5 bg-black/30 backdrop-blur-md px-2 py-1 rounded-md">
                    <Circle size={8} className="text-red-500 fill-red-500 animate-pulse" />
                    <span className="text-[0.625rem] font-mono">00:03:25</span>
                  </div>
                </div>
              </div>

              {/* Camera 02 & 03 (Bottom Split) */}
              <div className="flex h-1/3 border-t border-black/50">
                {/* Camera 02 */}
                <div className="relative flex-1 border-r border-black/50 bg-gradient-to-tr from-[#3a453f] to-[#262c28]">
                  <div className="absolute top-2 left-3 flex justify-between items-center w-[calc(100%-24px)] text-white/90">
                    <span className="text-[0.625rem] font-semibold">CAMERA 02</span>
                    <Circle size={6} className="text-red-500 fill-red-500 animate-pulse" />
                  </div>
                  <button className="absolute bottom-3 left-3 bg-black/40 p-2 rounded-xl backdrop-blur-md text-white hover:bg-black/60 transition">
                    <Grid size={16} />
                  </button>
                </div>

                {/* Camera 03 */}
                <div className="relative flex-1 bg-gradient-to-bl from-[#2a3540] to-[#1f262e]">
                  <div className="absolute inset-0 opacity-40 bg-[url('https://images.unsplash.com/photo-1558002038-1055907df827?q=80&w=400&auto=format&fit=crop')] bg-cover bg-center" />
                  <div className="absolute top-2 left-3 flex justify-between items-center w-[calc(100%-24px)] text-white/90">
                    <span className="text-[0.625rem] font-semibold drop-shadow-md">CAMERA 03</span>
                    <Circle size={6} className="text-red-500 fill-red-500 animate-pulse shadow-md" />
                  </div>
                  <button className="absolute bottom-3 right-3 bg-black/40 p-2 rounded-xl backdrop-blur-md text-white hover:bg-black/60 transition">
                    <Maximize2 size={16} />
                  </button>
                </div>
              </div>

              {/* PTZ Controls Float */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/70 backdrop-blur-xl px-5 py-2.5 rounded-full flex items-center gap-2 border border-white/10 shadow-xl">
                <Settings size={14} className="text-gray-300" />
                <span className="text-xs font-semibold text-white/90">PTZ Controls</span>
              </div>
            </div>

            {/* Actions Block */}
            <div className="mx-6 mt-6 bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6 flex justify-between items-center">
              <div className="flex flex-col items-center gap-2 cursor-pointer" onClick={() => dispatch(setDeviceTrait({ id: deviceId, trait: 'isRecording', val: !isRecording }))}>
                <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors ${
                  isRecording ? 'bg-red-50 text-red-500' : 'bg-gray-50 text-gray-500'
                }`}>
                  <Circle size={20} className={isRecording ? "fill-red-500 animate-pulse" : "fill-gray-500 drop-shadow-sm"} />
                </div>
                <span className="text-[0.8125rem] font-medium text-gray-500">Record</span>
              </div>
              
              <div className="flex flex-col items-center gap-2 cursor-pointer">
                <div className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center text-gray-600 active:scale-95 transition-transform">
                  <CameraIcon size={20} />
                </div>
                <span className="text-[0.8125rem] font-medium text-gray-500">Capture</span>
              </div>

              <div className="flex flex-col items-center gap-2 cursor-pointer">
                <div className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center text-gray-600">
                  <HardDrive size={20} />
                </div>
                <span className="text-[0.8125rem] font-medium text-gray-500">Storage</span>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="recordings"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="mx-6 mt-6 flex flex-col gap-4"
          >
            {/* Mock Recordings List */}
            {[1, 2, 3].map((item) => (
              <div key={item} className="bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-4 flex gap-4 items-center">
                <div className="w-24 h-16 bg-gray-200 rounded-xl relative overflow-hidden">
                  <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                    <Play fill="white" className="text-white opacity-80" size={20} />
                  </div>
                </div>
                <div>
                  <h4 className="text-[0.9375rem] font-medium text-gray-900">Front Door Event</h4>
                  <p className="text-[0.8125rem] text-gray-500 mt-1">Today, {10 + item}:2{item} AM</p>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      </div>{/* max-w-3xl wrapper */}
    </div>
  );
}
