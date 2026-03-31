import { motion } from 'framer-motion';
import { Clock, Zap } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store/store';
import { setDeviceTrait } from '../../store/deviceSlice';
import Header from '../../components/Header';

interface SwitchesProps { deviceId: string }

export default function Switches({ deviceId }: SwitchesProps) {
  const dispatch = useDispatch();
  const switchesData = useSelector((state: RootState) => state.app.devices[deviceId]);
  const switches = switchesData?.children ?? [];

  const toggleSwitch = (id: number) => {
    const updated = switches.map(s => 
      s.id === id ? { ...s, isOn: !s.isOn } : s
    );
    dispatch(setDeviceTrait({ id: 'switches', trait: 'children', val: updated }));
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 pb-32 md:pb-10">
      <Header title={switchesData?.name ?? 'Switches'} />
      <div className="max-w-3xl md:mx-auto md:px-10 md:py-6 md:w-full">

      {/* Switch List */}
      <div className="mx-6 mt-2 flex flex-col gap-3">
        {switches.map((s) => (
          <motion.div
            key={s.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-[24px] soft-shadow p-5 flex items-center justify-between"
          >
            <div className="flex items-center gap-4">
              {/* Icon Bubble */}
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center">
                <Zap size={20} className={s.isOn ? "fill-blue-600" : ""} />
              </div>
              
              {/* Info Text */}
              <div>
                <h3 className="text-base font-medium text-gray-900">{s.name}</h3>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className={`text-[0.75rem] font-semibold tracking-wider ${
                    s.isOn ? 'text-green-500' : 'text-gray-400'
                  }`}>
                    {s.isOn ? 'ON' : 'OFF'}
                  </span>
                  
                  {s.isScheduled && (
                    <>
                      <Clock size={12} className="text-blue-500 ml-1" />
                      <span className="text-[0.75rem] text-blue-600">Scheduled</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* iOS-style toggle */}
            <div className="flex items-center gap-3">
              {s.isScheduled && (
                <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Clock size={16} />
                </div>
              )}
              <button
                onClick={() => toggleSwitch(s.id)}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  s.isOn ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <motion.span
                  layout
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
                  animate={{ x: s.isOn ? 20 : 0 }}
                />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
      
      </div>{/* max-w-3xl */}
    </div>
  );
}
