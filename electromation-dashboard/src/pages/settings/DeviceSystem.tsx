import { useSelector } from 'react-redux';
import { Cloud, Share2, Download, Wifi, WifiOff, Activity } from 'lucide-react';
import type { RootState } from '../../store/store';
import { isPowerOn } from '../../api/types';

export default function DeviceSystem() {
  const devices = useSelector((s: RootState) => Object.values(s.deviceApi.devices));

  const total   = devices.length;
  const online  = devices.filter(d => d.is_online === 1 || d.is_online === true).length;
  const running = devices.filter(d => isPowerOn(d)).length;
  const offline = total - online;

  const stats = [
    { label: 'Total',   value: total,   icon: Activity, bg: 'bg-blue-100',    color: 'text-blue-500' },
    { label: 'Online',  value: online,  icon: Wifi,     bg: 'bg-emerald-100', color: 'text-emerald-500' },
    { label: 'Offline', value: offline, icon: WifiOff,  bg: 'bg-red-100',     color: 'text-red-500' },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Section Header */}
      <div className="flex items-center gap-2 mb-2">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2e5bf0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
        <h2 className="app-section-title">Device &amp; System</h2>
      </div>

      {/* Live device stats */}
      <div className="grid grid-cols-3 gap-3">
        {stats.map(({ label, value, icon: Icon, bg, color }) => (
          <div key={label} className={`bg-white rounded-[20px] p-4 shadow-sm border border-gray-100 flex flex-col items-center gap-2`}>
            <div className={`app-icon-bubble ${bg} ${color}`}>
              <Icon size={18} strokeWidth={2} />
            </div>
            <span className="text-2xl font-bold text-gray-900">{value}</span>
            <span className="text-xs font-medium text-gray-400">{label}</span>
          </div>
        ))}
      </div>

      {running > 0 && (
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-100 rounded-[16px] px-4 py-3">
          <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse" />
          <p className="text-emerald-600 text-[0.8125rem] font-semibold">
            {running} device{running !== 1 ? 's' : ''} currently active
          </p>
        </div>
      )}

      <div className="bg-white rounded-[20px] shadow-sm overflow-hidden border border-gray-100">
        {/* Access & Sharing */}
        <div className="flex items-center gap-4 px-5 py-4 border-b border-gray-100">
          <div className="app-icon-bubble bg-blue-100 text-blue-500 shrink-0">
            <Share2 size={20} className="text-blue-500" />
          </div>
          <div className="flex-1">
            <p className="text-gray-900 font-semibold text-[0.9375rem]">Access &amp; Sharing</p>
            <p className="text-gray-400 text-[0.8125rem] font-medium mt-0.5">Manage device access</p>
          </div>
          <svg className="text-gray-300" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </div>

        {/* Data Management */}
        <div className="flex items-center gap-4 px-5 py-4">
          <div className="app-icon-bubble bg-blue-100 text-blue-500 shrink-0">
            <Download size={20} className="text-blue-500" />
          </div>
          <div className="flex-1">
            <p className="text-gray-900 font-semibold text-[0.9375rem]">Data Management</p>
            <p className="text-gray-400 text-[0.8125rem] font-medium mt-0.5">Download or delete data</p>
          </div>
          <svg className="text-gray-300" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </div>
      </div>
    </div>
  );
}
