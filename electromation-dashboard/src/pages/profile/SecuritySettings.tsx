import { useState } from 'react';
import { Shield, Fingerprint } from 'lucide-react';

export default function SecuritySettings() {
  const [tfa, setTfa] = useState(true);
  const [biometric, setBiometric] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      {/* ── Future Update Banner ─────────────────────────────────────────── */}
      <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-[18px] px-4 py-3.5">
        <span className="text-amber-500 mt-0.5 text-lg leading-none">🚧</span>
        <div>
          <p className="text-amber-700 font-bold text-[0.875rem]">Backend Not Yet Implemented</p>
          <p className="text-amber-600 text-[0.8125rem] font-medium mt-0.5 leading-relaxed">
            Two-factor authentication and biometric login are planned for Phase 2. Toggles shown here are not yet functional.
          </p>
        </div>
      </div>

      {/* Security Options Card */}
      <div className="bg-white rounded-[20px] shadow-sm px-6 py-6 flex flex-col gap-5">
        <h2 className="app-section-title">Security Options</h2>

        {/* 2FA */}
        <div className="flex items-center gap-4 py-1">
          <div className="app-icon-bubble bg-blue-100 text-blue-500 shrink-0">
            <Shield size={20} className="text-blue-500" />
          </div>
          <div className="flex-1">
            <p className="text-gray-900 font-semibold text-[0.9375rem]">Two-Factor Authentication</p>
            <p className="text-gray-400 text-[0.8125rem] font-medium mt-0.5">Add an extra layer of security</p>
          </div>
          <button
            id="toggle-2fa"
            onClick={() => setTfa(!tfa)}
            className={`w-12 h-6 rounded-full p-1 flex items-center transition-colors duration-300 ${tfa ? 'bg-[#2e5bf0]' : 'bg-gray-300'}`}
          >
            <div className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform duration-300 ${tfa ? 'translate-x-6' : 'translate-x-0'}`} />
          </button>
        </div>

        <div className="border-t border-gray-100" />

        {/* Biometric */}
        <div className="flex items-center gap-4 py-1">
          <div className="app-icon-bubble bg-blue-100 text-blue-500 shrink-0">
            <Fingerprint size={20} className="text-blue-500" />
          </div>
          <div className="flex-1">
            <p className="text-gray-900 font-semibold text-[0.9375rem]">Biometric Login</p>
            <p className="text-gray-400 text-[0.8125rem] font-medium mt-0.5">Use fingerprint or Face ID</p>
          </div>
          <button
            id="toggle-biometric"
            onClick={() => setBiometric(!biometric)}
            className={`w-12 h-6 rounded-full p-1 flex items-center transition-colors duration-300 ${biometric ? 'bg-[#2e5bf0]' : 'bg-gray-300'}`}
          >
            <div className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform duration-300 ${biometric ? 'translate-x-6' : 'translate-x-0'}`} />
          </button>
        </div>
      </div>

      {/* 2FA Info Banner */}
      {tfa && (
        <div className="bg-blue-50 border border-blue-100 rounded-[18px] px-5 py-4 flex gap-3">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2e5bf0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          <div>
            <p className="text-[#2e5bf0] font-bold text-sm">2FA Enabled</p>
            <p className="text-gray-600 text-[0.8125rem] font-medium mt-0.5 leading-relaxed">
              Your account is protected with two-factor authentication. You'll receive a verification code via SMS when logging in.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
