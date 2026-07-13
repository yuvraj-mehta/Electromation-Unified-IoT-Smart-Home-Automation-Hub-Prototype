import { Outlet } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store/store';
import { setUser } from '../../store/authSlice';
import { Loader2 } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import { isPowerOn } from '../../api/types';
import { userApi } from '../../api/user.api';

export default function ProfileLayout() {
  const user    = useSelector((s: RootState) => s.auth.user);
  const devices = useSelector((s: RootState) => Object.values(s.deviceApi.devices));
  const runningCount = devices.filter(d => isPowerOn(d)).length;

  const firstName   = user?.firstname ?? 'there';
  const initials    = user ? (user.firstname[0] + (user.lastname?.[0] ?? '')).toUpperCase() : '?';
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

  const pictureUrl = picture?.key === pictureKey ? picture.url : null;
  const avatarRight = (
    <div className="relative">
      <div 
        className="w-10 h-10 rounded-full overflow-hidden border-2 border-white/40 shadow-lg bg-[#93c5fd] flex items-center justify-center relative"
      >
        {pictureUrl ? (
          <img src={pictureUrl} alt={firstName} className="w-full h-full object-cover"
            onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
        ) : (
          <span className="text-blue-800 font-bold text-sm">{initials}</span>
        )}
      </div>
      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-[#2e5bf0] pointer-events-none" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#EEF0F8] flex flex-col pb-32 md:pb-10">
      <PageHeader title="Profile" right={avatarRight}>
        {/* Greeting strip inside the blue header */}
        <div className="flex items-center justify-between mt-1">
          <div>
            <h2 className="text-white font-bold leading-tight" style={{ fontSize: 'var(--fs-section)' }}>
              Hi, {firstName} 👋
            </h2>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="w-2 h-2 rounded-full bg-green-400 inline-block" />
              <p className="text-blue-100 font-medium" style={{ fontSize: 'var(--fs-item-sub)' }}>
                {runningCount} device{runningCount !== 1 ? 's' : ''} running
              </p>
            </div>
          </div>
        </div>
      </PageHeader>

      {/* Sub-page content */}
      <div className="flex-1 px-5 md:px-10 pt-5 pb-6 max-w-3xl md:mx-auto md:w-full">
        <Outlet />
      </div>
    </div>
  );
}
