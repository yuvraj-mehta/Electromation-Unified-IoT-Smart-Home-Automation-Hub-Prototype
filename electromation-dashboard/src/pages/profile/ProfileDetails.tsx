import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setUser } from '../../store/authSlice';
import type { AppDispatch, RootState } from '../../store/store';
import { userApi } from '../../api/user.api';

export default function ProfileDetails() {
  const dispatch  = useDispatch<AppDispatch>();
  const authUser  = useSelector((s: RootState) => s.auth.user);

  const [firstname, setFirstname] = useState('');
  const [lastname,  setLastname]  = useState('');
  const [status,    setStatus]    = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [error,     setError]     = useState('');

  // Pre-fill from server user
  useEffect(() => {
    if (authUser) {
      setFirstname(authUser.firstname ?? '');
      setLastname(authUser.lastname ?? '');
    }
  }, [authUser]);

  const handleSave = async () => {
    if (!firstname.trim()) { setError('First name is required.'); return; }
    setStatus('saving');
    setError('');
    try {
      const updated = await userApi.updateMe({
        firstname: firstname.trim(),
        lastname:  lastname.trim() || undefined,
      });
      dispatch(setUser(updated));
      setStatus('saved');
      setTimeout(() => setStatus('idle'), 2500);
    } catch (e: any) {
      setError(e.message ?? 'Failed to save changes.');
      setStatus('error');
    }
  };

  return (
    <div>
      <div className="bg-white rounded-[20px] shadow-sm px-6 py-6 flex flex-col gap-5">
        <h2 className="app-section-title">Personal Information</h2>

        {/* First Name */}
        <div className="flex flex-col gap-1.5">
          <label className="text-gray-500 text-sm font-medium">First Name</label>
          <input
            id="profile-firstname"
            type="text"
            value={firstname}
            onChange={e => { setFirstname(e.target.value); setStatus('idle'); setError(''); }}
            className="w-full bg-gray-50 border border-gray-200 rounded-[14px] px-4 py-3 text-gray-900 text-[0.9375rem] font-medium outline-none focus:border-[#2e5bf0] focus:bg-white transition-colors"
          />
        </div>

        {/* Last Name */}
        <div className="flex flex-col gap-1.5">
          <label className="text-gray-500 text-sm font-medium">Last Name</label>
          <input
            id="profile-lastname"
            type="text"
            value={lastname}
            onChange={e => { setLastname(e.target.value); setStatus('idle'); setError(''); }}
            placeholder="Optional"
            className="w-full bg-gray-50 border border-gray-200 rounded-[14px] px-4 py-3 text-gray-900 text-[0.9375rem] font-medium outline-none focus:border-[#2e5bf0] focus:bg-white transition-colors"
          />
        </div>

        {/* Primary Email — read-only (login identity, cannot be changed here) */}
        <div className="flex flex-col gap-1.5">
          <label className="text-gray-500 text-sm font-medium">Primary Email</label>
          <input
            id="profile-email"
            type="email"
            value={authUser?.email ?? ''}
            readOnly
            className="w-full bg-gray-100 border border-gray-200 rounded-[14px] px-4 py-3 text-gray-400 text-[0.9375rem] font-medium outline-none cursor-not-allowed"
          />
          <p className="text-[0.75rem] text-gray-400 pl-1">Primary email cannot be changed here.</p>
        </div>

        {error && <p className="text-red-500 text-[0.8125rem] font-medium">{error}</p>}
      </div>

      {/* Save Button */}
      <button
        id="profile-save-btn"
        onClick={handleSave}
        disabled={status === 'saving'}
        className={`w-full mt-5 py-4 rounded-[16px] text-white text-base font-bold shadow-lg transition-all duration-300 active:scale-[0.98] disabled:opacity-70 ${
          status === 'saved'
            ? 'bg-emerald-500 scale-[0.98]'
            : 'bg-[#2e5bf0] hover:bg-[#2348d8]'
        }`}
      >
        {status === 'saving' ? 'Saving...' : status === 'saved' ? '✓ Saved!' : 'Save Changes'}
      </button>
    </div>
  );
}
