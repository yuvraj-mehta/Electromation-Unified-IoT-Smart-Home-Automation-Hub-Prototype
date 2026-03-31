import { useState } from 'react';
import { Cloud, Share2, Download } from 'lucide-react';

export default function DeviceSystem() {
  const [cloudSync, setCloudSync] = useState(true);

  return (
    <div className="flex flex-col gap-4">
      {/* Section Header */}
      <div className="flex items-center gap-2 mb-2">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2e5bf0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
        <h2 className="app-section-title">Device & System</h2>
      </div>

      <div className="bg-white rounded-[20px] shadow-sm overflow-hidden">
        {/* Cloud Sync */}
        <div className="flex items-center gap-4 px-5 py-4 border-b border-gray-100">
          <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
            <Cloud size={20} className="text-emerald-500" />
          </div>
          <div className="flex-1">
            <p className="text-gray-900 font-semibold text-[0.9375rem]">Cloud Sync</p>
            {cloudSync ? (
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                <p className="text-emerald-500 text-[0.8125rem] font-semibold">All devices synced</p>
              </div>
            ) : (
              <p className="text-gray-400 text-[0.8125rem] font-medium mt-0.5">Sync across all devices</p>
            )}
          </div>
          <button
            onClick={() => setCloudSync(!cloudSync)}
            className={`w-12 h-6 rounded-full p-1 flex items-center transition-colors duration-300 ${cloudSync ? 'bg-[#2e5bf0]' : 'bg-gray-300'}`}
          >
            <div className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform duration-300 ${cloudSync ? 'translate-x-6' : 'translate-x-0'}`} />
          </button>
        </div>

        {/* Access & Sharing */}
        <div className="flex items-center gap-4 px-5 py-4 border-b border-gray-100">
          <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
            <Share2 size={20} className="text-blue-500" />
          </div>
          <div className="flex-1">
            <p className="text-gray-900 font-semibold text-[0.9375rem]">Access & Sharing</p>
            <p className="text-gray-400 text-[0.8125rem] font-medium mt-0.5">Manage device access</p>
          </div>
          <svg className="text-gray-300" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </div>

        {/* Data Management */}
        <div className="flex items-center gap-4 px-5 py-4">
          <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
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
