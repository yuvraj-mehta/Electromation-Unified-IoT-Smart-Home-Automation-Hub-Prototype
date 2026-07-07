import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Share2, Download, Wifi, WifiOff, Activity, ChevronDown, ChevronUp, Cpu } from 'lucide-react';
import type { RootState } from '../../store/store';
import { isPowerOn } from '../../api/types';
import DeviceSettingsCard from '../../components/DeviceSettingsCard';
import PageHeader from '../../components/PageHeader';

export default function DeviceSystem() {
  const devices = useSelector((s: RootState) => Object.values(s.deviceApi.devices));
  const rooms = useSelector((s: RootState) => s.rooms.rooms);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const total   = devices.length;
  const online  = devices.filter(d => d.is_online === 1).length;
  const running = devices.filter(d => isPowerOn(d)).length;
  const offline = total - online;

  const stats = [
    { label: 'Total',   value: total,   icon: Activity, bg: 'bg-blue-100',    color: 'text-blue-500' },
    { label: 'Online',  value: online,  icon: Wifi,     bg: 'bg-emerald-100', color: 'text-emerald-500' },
    { label: 'Offline', value: offline, icon: WifiOff,  bg: 'bg-red-100',     color: 'text-red-500' },
  ];

  const user = useSelector((s: RootState) => s.auth.user);
  const initials = user ? (user.firstname[0] + (user.lastname?.[0] ?? '')).toUpperCase() : '?';

  const avatarRight = (
    <div className="relative">
      <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white/30 bg-[#93c5fd] flex items-center justify-center">
        <span className="text-blue-800 font-bold text-sm">{initials}</span>
      </div>
      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-[#2e5bf0]" />
    </div>
  );

  return (
    <div className="flex flex-col h-full animate-in fade-in slide-in-from-bottom-2 duration-300 gap-6">
      {/* Live device stats */}
      <div className="grid grid-cols-3 gap-3">
        {stats.map(({ label, value, icon: Icon, bg, color }) => (
          <div key={label} className={`bg-white rounded-[24px] p-4 shadow-[0_4px_20px_rgba(0,0,0,0.04)] border border-transparent flex flex-col items-center gap-2`}>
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

      {/* Device List for Management */}
      <div className="bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] p-6 flex flex-col gap-4">
        <div className="pb-1 border-b border-gray-50">
          <h2 className="app-section-title">Manage Devices</h2>
          <p className="text-xs text-gray-400 font-medium mt-0.5">Assign devices to rooms or rename them</p>
        </div>
        {devices.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-6">No devices registered</p>
        ) : (
          <div className="flex flex-col gap-3">
            {devices.map((dev) => {
              const isExpanded = expandedId === dev.id;
              const room = rooms.find(r => r.id === dev.room_id);
              const roomName = room ? room.name : 'Unassigned';

              return (
                <div key={dev.id} className="border border-gray-100 rounded-2xl overflow-hidden transition-all duration-300">
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : dev.id)}
                    className="w-full px-5 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors text-left"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${dev.is_online ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'}`}>
                        <Cpu size={20} />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-gray-900">{dev.name}</h3>
                        {dev.nickname && (
                          <p className="text-xs text-gray-400 font-medium">"{dev.nickname}"</p>
                        )}
                        <p className="text-[0.6875rem] text-gray-400 mt-0.5 uppercase tracking-wider font-semibold">
                          {dev.brand || 'Generic'} • {dev.type}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-[0.6875rem] font-bold px-2 py-0.5 rounded-full ${room ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-400'}`}>
                        {roomName}
                      </span>
                      {isExpanded ? <ChevronUp size={18} className="text-gray-400" /> : <ChevronDown size={18} className="text-gray-400" />}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="bg-gray-50/50 p-4 border-t border-gray-100">
                      <DeviceSettingsCard deviceId={dev.id} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] overflow-hidden">
        {/* Section Header */}
        <div className="px-6 pt-6 pb-2">
          <h2 className="app-section-title">System Settings</h2>
        </div>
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
