import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Camera, Loader2, Check } from 'lucide-react';
import type { AppDispatch, RootState } from '../../store/store';
import { updateProfileThunk, clearError, setUser } from '../../store/authSlice';
import { userApi } from '../../api/user.api';

export default function ProfileDetails() {
  const dispatch   = useDispatch<AppDispatch>();
  const { user, loading, error } = useSelector((s: RootState) => s.auth);

  const [firstname,    setFirstname]    = useState(user?.firstname  || '');
  const [lastname,     setLastname]     = useState(user?.lastname   || '');
  const [language,     setLanguage]     = useState(user?.language   || 'en');
  const [birthdate,    setBirthdate]    = useState(user?.birthdate  || '');
  const [success,      setSuccess]      = useState(false);
  const [avatarTs,     setAvatarTs]     = useState(Date.now());      // cache-buster
  const [uploading,    setUploading]    = useState(false);
  const [uploadError,  setUploadError]  = useState<string | null>(null);
  const pictureKey = user?.profile_picture ? `${user.profile_picture}:${avatarTs}` : null;
  const [picture,      setPicture]      = useState<{ key: string; url: string | null } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const initials = user
    ? (user.firstname[0] + (user.lastname?.[0] ?? '')).toUpperCase()
    : '?';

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

  const pictureUrl = picture?.key === pictureKey ? picture.url : null;

  /* ── Save profile ─────────────────────────────────────────────────────── */
  const handleSave = async () => {
    setSuccess(false);
    dispatch(clearError());
    const result = await dispatch(updateProfileThunk({ firstname, lastname, language, birthdate }));
    if (updateProfileThunk.fulfilled.match(result)) {
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    }
  };

  /* ── Avatar upload ────────────────────────────────────────────────────── */
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const res = await userApi.uploadPicture(file);
      // Update Redux user so avatar shows everywhere immediately
      if (user) dispatch(setUser({ ...user, profile_picture: res.profile_picture }));
      setAvatarTs(Date.now());
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  /* ── Render ───────────────────────────────────────────────────────────── */
  return (
    <div className="flex flex-col h-full animate-in fade-in slide-in-from-bottom-2 duration-300 gap-6">

      {/* ── Avatar Card ── */}
      <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)] flex flex-col items-center gap-4">
        <div
          className="relative cursor-pointer group"
          onClick={() => !uploading && fileRef.current?.click()}
          title="Change profile picture"
        >
          {/* Avatar circle */}
          <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-blue-100 bg-[#93c5fd] flex items-center justify-center">
            {pictureUrl ? (
              <img
                src={pictureUrl}
                alt={user?.firstname ?? ''}
                className="w-full h-full object-cover"
                onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
              />
            ) : (
              <span className="text-blue-800 font-bold text-2xl">{initials}</span>
            )}
          </div>

          {/* Hover overlay */}
          <div className="absolute inset-0 rounded-full bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            {uploading
              ? <Loader2 size={20} className="text-white animate-spin" />
              : <Camera size={20} className="text-white" />
            }
          </div>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />

        <div className="text-center">
          <p className="font-semibold text-gray-900 text-[0.9375rem]">
            {user?.firstname} {user?.lastname}
          </p>
          <p className="text-gray-400 text-[0.8125rem]">{user?.email}</p>
        </div>

        {uploadError && (
          <p className="text-red-500 text-sm font-medium text-center">{uploadError}</p>
        )}
        {!uploadError && (
          <p className="text-gray-400 text-xs text-center">Tap your photo to change it</p>
        )}
      </div>

      {/* ── Personal Information Card ── */}
      <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
        <h2 className="app-section-title mb-6">Personal Information</h2>

        <div className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 text-red-500 text-sm font-medium border border-red-100">
              {error}
            </div>
          )}
          {success && (
            <div className="p-3 rounded-xl bg-green-50 text-green-600 text-sm font-medium border border-green-100 flex items-center gap-2">
              <Check size={15} /> Profile updated successfully!
            </div>
          )}

          {/* First Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-500 ml-1">First Name</label>
            <input
              type="text"
              value={firstname}
              onChange={e => setFirstname(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-[14px] px-4 py-3.5 text-gray-900 text-[0.9375rem] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium"
            />
          </div>

          {/* Last Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-500 ml-1">Last Name</label>
            <input
              type="text"
              value={lastname}
              onChange={e => setLastname(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-[14px] px-4 py-3.5 text-gray-900 text-[0.9375rem] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium"
            />
          </div>

          {/* Preferred Language */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-500 ml-1">Preferred Language</label>
            <select
              value={language}
              onChange={e => setLanguage(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-[14px] px-4 py-3.5 text-gray-900 text-[0.9375rem] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium appearance-none"
            >
              <option value="en">English</option>
              <option value="hi">हिंदी (Hindi)</option>
              <option value="es">Español</option>
              <option value="fr">Français</option>
              <option value="de">Deutsch</option>
            </select>
          </div>

          {/* Birthdate */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-500 ml-1">Date of Birth</label>
            <input
              type="date"
              value={birthdate}
              onChange={e => setBirthdate(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-[14px] px-4 py-3.5 text-gray-900 text-[0.9375rem] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium"
            />
          </div>
        </div>
      </div>

      {/* ── Save Button ── */}
      <div className="mb-4">
        <button
          id="save-profile-btn"
          onClick={handleSave}
          disabled={loading}
          className="w-full bg-[#2e5bf0] hover:bg-blue-700 text-white font-semibold py-4 rounded-[16px] shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {loading
            ? <><Loader2 size={18} className="animate-spin" /> Saving...</>
            : 'Save Changes'
          }
        </button>
      </div>

    </div>
  );
}
