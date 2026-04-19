import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, CheckCheck, BellOff, Camera, Lock, Download, Zap, Wifi, Wind, Lightbulb, Droplets } from 'lucide-react';
import type { RootState } from '../store/store';
import {
  fetchNotifications,
  markReadThunk,
  markAllReadThunk,
  deleteNotificationThunk,
  clearAllNotificationsThunk,
} from '../store/notificationSlice';
import PageHeader from '../components/PageHeader';

const IconMap: Record<string, React.ElementType> = {
  camera: Camera, lock: Lock, download: Download, zap: Zap,
  wifi: Wifi, fan: Wind, light: Lightbulb, droplets: Droplets,
  bell: CheckCheck,
};

const FILTERS = ['All', 'Unread', 'Security', 'Device', 'System', 'Energy'] as const;
type Filter = typeof FILTERS[number];

export default function Notifications() {
  const dispatch = useDispatch();
  const { items: notifications, loading } = useSelector((state: RootState) => state.notifications);
  const [activeFilter, setActiveFilter] = useState<Filter>('All');

  useEffect(() => {
    dispatch(fetchNotifications() as any);
  }, [dispatch]);

  const safeNotifications = Array.isArray(notifications) ? notifications : [];
  const unreadCount = safeNotifications.filter(n => !n.is_read).length;

  const filtered = safeNotifications.filter(n => {
    if (activeFilter === 'All')    return true;
    if (activeFilter === 'Unread') return !n.is_read;
    return n.category === activeFilter.toLowerCase();
  });

  /* ── Right slot for header: "mark all read" button ── */
  const HeaderRight = unreadCount > 0 ? (
    <button
      onClick={() => dispatch(markAllReadThunk() as any)}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-700/50 hover:bg-blue-700 transition font-medium"
      style={{ fontSize: 'var(--fs-item-sub)' }}
      title="Mark all as read"
    >
      <CheckCheck size={15} />
      <span className="hidden sm:inline">Mark all read</span>
    </button>
  ) : <div className="w-10" />;

  return (
    <div className="flex flex-col min-h-screen animate-in fade-in duration-300 pb-32 md:pb-10 bg-[#EEF0F8]">

      {/* ── Shared header — identical structure to Settings, device pages ── */}
      <PageHeader title="Notifications" right={HeaderRight}>
        {/* Stats bar inside blue strip */}
        <div className="bg-blue-500/40 rounded-2xl p-4 flex justify-between items-center backdrop-blur-sm border border-blue-400/30">
          <div className="flex items-center gap-2.5">
            <div className={`w-2.5 h-2.5 rounded-full ${unreadCount > 0 ? 'bg-red-400 animate-pulse' : 'bg-green-400'}`} />
            <span className="font-medium text-blue-50" style={{ fontSize: 'var(--fs-item-title)' }}>
              {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}` : 'All caught up!'}
            </span>
          </div>
          <span className="text-blue-200 font-medium" style={{ fontSize: 'var(--fs-item-sub)' }}>{safeNotifications.length} total</span>
        </div>
      </PageHeader>

      {/* ── Content ── */}
      <div className="max-w-3xl md:mx-auto md:w-full px-6 md:px-10">

        {/* Filter pills */}
        <div className="flex gap-2.5 pt-5 pb-1 overflow-x-auto hide-scrollbar">
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={activeFilter === f ? 'app-pill-active' : 'app-pill'}
            >
              {f}{f === 'Unread' && unreadCount > 0 ? ` (${unreadCount})` : ''}
            </button>
          ))}
        </div>

        {/* List */}
        <div className="pt-4 grid grid-cols-1 xl:grid-cols-2 gap-3">
          <AnimatePresence initial={false} mode="popLayout">
            {loading && safeNotifications.length === 0 ? (
              <div className="col-span-2 flex justify-center py-20">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : filtered.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="col-span-2 flex flex-col items-center justify-center py-20 text-gray-400"
              >
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                  <BellOff size={24} className="text-gray-300" />
                </div>
                <p className="font-semibold text-gray-500" style={{ fontSize: 'var(--fs-item-title)' }}>No notifications here</p>
                <p className="mt-1" style={{ fontSize: 'var(--fs-item-sub)' }}>Try a different filter</p>
              </motion.div>
            ) : (
              filtered.map(alert => {
                const Icon = IconMap[alert.icon] || IconMap.bell;
                const categoryStyles = {
                  security: { bg: 'bg-orange-100', color: 'text-orange-500' },
                  energy:   { bg: 'bg-red-100',    color: 'text-red-500' },
                  system:   { bg: 'bg-blue-100',   color: 'text-blue-500' },
                  device:   { bg: 'bg-gray-100',   color: 'text-gray-500' },
                }[alert.category] || { bg: 'bg-gray-100', color: 'text-gray-500' };

                return (
                  <motion.div
                    key={alert.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.92, x: 40, transition: { duration: 0.2 } }}
                    transition={{ duration: 0.28, ease: 'easeOut' }}
                    onClick={() => !alert.is_read && dispatch(markReadThunk(alert.id) as any)}
                    className={`bg-white rounded-[24px] p-5 flex gap-4 items-start relative overflow-hidden cursor-pointer group transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] ${
                      !alert.is_read ? 'border-l-4 border-[#2e5bf0] shadow-sm' : 'border border-gray-100 shadow-[0_4px_20px_rgba(0,0,0,0.04)]'
                    }`}
                  >
                    <div className={`app-icon-bubble ${categoryStyles.bg} ${categoryStyles.color}`}>
                      <Icon size={20} strokeWidth={2.5} />
                    </div>

                    <div className="flex-1 min-w-0 pr-2">
                      <div className="flex items-start justify-between gap-2 mb-0.5">
                        <h3 className={`app-item-title ${alert.is_read ? 'text-gray-600' : 'text-gray-900'}`}>
                          {alert.title}
                        </h3>
                        <span className="text-gray-400 whitespace-nowrap mt-0.5" style={{ fontSize: 'var(--fs-badge)' }}>
                          {(() => {
                            try {
                              if (!alert.created_at) return '';
                              const d = new Date(alert.created_at);
                              if (isNaN(d.getTime())) return '';
                              return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                            } catch {
                              return '';
                            }
                          })()}
                        </span>
                      </div>
                      <p className="app-item-subtitle mt-0.5 line-clamp-2">{alert.message}</p>
                      <div className="flex items-center gap-2 mt-2.5">
                        <span className={`font-semibold px-2.5 py-0.5 rounded-full capitalize ${
                          alert.category === 'security' ? 'bg-orange-50 text-orange-500' :
                          alert.category === 'energy'   ? 'bg-red-50 text-red-500' :
                          alert.category === 'system'   ? 'bg-blue-50 text-blue-500' :
                                                          'bg-gray-100 text-gray-500'
                        }`} style={{ fontSize: 'var(--fs-badge)' }}>
                          {alert.category}
                        </span>
                        {!alert.is_read && (
                          <span className="text-[#2e5bf0] font-semibold" style={{ fontSize: 'var(--fs-badge)' }}>Tap to mark read</span>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={e => { e.stopPropagation(); dispatch(deleteNotificationThunk(alert.id) as any); }}
                      className="absolute top-4 right-4 p-1.5 rounded-full text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100"
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>

                    {!alert.is_read && (
                      <div className="absolute bottom-5 right-5 w-2 h-2 bg-[#2e5bf0] rounded-full" />
                    )}
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>

        {safeNotifications.length > 0 && (
          <motion.div layout className="mt-5 mb-2">
            <button
              onClick={() => dispatch(clearAllNotificationsThunk() as any)}
              className="w-full bg-white text-red-500 border border-red-100 rounded-[20px] py-4 flex items-center justify-center gap-2 font-semibold hover:bg-red-50 transition-colors"
              style={{ fontSize: 'var(--fs-item-title)' }}
            >
              <Trash2 size={16} /> Clear All Notifications
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
