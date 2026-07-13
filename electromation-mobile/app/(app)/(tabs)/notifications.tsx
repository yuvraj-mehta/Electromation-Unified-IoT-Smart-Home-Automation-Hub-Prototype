import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  FlatList,
  Platform,
  Image,
} from 'react-native';
import { useAppDispatch, useAppSelector } from '../../../src/store/hooks';
import { useRouter } from 'expo-router';
import { userApi } from '../../../src/api/user.api';
import {
  Trash2,
  CheckCheck,
  BellOff,
  Camera,
  Lock,
  Download,
  Zap,
  Wifi,
  Wind,
  Lightbulb,
  Droplets,
} from 'lucide-react-native';
import {
  fetchNotifications,
  markReadThunk,
  markAllReadThunk,
  deleteNotificationThunk,
  clearAllNotificationsThunk,
} from '../../../src/store/notificationSlice';

const IconMap: Record<string, React.ElementType> = {
  camera: Camera,
  lock: Lock,
  download: Download,
  zap: Zap,
  wifi: Wifi,
  fan: Wind,
  light: Lightbulb,
  droplets: Droplets,
  bell: CheckCheck,
};

const FILTERS = ['All', 'Unread', 'Security', 'Device', 'System', 'Energy'] as const;
type Filter = typeof FILTERS[number];

export default function NotificationsScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { items: notifications, loading } = useAppSelector((state) => state.notifications);
  const user = useAppSelector((s) => s.auth.user);
  const [activeFilter, setActiveFilter] = useState<Filter>('All');
  const [profilePictureUrl, setProfilePictureUrl] = useState<string | null>(null);

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  useEffect(() => {
    if (user?.profile_picture) {
      userApi.getPictureSource()
        .then((source) => {
          if (source && 'uri' in source) {
            setProfilePictureUrl(source.uri);
          }
        })
        .catch(() => setProfilePictureUrl(null));
    }
  }, [user?.profile_picture]);

  const initials = user
    ? ((user.firstname?.[0] || '') + (user.lastname?.[0] || '')).toUpperCase() || '?'
    : '?';

  const safeNotifications = Array.isArray(notifications) ? notifications : [];
  const unreadCount = safeNotifications.filter((n) => !n.is_read).length;

  const filtered = safeNotifications.filter((n) => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Unread') return !n.is_read;
    return n.category === activeFilter.toLowerCase();
  });

  const handleMarkAllRead = () => {
    dispatch(markAllReadThunk());
  };

  const handleMarkRead = (id: string) => {
    dispatch(markReadThunk(id));
  };

  const handleDelete = (id: string) => {
    dispatch(deleteNotificationThunk(id));
  };

  const handleClearAll = () => {
    dispatch(clearAllNotificationsThunk());
  };

  return (
    <View className="flex-1 bg-[#EEF0F8]">
      {/* Sticky Header Banner */}
      <View className="bg-[#2e5bf0] pt-16 rounded-b-[32px] px-6 pb-8 shadow-md flex-row justify-between items-end z-10 h-56">
        <View>
          <Text className="text-white text-3xl font-bold tracking-tight">Notifications</Text>
          <View className="flex-row items-center gap-1.5 mt-2">
            <View className={`w-2 h-2 rounded-full ${unreadCount > 0 ? 'bg-red-400' : 'bg-green-400'}`} />
            <Text className="text-blue-100 text-xs font-semibold">
              {unreadCount > 0 ? `${unreadCount} unread alerts` : 'All caught up!'}
            </Text>
          </View>
        </View>

        {unreadCount > 0 ? (
          <Pressable
            onPress={handleMarkAllRead}
            className="flex-row items-center gap-1.5 px-3.5 py-2 bg-black/10 active:bg-black/20 rounded-full border border-white/10 mb-0.5"
          >
            <CheckCheck size={16} color="#ffffff" strokeWidth={2.5} />
            <Text className="text-white text-xs font-bold">Mark all read</Text>
          </Pressable>
        ) : (
          <Pressable onPress={() => router.push('/profile')} className="relative mb-0.5">
            <View className="w-11 h-11 bg-[#93c5fd] rounded-full overflow-hidden border-2 border-white/30 items-center justify-center">
              {profilePictureUrl ? (
                <Image source={{ uri: profilePictureUrl }} className="w-full h-full object-cover" />
              ) : (
                <Text className="text-blue-800 font-bold text-sm">{initials}</Text>
              )}
            </View>
            <View className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border border-white rounded-full" />
          </Pressable>
        )}
      </View>

      {/* Content Container */}
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 160 }}>
        {/* Stats card inside body */}
        <View className="mx-6 mt-6 bg-white rounded-2xl p-4 flex-row justify-between items-center border border-gray-100 shadow-sm">
          <View className="flex-row items-center gap-2">
            <View className={`w-2.5 h-2.5 rounded-full ${unreadCount > 0 ? 'bg-red-400' : 'bg-green-400'}`} />
            <Text className="font-bold text-gray-900 text-sm">
              {unreadCount > 0 ? `${unreadCount} unread alerts` : 'All caught up!'}
            </Text>
          </View>
          <Text className="text-gray-400 text-xs font-semibold">{safeNotifications.length} total</Text>
        </View>
        {/* Horizontal Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 24, paddingVertical: 16, gap: 10 }}
        >
          {FILTERS.map((f) => {
            const isActive = activeFilter === f;
            return (
              <Pressable
                key={f}
                onPress={() => setActiveFilter(f)}
                className={`px-4 py-2 rounded-full border ${
                  isActive ? 'bg-[#2e5bf0] border-[#2e5bf0]' : 'bg-white border-gray-200'
                }`}
              >
                <Text className={`text-xs font-bold ${isActive ? 'text-white' : 'text-gray-600'}`}>
                  {f}
                  {f === 'Unread' && unreadCount > 0 ? ` (${unreadCount})` : ''}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Notification List */}
        <View className="px-6 gap-3">
          {loading && safeNotifications.length === 0 ? (
            <ActivityIndicator size="large" color="#2e5bf0" className="py-20" />
          ) : filtered.length === 0 ? (
            <View className="items-center justify-center py-20">
              <View className="w-16 h-16 rounded-full bg-white items-center justify-center mb-4 shadow-sm">
                <BellOff size={24} color="#9ca3af" />
              </View>
              <Text className="font-bold text-gray-500 text-base">No notifications here</Text>
              <Text className="text-xs text-gray-400 mt-1">Try a different filter</Text>
            </View>
          ) : (
            filtered.map((alert) => {
              const Icon = IconMap[alert.icon] || IconMap.bell;
              const isUnread = !alert.is_read;

              const categoryColors: Record<string, { bg: string; text: string }> = {
                security: { bg: 'bg-orange-50', text: 'text-orange-500' },
                energy: { bg: 'bg-red-50', text: 'text-red-500' },
                system: { bg: 'bg-blue-50', text: 'text-blue-500' },
                device: { bg: 'bg-gray-100', text: 'text-gray-500' },
              };
              const colors = categoryColors[alert.category] || categoryColors.device;

              return (
                <Pressable
                  key={alert.id}
                  onPress={() => isUnread && handleMarkRead(alert.id)}
                  className={`bg-white rounded-[24px] p-5 flex-row gap-4 border relative ${
                    isUnread ? 'border-l-4 border-l-[#2e5bf0] border-y-transparent border-r-transparent' : 'border-gray-100'
                  }`}
                >
                  {/* Category icon bubble */}
                  <View className={`w-10 h-10 rounded-full items-center justify-center ${colors.bg}`}>
                    <Icon size={20} color={isUnread ? '#2e5bf0' : '#6b7280'} strokeWidth={2.5} />
                  </View>

                  <View className="flex-1 pr-4">
                    <View className="flex-row justify-between items-start mb-1 gap-2">
                      <Text className={`font-bold text-sm flex-1 ${isUnread ? 'text-gray-900' : 'text-gray-500'}`}>
                        {alert.title}
                      </Text>
                      <Text className="text-[10px] text-gray-400 font-medium mt-0.5">
                        {alert.created_at ? new Date(alert.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </Text>
                    </View>

                    <Text className="text-gray-400 text-xs leading-relaxed mb-3 pr-2">{alert.message}</Text>

                    <View className="flex-row items-center gap-3">
                      <View className={`px-2.5 py-0.5 rounded-full ${colors.bg}`}>
                        <Text className={`text-[10px] font-bold capitalize ${colors.text}`}>{alert.category}</Text>
                      </View>
                      {isUnread && (
                        <Text className="text-[#2e5bf0] text-[10px] font-semibold">Mark read</Text>
                      )}
                    </View>
                  </View>

                  {/* Delete button */}
                  <Pressable
                    onPress={() => handleDelete(alert.id)}
                    className="absolute top-4 right-4 p-1.5 rounded-full bg-red-50/50"
                  >
                    <Trash2 size={14} color="#f87171" />
                  </Pressable>

                  {/* Unread indicator dot */}
                  {isUnread && (
                    <View className="absolute bottom-5 right-5 w-2.5 h-2.5 bg-[#2e5bf0] rounded-full" />
                  )}
                </Pressable>
              );
            })
          )}
        </View>

        {/* Clear All Button */}
        {safeNotifications.length > 0 && (
          <View className="px-6 mt-5">
            <Pressable
              onPress={handleClearAll}
              className="bg-white border border-red-100 rounded-[20px] py-4 items-center justify-center flex-row gap-2"
            >
              <Trash2 size={16} color="#ef4444" />
              <Text className="text-red-500 font-bold text-sm">Clear All Notifications</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
