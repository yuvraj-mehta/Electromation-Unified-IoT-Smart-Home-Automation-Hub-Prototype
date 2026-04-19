import { Bell, Activity, Download } from 'lucide-react';

export default function NotificationHealth() {
  return (
    <div className="flex flex-col h-full animate-in fade-in slide-in-from-bottom-2 duration-300 gap-6">
      <div className="bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] overflow-hidden">
        {/* Section Header */}
        <div className="px-6 pt-6 pb-2">
          <h2 className="app-section-title">Notifications &amp; Health</h2>
        </div>
        {/* Notification Settings */}
        <div className="flex items-center gap-4 px-5 py-4 border-b border-gray-100">
          <div className="app-icon-bubble bg-orange-100 text-orange-500 shrink-0">
            <Bell size={20} className="text-orange-500" />
          </div>
          <div className="flex-1">
            <p className="text-gray-900 font-semibold text-[0.9375rem]">Notification Settings</p>
            <p className="text-gray-400 text-[0.8125rem] font-medium mt-0.5">Manage alerts & updates</p>
          </div>
          <svg className="text-gray-300" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </div>

        {/* Device Health */}
        <div className="flex items-center gap-4 px-5 py-4 border-b border-gray-100">
          <div className="app-icon-bubble bg-emerald-100 text-emerald-500 shrink-0">
            <Activity size={20} className="text-emerald-500" />
          </div>
          <div className="flex-1">
            <p className="text-gray-900 font-semibold text-[0.9375rem]">Device Health</p>
            <p className="text-gray-400 text-[0.8125rem] font-medium mt-0.5">15 devices online</p>
          </div>
          <svg className="text-gray-300" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </div>

        {/* Firmware Updates */}
        <div className="flex items-center gap-4 px-5 py-4">
          <div className="app-icon-bubble bg-blue-100 text-blue-500 shrink-0">
            <Download size={20} className="text-blue-500" />
          </div>
          <div className="flex-1">
            <p className="text-gray-900 font-semibold text-[0.9375rem]">Firmware Updates</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-orange-400 inline-block" />
              <p className="text-orange-500 text-[0.8125rem] font-semibold">2 updates available</p>
            </div>
          </div>
          <svg className="text-gray-300" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </div>
      </div>
    </div>
  );
}
