import { useState } from 'react';
import { Key, Shield, Database } from 'lucide-react';

export default function CloudSettings() {
  const [cloudRecording, setCloudRecording] = useState(false);
  const [recordingMode, setRecordingMode] = useState<'event' | 'schedule'>('event');

  return (
    <div className="flex flex-col gap-4">
      {/* ── Future Update Banner ─────────────────────────────────────────── */}
      <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-[18px] px-4 py-3.5">
        <span className="text-amber-500 mt-0.5 text-lg leading-none">🚧</span>
        <div>
          <p className="text-amber-700 font-bold text-[0.875rem]">Backend Not Yet Implemented</p>
          <p className="text-amber-600 text-[0.8125rem] font-medium mt-0.5 leading-relaxed">
            Cloud recording and credentials management are planned for Phase 2. Settings shown here are display-only.
          </p>
        </div>
      </div>

      {/* Section Header */}
      <div className="flex items-center gap-2 mb-2">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2e5bf0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
        </svg>
        <h2 className="app-section-title">Cloud Settings</h2>
      </div>

      <div className="bg-white rounded-[20px] shadow-sm overflow-hidden">
        {/* Cloud Credentials */}
        <div className="flex items-center gap-4 px-5 py-4 border-b border-gray-100">
          <div className="app-icon-bubble bg-purple-100 text-purple-500 shrink-0">
            <Key size={20} className="text-purple-500" />
          </div>
          <div className="flex-1">
            <p className="text-gray-900 font-semibold text-[0.9375rem]">Cloud Credentials</p>
            <p className="text-gray-400 text-[0.8125rem] font-medium mt-0.5">Manage cloud security</p>
          </div>
          <svg className="text-gray-300" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </div>

        {/* Security Protocol */}
        <div className="flex items-center gap-4 px-5 py-4 border-b border-gray-100">
          <div className="app-icon-bubble bg-emerald-100 text-emerald-500 shrink-0">
            <Shield size={20} className="text-emerald-500" />
          </div>
          <div className="flex-1">
            <p className="text-gray-900 font-semibold text-[0.9375rem]">Security Protocol</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="bg-emerald-100 text-emerald-600 text-[0.75rem] font-bold px-2 py-0.5 rounded-full">WPA3</span>
              <span className="text-gray-400 text-[0.8125rem] font-medium">Highest Security</span>
            </div>
          </div>
        </div>

        {/* Cloud Recording Toggle */}
        <div className="flex items-center gap-4 px-5 py-4 border-b border-gray-100">
          <div className="app-icon-bubble bg-blue-100 text-blue-500 shrink-0">
            <Database size={20} className="text-blue-500" />
          </div>
          <div className="flex-1">
            <p className="text-gray-900 font-semibold text-[0.9375rem]">Cloud Recording</p>
            <p className="text-gray-400 text-[0.8125rem] font-medium mt-0.5">Enable cloud backup</p>
          </div>
          <button
            onClick={() => setCloudRecording(!cloudRecording)}
            className={`w-12 h-6 rounded-full p-1 flex items-center transition-colors duration-300 ${cloudRecording ? 'bg-[#2e5bf0]' : 'bg-gray-300'}`}
          >
            <div className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform duration-300 ${cloudRecording ? 'translate-x-6' : 'translate-x-0'}`} />
          </button>
        </div>

        {/* Recording Mode — shown when cloud recording is on */}
        {cloudRecording && (
          <div className="px-5 py-4 animate-in fade-in duration-200">
            <div className="flex items-center gap-2 mb-3">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2e5bf0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <p className="text-gray-700 font-semibold text-sm">Recording Mode</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setRecordingMode('event')}
                className={`flex-1 py-3 rounded-[14px] text-sm font-semibold border-2 transition-colors ${recordingMode === 'event' ? 'border-[#2e5bf0] text-[#2e5bf0] bg-blue-50' : 'border-gray-200 text-gray-500 bg-white'}`}
              >
                Event-Based
              </button>
              <button
                onClick={() => setRecordingMode('schedule')}
                className={`flex-1 py-3 rounded-[14px] text-sm font-semibold border-2 transition-colors ${recordingMode === 'schedule' ? 'border-[#2e5bf0] text-[#2e5bf0] bg-blue-50' : 'border-gray-200 text-gray-500 bg-white'}`}
              >
                Schedule-Based
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
