import { useState } from 'react';
import { Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react';
import { userApi } from '../../api/user.api';

export default function ChangePassword() {
  const [current,     setCurrent]     = useState('');
  const [newPwd,      setNewPwd]      = useState('');
  const [confirm,     setConfirm]     = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew,     setShowNew]     = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [status,      setStatus]      = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [errorMsg,    setErrorMsg]    = useState('');

  const canSubmit = current.length > 0 && newPwd.length > 0 && confirm.length > 0;

  const handleUpdate = async () => {
    setErrorMsg('');
    if (newPwd !== confirm) { setStatus('error'); setErrorMsg("New passwords don't match."); return; }
    if (newPwd.length < 6)  { setStatus('error'); setErrorMsg('Password must be at least 6 characters.'); return; }

    setStatus('saving');
    try {
      await userApi.changePassword({ current_password: current, new_password: newPwd });
      setStatus('success');
      setCurrent(''); setNewPwd(''); setConfirm('');
      setTimeout(() => setStatus('idle'), 3000);
    } catch (e: any) {
      setStatus('error');
      setErrorMsg(e.message ?? 'Failed to update password. Check your current password.');
    }
  };

  return (
    <div>
      <div className="bg-white rounded-[20px] shadow-sm px-6 py-6 flex flex-col gap-5">
        <h2 className="app-section-title">Change Password</h2>

        {/* Current Password */}
        <div className="flex flex-col gap-1.5">
          <label className="text-gray-500 text-sm font-medium">Current Password</label>
          <div className="relative">
            <input
              id="current-password"
              type={showCurrent ? 'text' : 'password'}
              value={current}
              onChange={e => { setCurrent(e.target.value); setStatus('idle'); setErrorMsg(''); }}
              className="w-full bg-gray-50 border border-gray-200 rounded-[14px] px-4 py-3 pr-12 text-gray-900 text-[0.9375rem] font-medium outline-none focus:border-[#2e5bf0] focus:bg-white transition-colors"
            />
            <button type="button" onClick={() => setShowCurrent(!showCurrent)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* New Password */}
        <div className="flex flex-col gap-1.5">
          <label className="text-gray-500 text-sm font-medium">New Password</label>
          <div className="relative">
            <input
              id="new-password"
              type={showNew ? 'text' : 'password'}
              value={newPwd}
              onChange={e => { setNewPwd(e.target.value); setStatus('idle'); setErrorMsg(''); }}
              className="w-full bg-gray-50 border border-gray-200 rounded-[14px] px-4 py-3 pr-12 text-gray-900 text-[0.9375rem] font-medium outline-none focus:border-[#2e5bf0] focus:bg-white transition-colors"
            />
            <button type="button" onClick={() => setShowNew(!showNew)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* Confirm Password */}
        <div className="flex flex-col gap-1.5">
          <label className="text-gray-500 text-sm font-medium">Confirm New Password</label>
          <div className="relative">
            <input
              id="confirm-password"
              type={showConfirm ? 'text' : 'password'}
              value={confirm}
              onChange={e => { setConfirm(e.target.value); setStatus('idle'); setErrorMsg(''); }}
              className="w-full bg-gray-50 border border-gray-200 rounded-[14px] px-4 py-3 pr-12 text-gray-900 text-[0.9375rem] font-medium outline-none focus:border-[#2e5bf0] focus:bg-white transition-colors"
            />
            <button type="button" onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {status === 'error' && (
          <div className="flex items-center gap-2 text-red-500 text-[0.8125rem] font-medium">
            <AlertCircle size={15} /> {errorMsg}
          </div>
        )}
        {status === 'success' && (
          <div className="flex items-center gap-2 text-emerald-500 text-[0.8125rem] font-medium">
            <CheckCircle2 size={15} /> Password updated successfully!
          </div>
        )}
      </div>

      <button
        id="update-password-btn"
        onClick={handleUpdate}
        disabled={!canSubmit || status === 'saving'}
        className={`w-full mt-5 py-4 rounded-[16px] text-white text-base font-bold shadow-lg transition-all duration-300 active:scale-[0.98] ${
          canSubmit && status !== 'saving' ? 'bg-[#2e5bf0] hover:bg-[#2348d8]' : 'bg-gray-300 cursor-not-allowed'
        }`}
      >
        {status === 'saving' ? 'Updating...' : 'Update Password'}
      </button>
    </div>
  );
}
