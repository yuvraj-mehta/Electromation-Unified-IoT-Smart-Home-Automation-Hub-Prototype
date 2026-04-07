import { useState, useEffect } from 'react';
import { Eye, EyeOff, Check, Loader2 } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store/store';
import { updatePasswordThunk, clearError } from '../../store/authSlice';

export default function ChangePassword() {
  const dispatch = useDispatch<AppDispatch>();
  const { loading, error } = useSelector((s: RootState) => s.auth);

  const [current, setCurrent] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirm, setConfirm] = useState('');
  
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew,     setShowNew]     = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [success,     setSuccess]     = useState(false);

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const isMatch   = newPass.length > 0 && newPass === confirm;
  const canSubmit = current.length > 0 && isMatch && !loading;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSuccess(false);

    const result = await dispatch(updatePasswordThunk({
      current_password: current,
      new_password:     newPass,
    }));

    if (updatePasswordThunk.fulfilled.match(result)) {
      setSuccess(true);
      setCurrent('');
      setNewPass('');
      setConfirm('');
      // Hide success message after 3s
      setTimeout(() => setSuccess(false), 3000);
    }
  };

  return (
    <div className="flex flex-col h-full animate-in fade-in slide-in-from-bottom-2 duration-300 gap-6">
      
      <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
        <h2 className="app-section-title mb-6">Change Password</h2>
        
        <div className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 text-red-500 text-sm font-medium border border-red-100">
              {error}
            </div>
          )}
          {success && (
            <div className="p-3 rounded-xl bg-green-50 text-green-600 text-sm font-medium border border-green-100 flex items-center gap-2">
              <Check size={16} /> Password updated successfully!
            </div>
          )}
          
          <div className="flex flex-col gap-1.5 relative">
            <label className="text-sm font-medium text-gray-500 ml-1">Current Password</label>
            <div className="relative">
              <input 
                type={showCurrent ? "text" : "password"}
                value={current}
                onChange={(e) => setCurrent(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-[14px] px-4 py-3.5 pr-12 text-gray-900 text-[0.9375rem] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium"
              />
              <button 
                type="button"
                onClick={() => setShowCurrent(!showCurrent)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
              >
                {showCurrent ? <Eye size={18} /> : <EyeOff size={18} />}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 relative">
            <label className="text-sm font-medium text-gray-500 ml-1">New Password</label>
            <div className="relative">
              <input 
                type={showNew ? "text" : "password"}
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-[14px] px-4 py-3.5 pr-12 text-gray-900 text-[0.9375rem] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium"
              />
              <button 
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
              >
                {showNew ? <Eye size={18} /> : <EyeOff size={18} />}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 relative">
            <label className="text-sm font-medium text-gray-500 ml-1">Confirm New Password</label>
            <div className="relative">
              <input 
                type={showConfirm ? "text" : "password"}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-[14px] px-4 py-3.5 pr-12 text-gray-900 text-[0.9375rem] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium"
              />
              <button 
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
              >
                {showConfirm ? <Eye size={18} /> : <EyeOff size={18} />}
              </button>
            </div>
          </div>

          {/* Validation Feedback */}
          {isMatch && (
            <div className="flex items-center gap-2 text-green-500 pt-1 mt-2 mb-2 animate-in fade-in duration-300">
              <Check size={16} strokeWidth={3} className="pt-0.5" />
              <span className="text-sm font-medium">Passwords match</span>
            </div>
          )}
        </div>
      </div>

      <button 
        onClick={handleSubmit}
        disabled={!canSubmit}
        className={`w-full font-semibold py-4 rounded-[16px] shadow-sm transition-all text-white flex items-center justify-center gap-2 ${
          canSubmit 
            ? "bg-[#2e5bf0] hover:bg-blue-700" 
            : "bg-[#A4B2CE] cursor-not-allowed"
        }`}
      >
        {loading && <Loader2 size={18} className="animate-spin" />}
        {loading ? 'Updating...' : 'Update Password'}
      </button>

    </div>
  );
}
