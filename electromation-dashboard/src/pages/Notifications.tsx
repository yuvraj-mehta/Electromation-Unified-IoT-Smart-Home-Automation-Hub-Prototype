import { ChevronLeft, Camera, Unlock, Download, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Notifications() {
  const alerts = [
    { id: 1, title: 'Motion Detected', desc: 'Front Door Camera detected motion at the entrance', time: '6m ago', icon: Camera, color: 'text-orange-500', bg: 'bg-orange-100', isNew: true },
    { id: 2, title: 'Door Unlocked', desc: 'Front Door Lock was unlocked remotely', time: '16m ago', icon: Unlock, color: 'text-yellow-600', bg: 'bg-yellow-100', isNew: true },
    { id: 3, title: 'Firmware Update Available', desc: 'Smart Thermostat has a new firmware version ready to install', time: '1h ago', icon: Download, color: 'text-blue-500', bg: 'bg-blue-100', isNew: true },
  ];

  const totalCount = alerts.length;
  const unreadCount = alerts.filter(a => a.isNew).length;

  return (
    <div className="flex flex-col min-h-screen animate-in fade-in duration-300 pb-32 md:pb-10">

      {/* Header */}
      <div className="bg-[#2e5bf0] pt-12 md:pt-8 rounded-b-[32px] px-6 md:px-10 pb-6 text-white shadow-md z-10">
        <div className="max-w-3xl md:mx-auto">
          <div className="flex items-center justify-between mb-6">
            <Link to="/" className="p-2 -ml-2 rounded-full bg-blue-700/50 hover:bg-blue-700 transition">
              <ChevronLeft size={24} />
            </Link>
            <h1 className="text-xl md:text-2xl font-semibold tracking-tight">Notifications</h1>
            <button className="p-2 -mr-2 rounded-full bg-blue-700/50 hover:bg-blue-700 transition">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
              </svg>
            </button>
          </div>
          <div className="bg-blue-500/40 rounded-xl p-4 flex justify-between items-center backdrop-blur-sm border border-blue-400/30">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-red-400 rounded-full" />
              <span className="text-[15px] font-medium text-blue-50">{unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}</span>
            </div>
            <button className="text-[13px] text-blue-200 underline underline-offset-2 hover:text-white transition">Mark all read</button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-3xl md:mx-auto md:w-full px-6 md:px-10">
        {/* Filter pills */}
        <div className="pt-6 flex gap-3">
          <button className="px-5 py-2 rounded-full bg-white text-gray-700 text-sm font-medium soft-shadow border border-gray-100">All ({totalCount})</button>
          <button className="px-5 py-2 rounded-full bg-blue-600 text-white text-sm font-medium shadow-[0_4px_12px_rgba(37,99,235,0.3)]">Unread ({unreadCount})</button>
        </div>

        {/* Alert list — 2-col on xl */}
        <div className="pt-6 grid grid-cols-1 xl:grid-cols-2 gap-4">
          {alerts.map(alert => (
            <div key={alert.id} className="bg-white rounded-[24px] p-5 border border-blue-100 soft-shadow flex gap-4 items-start relative overflow-hidden group">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${alert.bg} ${alert.color}`}>
                <alert.icon size={22} strokeWidth={2.5} />
              </div>
              <div className="flex-1 pr-6">
                <h3 className="text-gray-900 font-semibold mb-1 leading-tight">{alert.title}</h3>
                <p className="text-gray-600 text-[13px] leading-snug mb-3 pr-2">{alert.desc}</p>
                <div className="flex items-center justify-between text-gray-400 text-xs font-medium">
                  <span>{alert.time}</span>
                  <button className="text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                </div>
              </div>
              {alert.isNew && <div className="absolute top-6 right-5 w-2 h-2 bg-blue-600 rounded-full" />}
            </div>
          ))}
        </div>

        <div className="mt-6">
          <button className="w-full bg-white text-red-600 border border-red-100 rounded-[20px] py-4 flex items-center justify-center gap-2 font-medium hover:bg-red-50 transition-colors">
            <Trash2 size={18} /> Clear All Notifications
          </button>
        </div>
      </div>
    </div>
  );
}
