import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function ChangePassword() {
  const [current, setCurrent] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirm, setConfirm] = useState('');

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const canSubmit = current.length > 0 && newPwd.length > 0 && confirm.length > 0;

  const handleUpdate = () => {
    if (newPwd !== confirm) {
      setStatus('error');
      setErrorMsg('New passwords don\'t match');
      return;
    }
    if (newPwd.length < 6) {
      setStatus('error');
      setErrorMsg('Password must be at least 6 characters');
      return;
    }
    setStatus('success');
    setErrorMsg('');
    setCurrent('');
    setNewPwd('');
    setConfirm('');
    setTimeout(() => setStatus('idle'), 3000);
  };

  return (
    <div>
      <div className="bg-white rounded-[20px] shadow-sm px-6 py-6 flex flex-col gap-5">
        <h2 className="text-gray-900 font-bold text-[20px]">Change Password</h2>

        {/* Current Password */}
        <div className="flex flex-col gap-1.5">
          <label className="text-gray-500 text-[14px] font-medium">Current Password</label>
          <div className="relative">
            <input
              id="current-password"
              type={showCurrent ? 'text' : 'password'}
              value={current}
              onChange={(e) => { setCurrent(e.target.value); setStatus('idle'); }}
              className="w-full bg-gray-50 border border-gray-200 rounded-[14px] px-4 py-3 pr-12 text-gray-900 text-[15px] font-medium outline-none focus:border-[#2e5bf0] focus:bg-white transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowCurrent(!showCurrent)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* New Password */}
        <div className="flex flex-col gap-1.5">
          <label className="text-gray-500 text-[14px] font-medium">New Password</label>
          <div className="relative">
            <input
              id="new-password"
              type={showNew ? 'text' : 'password'}
              value={newPwd}
              onChange={(e) => { setNewPwd(e.target.value); setStatus('idle'); }}
              className="w-full bg-gray-50 border border-gray-200 rounded-[14px] px-4 py-3 pr-12 text-gray-900 text-[15px] font-medium outline-none focus:border-[#2e5bf0] focus:bg-white transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowNew(!showNew)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* Confirm New Password */}
        <div className="flex flex-col gap-1.5">
          <label className="text-gray-500 text-[14px] font-medium">Confirm New Password</label>
          <div className="relative">
            <input
              id="confirm-password"
              type={showConfirm ? 'text' : 'password'}
              value={confirm}
              onChange={(e) => { setConfirm(e.target.value); setStatus('idle'); }}
              className="w-full bg-gray-50 border border-gray-200 rounded-[14px] px-4 py-3 pr-12 text-gray-900 text-[15px] font-medium outline-none focus:border-[#2e5bf0] focus:bg-white transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {status === 'error' && (
          <p className="text-red-500 text-[13px] font-semibold">{errorMsg}</p>
        )}
        {status === 'success' && (
          <p className="text-emerald-500 text-[13px] font-semibold">✓ Password updated successfully!</p>
        )}
      </div>

      {/* Update Button */}
      <button
        id="update-password-btn"
        onClick={handleUpdate}
        disabled={!canSubmit}
        className={`w-full mt-5 py-4 rounded-[16px] text-white text-[16px] font-bold shadow-lg transition-all duration-300 active:scale-[0.98] ${
          canSubmit
            ? 'bg-[#2e5bf0] hover:bg-[#2348d8]'
            : 'bg-gray-300 cursor-not-allowed'
        }`}
      >
        Update Password
      </button>
    </div>
  );
}
