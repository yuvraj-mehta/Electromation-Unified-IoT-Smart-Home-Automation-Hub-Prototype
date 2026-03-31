import { useState } from 'react';
import { 
  ChevronLeft, Bluetooth, Wifi, Network, QrCode, Keyboard, 
  Lightbulb, Fan, Thermometer, Camera, Lock, Plug, Tv, Speaker, ChevronRight, CheckCircle2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

export default function AddDevice() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  
  // Form State
  const [, setPairingMethod] = useState('');
  const [deviceName, setDeviceName] = useState('');
  const [deviceNickname, setDeviceNickname] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('light');
  const [selectedRoom, setSelectedRoom] = useState('Living Room');

  const pairingOptions = [
    { id: 'bluetooth', title: 'Bluetooth', subtitle: 'Pair nearby devices via Bluetooth', icon: Bluetooth },
    { id: 'wifi', title: 'Wi-Fi', subtitle: 'Connect via Wi-Fi network', icon: Wifi },
    { id: 'lan', title: 'LAN (Ethernet)', subtitle: 'Connect via local network', icon: Network },
    { id: 'qr', title: 'QR Code Scan', subtitle: 'Scan device QR code', icon: QrCode },
    { id: 'manual', title: 'Manual Entry', subtitle: 'Enter device code manually', icon: Keyboard },
  ];

  const deviceIcons = [
    { id: 'light', label: 'Light', icon: Lightbulb },
    { id: 'fan', label: 'Fan', icon: Fan },
    { id: 'thermostat', label: 'Thermostat', icon: Thermometer },
    { id: 'camera', label: 'Camera', icon: Camera },
    { id: 'lock', label: 'Lock', icon: Lock },
    { id: 'plug', label: 'Plug', icon: Plug },
    { id: 'tv', label: 'TV', icon: Tv },
    { id: 'speaker', label: 'Speaker', icon: Speaker },
  ];

  const roomsList = ['Living Room', 'Bedroom', 'Kitchen', 'Bathroom', 'Home Office', 'Dining Room'];

  const handleNext = () => setStep(s => Math.min(s + 1, 4));
  const handleBack = () => {
    if (step > 1) setStep(s => s - 1);
    else navigate(-1);
  };

  const getHeaderTitle = () => {
    if (step === 1) return 'Add New Device';
    if (step === 2) return 'Device Name';
    if (step === 3) return 'Network Setup';
    return 'Configure Device';
  };

  return (
    <div className="flex flex-col min-h-screen animate-in fade-in duration-300 bg-[#f8f9fc] pb-32 overflow-x-hidden">
      <div className="bg-[#2563eb] pt-12 rounded-b-[32px] px-6 pb-6 text-white relative shadow-md z-10 flex items-center justify-between">
        <button onClick={handleBack} className="p-2 -ml-2 rounded-full bg-blue-700/50 hover:bg-blue-700 transition tap-highlight-transparent">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-xl font-medium tracking-tight text-center">{getHeaderTitle()}</h1>
        <div className="w-10" />
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div 
            key="step1"
            initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}
            className="px-6 pt-6"
          >
            <div className="text-center mb-6">
              <h2 className="text-[22px] font-semibold text-gray-900 tracking-tight mb-2 pl-4 pr-4">Choose Pairing Method</h2>
              <p className="text-gray-500 text-[14px]">Select how you'd like to connect your device</p>
            </div>
            <div className="space-y-3">
              {pairingOptions.map(opt => (
                <button 
                  key={opt.id} 
                  onClick={() => { setPairingMethod(opt.id); handleNext(); }}
                  className="w-full bg-white rounded-2xl p-4 soft-shadow border border-gray-100 flex items-center gap-4 hover:border-blue-300 transition-colors tap-highlight-transparent text-left"
                >
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                     <opt.icon size={24} strokeWidth={2} />
                  </div>
                  <div className="flex-1 pr-2">
                    <h3 className="text-[17px] font-medium text-gray-900 mb-[2px]">{opt.title}</h3>
                    <p className="text-[13px] text-gray-500 leading-snug">{opt.subtitle}</p>
                  </div>
                  <div className="text-gray-300">
                    <ChevronRight size={20} />
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div 
            key="step2"
            initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}
            className="px-6 pt-6"
          >
            <div className="text-center mb-6">
              <h2 className="text-[22px] font-semibold text-gray-900 tracking-tight mb-2">Name Your Device</h2>
              <p className="text-gray-500 text-[14px]">Give your device a memorable name</p>
            </div>
            
            <div className="bg-white rounded-[24px] p-6 soft-shadow border border-gray-100">
              <div className="mb-5">
                <label className="block text-gray-600 font-medium text-[15px] mb-2 pl-1">Device Name <span className="text-gray-400">*</span></label>
                <input 
                  type="text" 
                  value={deviceName}
                  onChange={(e) => setDeviceName(e.target.value)}
                  placeholder="WiFi Plug Mini"
                  className="w-full bg-transparent border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-xl px-4 py-3 text-[15px] text-gray-900 placeholder-gray-400 outline-none transition-all" 
                />
              </div>
              <div className="mb-2">
                <label className="block text-gray-600 font-medium text-[15px] mb-2 pl-1">Device Nickname (Optional)</label>
                <input 
                  type="text" 
                  value={deviceNickname}
                  onChange={(e) => setDeviceNickname(e.target.value)}
                  placeholder="e.g., Cozy Corner"
                  className="w-full bg-transparent border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-xl px-4 py-3 text-[15px] text-gray-900 placeholder-gray-400 outline-none transition-all" 
                />
              </div>
            </div>

            <button 
              disabled={!deviceName}
              onClick={handleNext} 
              className="mt-6 w-full bg-blue-600 disabled:bg-blue-300 text-white font-medium py-[15px] rounded-[18px] text-[16px] shadow-[0_8px_24px_rgba(37,99,235,0.3)] transition-all tap-highlight-transparent"
            >
              Continue to Network Setup
            </button>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div 
            key="step3"
            initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}
            className="px-6 pt-16 flex flex-col items-center justify-center text-center"
          >
            <div className="w-24 h-24 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mb-8" />
            <h2 className="text-[24px] font-bold text-gray-900 tracking-tight mb-3">Connecting...</h2>
            <p className="text-gray-500 text-[15px] max-w-[260px] leading-relaxed mb-12">
              Negotiating secure Matter commissioning protocol with {deviceName}. Please keep your phone nearby.
            </p>
            <button 
              onClick={handleNext} 
              className="w-full bg-blue-600 text-white font-medium py-[15px] rounded-[18px] text-[16px] shadow-[0_8px_24px_rgba(37,99,235,0.3)] tap-highlight-transparent"
            >
              [Mock] Force Success
            </button>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div 
            key="step4"
            initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}
            className="px-6 pt-6 pb-20"
          >
            <div className="text-center mb-6">
              <p className="text-gray-500 text-[15px]">Choose an icon and assign to a room</p>
            </div>
            
            <div className="bg-white rounded-[24px] p-6 soft-shadow border border-gray-100 mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-5 pl-1">Device Icon</h3>
              <div className="grid grid-cols-4 gap-3">
                {deviceIcons.map(icon => (
                  <button 
                    key={icon.id}
                    onClick={() => setSelectedIcon(icon.id)}
                    className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all ${
                      selectedIcon === icon.id 
                        ? 'border-blue-600 bg-blue-50 text-blue-600 shadow-sm' 
                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <icon.icon size={26} strokeWidth={selectedIcon === icon.id ? 2.5 : 2} className="mb-2" />
                    <span className="text-[12px] font-medium">{icon.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-[24px] p-6 soft-shadow border border-gray-100">
              <h3 className="text-lg font-medium text-gray-900 mb-5 pl-1">Assign to Room</h3>
              <div className="grid grid-cols-2 gap-3">
                {roomsList.map(room => (
                  <button 
                    key={room}
                    onClick={() => setSelectedRoom(room)}
                    className={`py-3 px-2 rounded-[14px] text-[14px] font-medium border transition-all ${
                      selectedRoom === room 
                        ? 'border-blue-600 bg-blue-50 text-blue-600' 
                        : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {room}
                  </button>
                ))}
              </div>
            </div>

            <button 
              onClick={() => navigate('/')} 
              className="mt-8 w-full bg-blue-600 text-white font-medium flex items-center justify-center gap-2 py-[15px] rounded-[18px] text-[16px] shadow-[0_8px_24px_rgba(37,99,235,0.3)] transition-all tap-highlight-transparent"
            >
              <CheckCircle2 size={20} /> Complete Setup
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
