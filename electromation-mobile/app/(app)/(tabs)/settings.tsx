import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Image,
} from 'react-native';
import { User, Cloud, CreditCard, Activity, Bell, LogOut, ChevronRight, BarChart2 } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAppDispatch, useAppSelector } from '../../../src/store/hooks';
import { logoutThunk } from '../../../src/store/authSlice';
import { isPowerOn } from '../../../src/api/types';
import { userApi } from '../../../src/api/user.api';
import { selectDevicesArray } from '../../../src/store/deviceApiSlice';

const settingsOptions = [
  { id: 'profile',       icon: User,       title: 'Account & Profile',    subtitle: 'Manage your profile settings',  iconBg: 'bg-blue-100',    iconColor: '#2e5bf0' },
  { id: 'cloud',         icon: Cloud,      title: 'Cloud Setting',        subtitle: 'Cloud credentials & security',  iconBg: 'bg-purple-100',  iconColor: '#a855f7' },
  { id: 'subscription',  icon: CreditCard, title: 'Subscription & Plan',  subtitle: 'Manage your subscription',      iconBg: 'bg-emerald-100', iconColor: '#10b981' },
  { id: 'device',        icon: Activity,   title: 'Device & System',      subtitle: 'Device management & access',    iconBg: 'bg-orange-100',  iconColor: '#f97316' },
  { id: 'statistics',    icon: BarChart2,  title: 'Statistics',           subtitle: 'Electricity usage & analytics', iconBg: 'bg-indigo-100',  iconColor: '#6366f1' },
  { id: 'notifications', icon: Bell,       title: 'Notification & Health',subtitle: 'Alerts and device status',      iconBg: 'bg-yellow-100',  iconColor: '#eab308' },
];

export default function SettingsScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const devices = useAppSelector(selectDevicesArray);
  const runningCount = devices.filter((d) => isPowerOn(d)).length;

  const [profilePictureUrl, setProfilePictureUrl] = useState<string | null>(null);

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

  const handleLogout = () => {
    dispatch(logoutThunk());
  };

  return (
    <View className="flex-1 bg-[#EEF0F8]">
      {/* Header Banner */}
      <View className="bg-[#2e5bf0] pt-16 rounded-b-[32px] px-6 pb-8 shadow-md flex-row justify-between items-end z-10 h-56">
        <View>
          <Text className="text-white text-3xl font-bold tracking-tight">Settings</Text>
          <View className="flex-row items-center gap-1.5 mt-2">
            <View className="w-2 h-2 rounded-full bg-green-400" />
            <Text className="text-blue-100 text-xs font-semibold">
              {runningCount} device{runningCount !== 1 ? 's' : ''} running
            </Text>
          </View>
        </View>

        {/* User profile bubble */}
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
      </View>

      {/* Menu Options ScrollView */}
      <ScrollView className="flex-1 px-6 pt-6" contentContainerStyle={{ paddingBottom: 160 }}>
        <View className="gap-3">
          {settingsOptions.map((opt) => (
            <Pressable
              key={opt.id}
              onPress={() => {
                if (opt.id === 'profile') {
                  router.push('/profile');
                } else {
                  // Direct to stub settings page or display message
                  router.push(`/settings/${opt.id}`);
                }
              }}
              className="bg-white rounded-[24px] px-5 py-4 flex-row items-center justify-between border border-transparent shadow-sm active:bg-gray-50"
            >
              <View className="flex-row items-center gap-4 flex-1">
                <View className={`w-10 h-10 rounded-full items-center justify-center ${opt.iconBg}`}>
                  <opt.icon size={20} color={opt.iconColor} strokeWidth={2} />
                </View>
                <View className="flex-1 pr-2">
                  <Text className="text-gray-900 font-bold text-sm">{opt.title}</Text>
                  <Text className="text-gray-400 text-xs mt-0.5">{opt.subtitle}</Text>
                </View>
              </View>
              <ChevronRight size={18} color="#d1d5db" strokeWidth={2.5} />
            </Pressable>
          ))}

          {/* Logout Button */}
          <Pressable
            onPress={handleLogout}
            className="bg-red-50 border border-red-100 rounded-[24px] px-5 py-4 flex-row items-center justify-between mt-4 active:bg-red-100/50"
          >
            <View className="flex-row items-center gap-4 flex-1">
              <View className="w-10 h-10 rounded-full bg-red-100 items-center justify-center">
                <LogOut size={20} color="#ef4444" strokeWidth={2} />
              </View>
              <View className="flex-1">
                <Text className="text-red-500 font-bold text-sm">Logout</Text>
                <Text className="text-red-400 text-xs mt-0.5">Sign out from your account</Text>
              </View>
            </View>
            <ChevronRight size={18} color="#fca5a5" strokeWidth={2.5} />
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}
