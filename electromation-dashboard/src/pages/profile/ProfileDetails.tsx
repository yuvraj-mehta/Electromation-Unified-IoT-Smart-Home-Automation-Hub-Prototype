import { useState, useEffect, useRef } from 'react';
import { Loader2, Camera } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { setUser } from '../../store/authSlice';
import type { AppDispatch, RootState } from '../../store/store';
import { userApi } from '../../api/user.api';

export default function ProfileDetails() {
  const dispatch  = useDispatch<AppDispatch>();
  const authUser  = useSelector((s: RootState) => s.auth.user);

  const [firstname, setFirstname] = useState('');
  const [lastname,  setLastname]  = useState('');
  const [birthdate, setBirthdate] = useState('');
  const [language,  setLanguage]  = useState('en');
  const [status,    setStatus]    = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [error,     setError]     = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const pictureKey = authUser?.profile_picture ?? null;
  const [picture, setPicture] = useState<{ key: string; url: string | null } | null>(null);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;

    if (!pictureKey) return undefined;

    userApi.getPictureObjectUrl()
      .then((url) => {
        if (!active) {
          if (url) URL.revokeObjectURL(url);
          return;
        }
        objectUrl = url;
        setPicture({ key: pictureKey, url });
      })
      .catch(() => {
        if (active) setPicture({ key: pictureKey, url: null });
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [pictureKey]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setUploading(true);
    try {
      const updatedUser = await userApi.uploadPicture(file);
      dispatch(setUser(updatedUser));
    } catch (err) {
      console.error('Failed to upload picture:', err);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const pictureUrl = picture?.key === pictureKey ? picture.url : null;
  const initials = authUser ? (authUser.firstname[0] + (authUser.lastname?.[0] ?? '')).toUpperCase() : '?';

  // Pre-fill from server user
  useEffect(() => {
    if (authUser) {
      setFirstname(authUser.firstname ?? '');
      setLastname(authUser.lastname ?? '');
      setBirthdate(authUser.birthdate ?? '');
      setLanguage(authUser.language ?? 'en');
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
        birthdate: birthdate || undefined,
        language:  language || undefined,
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

        {/* Profile Picture Upload */}
        <div className="flex flex-col items-center gap-3 mt-2 mb-2">
          <div className="relative">
            <input 
              type="file" 
              accept="image/jpeg,image/png,image/webp,image/gif" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleFileChange}
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="w-24 h-24 rounded-full overflow-hidden border-[3px] border-gray-100 shadow-sm bg-[#93c5fd] flex items-center justify-center relative cursor-pointer group transition-transform hover:scale-105 active:scale-95"
            >
              {uploading ? (
                <Loader2 size={32} className="animate-spin text-white z-10" />
              ) : pictureUrl ? (
                <img src={pictureUrl} alt="Avatar" className="w-full h-full object-cover"
                  onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
              ) : (
                <span className="text-blue-800 font-bold text-3xl">{initials}</span>
              )}
              
              {!uploading && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera className="text-white w-8 h-8" />
                </div>
              )}
            </button>
          </div>
          <p className="text-sm font-medium text-gray-500">Profile Picture</p>
        </div>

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

        {/* Birthdate */}
        <div className="flex flex-col gap-1.5">
          <label className="text-gray-500 text-sm font-medium">Birthdate</label>
          <input
            id="profile-birthdate"
            type="date"
            value={birthdate}
            onChange={e => { setBirthdate(e.target.value); setStatus('idle'); setError(''); }}
            className="w-full bg-gray-50 border border-gray-200 rounded-[14px] px-4 py-3 text-gray-900 text-[0.9375rem] font-medium outline-none focus:border-[#2e5bf0] focus:bg-white transition-colors"
          />
        </div>

        {/* Language */}
        <div className="flex flex-col gap-1.5">
          <label className="text-gray-500 text-sm font-medium">Language</label>
          <select
            id="profile-language"
            value={language}
            onChange={e => { setLanguage(e.target.value); setStatus('idle'); setError(''); }}
            className="w-full bg-gray-50 border border-gray-200 rounded-[14px] px-4 py-3 text-gray-900 text-[0.9375rem] font-medium outline-none focus:border-[#2e5bf0] focus:bg-white transition-colors appearance-none"
          >
            <option value="en">English</option>
            <option value="es">Español</option>
            <option value="fr">Français</option>
            <option value="de">Deutsch</option>
          </select>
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
