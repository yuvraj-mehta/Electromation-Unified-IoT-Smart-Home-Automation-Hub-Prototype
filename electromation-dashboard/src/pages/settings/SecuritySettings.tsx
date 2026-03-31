import { useState } from 'react';
import { Shield, Fingerprint, Smartphone } from 'lucide-react';

export default function SecuritySettings() {
  const [tfa, setTfa] = useState(true);
  const [biometric, setBiometric] = useState(false);

  return (
    <div className="flex flex-col h-full animate-in fade-in slide-in-from-bottom-2 duration-300 gap-6">
      
      {/* Security Options Card */}
      <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
        <h2 className="text-[18px] font-semibold text-gray-900 mb-6">Security Options</h2>
        
        <div className="space-y-6">
          {/* 2FA Option */}
          <div className="flex items-center justify-between group">
            <div className="flex gap-4 items-center">
              <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                <Shield size={22} className="text-[#2e5bf0]" strokeWidth={2} />
              </div>
              <div>
                <h3 className="text-[15px] font-semibold text-gray-900 leading-tight mb-1">Two-Factor Authentication</h3>
                <p className="text-[13px] text-gray-500 font-medium">Add an extra layer of security</p>
              </div>
            </div>
            
            {/* Custom Toggle Switch */}
            <button 
              onClick={() => setTfa(!tfa)}
              className={`w-12 h-6 rounded-full flex items-center shrink-0 p-1 transition-colors duration-300 ease-in-out ${tfa ? 'bg-[#2e5bf0]' : 'bg-gray-300'}`}
            >
              <div 
                className={`bg-white w-4 h-4 rounded-full shadow-sm transform transition-transform duration-300 ease-in-out ${tfa ? 'translate-x-6' : 'translate-x-0'}`} 
              />
            </button>
          </div>

          <div className="h-px bg-gray-100 w-full" />

          {/* Biometric Option */}
          <div className="flex items-center justify-between group">
            <div className="flex gap-4 items-center">
              <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                <Fingerprint size={22} className="text-[#2e5bf0]" strokeWidth={2} />
              </div>
              <div>
                <h3 className="text-[15px] font-semibold text-gray-900 leading-tight mb-1">Biometric Login</h3>
                <p className="text-[13px] text-gray-500 font-medium">Use fingerprint or Face ID</p>
              </div>
            </div>
            
             {/* Custom Toggle Switch */}
             <button 
              onClick={() => setBiometric(!biometric)}
              className={`w-12 h-6 rounded-full flex items-center shrink-0 p-1 transition-colors duration-300 ease-in-out ${biometric ? 'bg-[#2e5bf0]' : 'bg-gray-300'}`}
            >
              <div 
                className={`bg-white w-4 h-4 rounded-full shadow-sm transform transition-transform duration-300 ease-in-out ${biometric ? 'translate-x-6' : 'translate-x-0'}`} 
              />
            </button>
          </div>

        </div>
      </div>

      {/* 2FA Info Box */}
      {tfa && (
        <div className="bg-[#f0f4ff] border border-[#d6e2fb] rounded-[24px] p-5 shadow-sm animate-in fade-in duration-300">
          <div className="flex gap-3">
            <div className="mt-0.5">
               <Smartphone size={18} className="text-[#2e5bf0]" />
            </div>
            <div className="flex-1">
              <h3 className="text-[#2e5bf0] font-semibold text-[15px] mb-1.5 ">2FA Enabled</h3>
              <p className="text-[14px] text-slate-600 font-medium leading-relaxed">
                Your account is protected with two-factor authentication. You'll receive a verification code via SMS when logging in.
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
