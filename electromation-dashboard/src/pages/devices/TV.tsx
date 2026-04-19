// @ts-nocheck
import { Tv, Volume2, SkipForward } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store/store';
import { togglePower, setValue } from '../../store/deviceSlice';
import Header from '../../components/Header';
import { motion } from 'framer-motion';

interface TVProps { deviceId: string }

const inputs = ['HDMI 1', 'HDMI 2', 'Netflix', 'YouTube'];

export default function TV({ deviceId }: TVProps) {
  const dispatch = useDispatch();
  const tvData = useSelector((state: RootState) => state.app.devices[deviceId]);
  const isOn = tvData?.isOn ?? false;
  const volume = tvData?.value ?? 50;

  return (
    <div className="min-h-screen animate-in fade-in slide-in-from-bottom-2 duration-300 pb-32 md:pb-10">
      <Header title={tvData?.name ?? 'Smart TV'} />
      <div className="max-w-3xl md:mx-auto md:px-10 md:py-6 md:grid md:grid-cols-2 md:gap-6 md:items-start md:w-full">

      {/* Power Card */}
      <div className="mx-6 mt-2 bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors ${isOn ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-400'}`}>
            <Tv size={24} strokeWidth={2.5} />
          </div>
          <div>
            <h3 className="app-section-title leading-tight mb-1">
              Power {isOn ? 'On' : 'Off'}
            </h3>
            <p className="text-gray-500 text-sm">Panasonic 55"</p>
          </div>
        </div>
        <motion.button
          onClick={() => dispatch(togglePower(deviceId))}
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

      {/* Volume Control */}
      <div className="mx-6 mt-4 bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6">
        <div className="flex items-center gap-3 mb-4">
          <Volume2 size={20} className="text-blue-600" />
          <h3 className="text-gray-900 font-semibold text-[0.9375rem]">Volume</h3>
          <span className="ml-auto text-blue-600 font-bold text-[1.125rem]">{volume}</span>
        </div>
        <input
          type="range" min={0} max={100} value={volume}
          onChange={(e) => dispatch(setValue({ id: deviceId, val: Number(e.target.value) }))}
          className="w-full accent-blue-600"
          disabled={!isOn}
        />
      </div>

      {/* Input Source */}
      <div className="mx-6 mt-4 bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6">
        <div className="flex items-center gap-3 mb-4">
          <SkipForward size={20} className="text-blue-600" />
          <h3 className="text-gray-900 font-semibold text-[0.9375rem]">Input Source</h3>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {inputs.map((src) => (
            <button
              key={src}
              disabled={!isOn}
              className={`py-3 rounded-[14px] text-sm font-semibold border-2 transition-colors ${!isOn ? 'border-gray-100 text-gray-300 bg-gray-50' : 'border-gray-200 text-gray-700 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50'}`}
            >
              {src}
            </button>
          ))}
        </div>
      </div>
      </div>{/* max-w-3xl wrapper */}
    </div>
  );
}
