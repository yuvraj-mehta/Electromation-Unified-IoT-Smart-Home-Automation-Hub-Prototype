/**
 * DevicePlaceholder — shown for device types not yet implemented server-side.
 *
 * FUTURE WORK (Phase 2):
 *   Fan, TV, Lock, Curtains, Router, Sprinkler, CCTV, Switches
 *   require server-side device type support before full wiring.
 */
import { useNavigate } from 'react-router-dom';
import { FlaskConical } from 'lucide-react';
import Header from '../../components/Header';

interface Props {
  /** Name of the device type for display */
  deviceType?: string;
  deviceName?: string;
  deviceId?: string;
}

export default function DevicePlaceholder({ deviceType, deviceName, deviceId }: Props) {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col min-h-screen bg-[#EEF0F8] animate-in fade-in duration-300">
      {/* Unified header handles back button and decommission logic if deviceId provided */}
      <Header title={deviceName ?? 'Device'} deviceId={deviceId} />

      {/* Future work notice */}
      <div className="flex flex-col items-center justify-center flex-1 px-8 text-center">
        <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center mb-6">
          <FlaskConical size={36} className="text-[#2e5bf0]" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Coming in Phase 2</h2>
        <p className="text-gray-500 text-[0.9375rem] leading-relaxed max-w-xs">
          <span className="font-semibold text-gray-700">{deviceType ? `"${deviceType}"` : 'This device type'}</span> control
          is not yet implemented in the server. It will be available in Phase 2.
        </p>
        <div className="mt-8 px-5 py-3 bg-amber-50 border border-amber-200 rounded-2xl text-amber-700 text-sm font-medium max-w-xs">
          🛠 Phase 2 roadmap: Fan · TV · Lock · Curtains · Router · Sprinkler · CCTV · Switches
        </div>
        <button
          onClick={() => navigate('/')}
          className="mt-8 px-6 py-3 bg-[#2e5bf0] text-white rounded-full font-medium text-[0.9375rem] shadow hover:bg-blue-700 transition-colors"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}
