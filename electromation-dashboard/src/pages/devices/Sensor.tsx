import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import { getFeature } from '../../api/types';
import Header from '../../components/Header';
import DeviceAutomationsCard from '../../components/automations/DeviceAutomationsCard';
import { Thermometer, Droplets, Activity } from 'lucide-react';

interface SensorProps { deviceId: string }

export default function Sensor({ deviceId }: SensorProps) {
  const device = useSelector((s: RootState) => s.deviceApi.devices[deviceId]);
  
  const tempFeature = device ? getFeature(device, 'temperature') : undefined;
  const humFeature = device ? getFeature(device, 'humidity') : undefined;
  const motionFeature = device ? getFeature(device, 'motion') : undefined;

  // We explicitly avoid rendering a layout strobe for the occupancy motion feature based on the Phase 4 constraints.
  const hasMotion = motionFeature?.current_value === 'ON';

  return (
    <div className="flex flex-col min-h-screen animate-in fade-in slide-in-from-bottom-2 duration-300 pb-32 md:pb-10">
      <Header title={device?.name ?? 'Sensor Data'} deviceId={deviceId} />

      <div className="flex-1 max-w-4xl md:mx-auto md:w-full px-6 md:px-10 mt-6 space-y-6">
        
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          
          {tempFeature && (
            <div className="bg-white border border-gray-100 rounded-[32px] soft-shadow p-6 flex flex-col items-center justify-center aspect-square gap-3 transition-colors duration-300">
              <div className="w-14 h-14 rounded-full bg-orange-50 text-orange-500 flex items-center justify-center">
                <Thermometer size={28} />
              </div>
              <p className="text-gray-400 text-sm font-semibold uppercase tracking-wider text-center">Temperature</p>
              <h2 className="text-4xl font-bold text-gray-900">{tempFeature.current_value}<span className="text-2xl text-gray-400">°C</span></h2>
            </div>
          )}

          {humFeature && (
            <div className="bg-white border border-gray-100 rounded-[32px] soft-shadow p-6 flex flex-col items-center justify-center aspect-square gap-3 transition-colors duration-300">
              <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center">
                <Droplets size={28} />
              </div>
              <p className="text-gray-400 text-sm font-semibold uppercase tracking-wider text-center">Humidity</p>
              <h2 className="text-4xl font-bold text-gray-900">{humFeature.current_value}<span className="text-2xl text-gray-400">%</span></h2>
            </div>
          )}

          {motionFeature && (
            <div className={`rounded-[32px] soft-shadow p-6 flex flex-col items-center justify-center aspect-square gap-3 border ${hasMotion ? 'border-blue-500 bg-blue-50' : 'bg-white border-gray-100'}`}>
              <div className={`w-14 h-14 rounded-full flex items-center justify-center ${hasMotion ? 'bg-blue-500 text-white' : 'bg-green-50 text-green-500'}`}>
                <Activity size={28} />
              </div>
              <p className={`text-sm font-semibold uppercase tracking-wider text-center ${hasMotion ? 'text-blue-600' : 'text-gray-400'}`}>Motion</p>
              <h2 className="text-2xl font-bold text-center text-gray-900">
                {hasMotion ? 'Detected' : 'Clear'}
              </h2>
            </div>
          )}

        </div>

        <DeviceAutomationsCard deviceId={deviceId} />
      </div>
    </div>
  );
}
