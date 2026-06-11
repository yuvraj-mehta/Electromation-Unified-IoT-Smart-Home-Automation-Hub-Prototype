import { User, Cloud, CreditCard, Activity, Bell, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logoutThunk } from '../store/authSlice';
import type { AppDispatch, RootState } from '../store/store';
import PageHeader from '../components/PageHeader';
import { isPowerOn } from '../api/types';
import { userApi } from '../api/user.api';

const settingsOptions = [
  { id: 'account',       icon: User,       title: 'Account & Profile',    subtitle: 'Manage your profile settings',  iconBg: 'bg-blue-100',    iconColor: 'text-blue-500' },
  { id: 'cloud',         icon: Cloud,      title: 'Cloud Setting',        subtitle: 'Cloud credentials & security',  iconBg: 'bg-purple-100',  iconColor: 'text-purple-500' },
  { id: 'subscription',  icon: CreditCard, title: 'Subscription & Plan',  subtitle: 'Manage your subscription',      iconBg: 'bg-emerald-100', iconColor: 'text-emerald-500' },
  { id: 'device',        icon: Activity,   title: 'Device & System',      subtitle: 'Device management & access',    iconBg: 'bg-orange-100',  iconColor: 'text-orange-500' },
  { id: 'notifications', icon: Bell,       title: 'Notification & Health',subtitle: 'Alerts and device status',      iconBg: 'bg-yellow-100',  iconColor: 'text-yellow-600' },
];

export default function Settings() {
  const navigate   = useNavigate();
  const dispatch   = useDispatch<AppDispatch>();
  const user       = useSelector((s: RootState) => s.auth.user);
  const devices    = useSelector((s: RootState) => Object.values(s.deviceApi.devices));
  const runningCount = devices.filter(d => isPowerOn(d)).length;

  const initials   = user ? (user.firstname[0] + (user.lastname?.[0] ?? '')).toUpperCase() : '?';
  const pictureKey = user?.profile_picture ?? null;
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

  const handleLogout = () =>
    dispatch(logoutThunk()).then(() => navigate('/login'));

  const pictureUrl = picture?.key === pictureKey ? picture.url : null;
  const avatarRight = (
    <div className="relative">
      <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white/30 bg-[#93c5fd] flex items-center justify-center">
        {pictureUrl ? (
          <img src={pictureUrl} alt={user?.firstname ?? ''} className="w-full h-full object-cover"
            onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
        ) : (
          <span className="text-blue-800 font-bold text-sm">{initials}</span>
        )}
      </div>
      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-[#2e5bf0]" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#EEF0F8] flex flex-col pb-32 md:pb-10">
      <PageHeader title="Settings" right={avatarRight}>
        {/* Running device count strip */}
        <div className="flex items-center gap-1.5 mt-1">
          <span className="w-2 h-2 rounded-full bg-green-400 inline-block" />
          <p className="text-blue-100 font-medium" style={{ fontSize: 'var(--fs-item-sub)' }}>
            {runningCount} device{runningCount !== 1 ? 's' : ''} running
          </p>
        </div>
      </PageHeader>

      {/* Menu grid */}
      <div className="flex-1 px-5 md:px-10 pt-6 pb-4 max-w-3xl md:mx-auto md:w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {settingsOptions.map((opt) => (
            <Link key={opt.id} to={`/settings/${opt.id}`}
              className="bg-white rounded-[24px] px-5 py-4 flex items-center gap-4 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition-all duration-300 group"
            >
              <div className={`app-icon-bubble ${opt.iconBg} ${opt.iconColor}`}>
                <opt.icon size={22} strokeWidth={2} />
              </div>
              <div className="flex-1">
                <p className="app-item-title">{opt.title}</p>
                <p className="app-item-subtitle">{opt.subtitle}</p>
              </div>
              <svg className="text-gray-300 group-hover:text-[#2e5bf0] transition-colors flex-shrink-0" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </Link>
          ))}
        </div>

        {/* Logout */}
        <button onClick={handleLogout}
          className="w-full mt-5 bg-red-50 border border-red-100 rounded-[24px] px-5 py-4 flex items-center gap-4 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgba(239,68,68,0.15)] hover:-translate-y-0.5 transition-all duration-300 group"
        >
          <div className="app-icon-bubble bg-red-100 text-red-500">
            <LogOut size={22} strokeWidth={2} />
          </div>
          <div className="flex-1 text-left">
            <p className="text-red-500 app-item-title">Logout</p>
            <p className="text-red-400 app-item-subtitle">Sign out from your account</p>
          </div>
          <svg className="text-red-300 flex-shrink-0" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
