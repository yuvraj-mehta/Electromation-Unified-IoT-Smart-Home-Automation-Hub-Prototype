import { Home, Plus, Bell, Settings } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';
import type { RootState } from '../store/store';

export default function BottomNav() {
  const location = useLocation();
  const currentPath = location.pathname;
  const unreadCount = useSelector((s: RootState) =>
    s.notifications.items.filter(n => !n.is_read).length
  );

  const tabs = [
    { id: 'home', icon: Home, label: 'Home', path: '/' },
    { id: 'add', icon: Plus, label: 'Add', path: '/add' },
    { id: 'notifications', icon: Bell, label: 'Notification', path: '/notifications' },
    { id: 'settings', icon: Settings, label: 'Settings', path: '/settings' },
  ];

  return (
    <>
      <div className="fixed bottom-12 left-0 w-full bg-[#EEF0F8] px-6 py-4 flex justify-between items-center z-40 pb-6 pt-2">
        {tabs.map((tab) => {
          const isActive = tab.path === '/'
            ? currentPath === '/' || currentPath.startsWith('/device') || currentPath.startsWith('/profile')
            : currentPath.startsWith(tab.path);
          
          return (
            <Link
              key={tab.id}
              to={tab.path}
              className="relative flex flex-col items-center gap-2 group w-16 h-16 justify-center rounded-[20px] bg-white soft-shadow tap-highlight-transparent"
            >
              {isActive && (
                <motion.div
                  layoutId="bottom-nav-active"
                  className="absolute inset-0 bg-[#2e5bf0] rounded-[20px] shadow-[0_4px_16px_rgba(46,91,240,0.3)] z-0"
                  initial={false}
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
              {/* Unread badge — only on the notifications tab */}
              {tab.id === 'notifications' && unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 bg-red-500 rounded-full text-white text-[0.5rem] font-bold flex items-center justify-center px-1 z-20 leading-none">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
              <tab.icon
                size={22}
                className={`relative z-10 transition-colors duration-200 ${isActive ? 'text-white' : 'text-gray-900'}`}
                strokeWidth={isActive ? 2.5 : 2}
              />
            </Link>
          );
        })}
      </div>
      {/* Brand Footer */}
      <div className="fixed bottom-0 left-0 w-full h-12 bg-[#2e5bf0] flex items-center justify-center z-50">
        <div className="flex items-center gap-2 text-white/90">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-white">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
          </svg>
          <span className="font-semibold tracking-wide">Electromations</span>
        </div>
      </div>
    </>
  );
}
