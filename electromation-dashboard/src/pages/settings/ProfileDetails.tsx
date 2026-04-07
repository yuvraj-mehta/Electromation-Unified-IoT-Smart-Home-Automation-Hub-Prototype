import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store/store';
import { updateProfileThunk, clearError } from '../../store/authSlice';

export default function ProfileDetails() {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { user, loading, error } = useSelector((s: RootState) => s.auth);

  const [firstname, setFirstname] = useState(user?.firstname || '');
  const [lastname,  setLastname]  = useState(user?.lastname  || '');
  const [language,  setLanguage]  = useState(user?.language  || 'en');
  const [success,   setSuccess]   = useState(false);

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const handleSave = async () => {
    setSuccess(false);
    const result = await dispatch(updateProfileThunk({
      firstname,
      lastname,
      language
    }));

    if (updateProfileThunk.fulfilled.match(result)) {
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        navigate('/settings');
      }, 1500);
    }
  };

  return (
    <div className="flex flex-col h-full animate-in fade-in slide-in-from-bottom-2 duration-300">

      {/* Personal Information Card */}
      <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
        <h2 className="app-section-title mb-6">Personal Information</h2>

        <div className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 text-red-500 text-sm font-medium border border-red-100">
              {error}
            </div>
          )}
          {success && (
            <div className="p-3 rounded-xl bg-green-50 text-green-600 text-sm font-medium border border-green-100">
              Profile updated successfully!
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-500 ml-1">First Name</label>
            <input
              type="text"
              value={firstname}
              onChange={(e) => setFirstname(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-[14px] px-4 py-3.5 text-gray-900 text-[0.9375rem] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-500 ml-1">Last Name</label>
            <input
              type="text"
              value={lastname}
              onChange={(e) => setLastname(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-[14px] px-4 py-3.5 text-gray-900 text-[0.9375rem] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-500 ml-1">Preferred Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-[14px] px-4 py-3.5 text-gray-900 text-[0.9375rem] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium appearance-none"
            >
              <option value="en">English</option>
              <option value="fr">Français</option>
              <option value="es">Español</option>
              <option value="de">Deutsch</option>
            </select>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="mt-8 mb-4">
        <button
          onClick={handleSave}
          disabled={loading}
          className="w-full bg-[#2e5bf0] hover:bg-blue-700 text-white font-semibold py-4 rounded-[16px] shadow-sm transition-all flex items-center justify-center disabled:bg-blue-300"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            'Save Changes'
          )}
        </button>
      </div>

    </div>
  );
}
