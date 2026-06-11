import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, Image } from 'react-native';
import { DoorOpen, Smartphone, ChevronRight } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAppSelector } from '../../../src/store/hooks';
import { userApi } from '../../../src/api/user.api';

export default function AddScreen() {
  const router = useRouter();
  const user = useAppSelector((s) => s.auth.user);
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
    ? (user.firstname[0] + (user.lastname?.[0] ?? '')).toUpperCase()
    : '?';

  return (
    <View className="flex-1 bg-[#EEF0F8]">
      {/* Sticky Header Banner */}
      <View className="bg-[#2e5bf0] pt-16 rounded-b-[32px] px-6 pb-8 shadow-md flex-row justify-between items-end z-10 h-56">
        <View>
          <Text className="text-white text-3xl font-bold tracking-tight">Add New</Text>
          <Text className="text-blue-100 text-xs font-semibold mt-1">
            Configure your smart home
          </Text>
        </View>

        {/* Profile Avatar */}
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

      {/* Main Content */}
      <View className="px-6 pt-8 pb-4">
        <Text className="text-gray-800 font-bold text-lg mb-1">What would you like to add?</Text>
        <Text className="text-gray-400 text-xs mb-6">Choose an option to continue</Text>

        <View className="gap-4">
          {/* Add Room */}
          <Pressable
            onPress={() => router.push('/add/room' as any)}
            className="bg-white rounded-[24px] p-5 shadow-sm border border-gray-100 flex-row items-center justify-between active:bg-gray-50"
          >
            <View className="flex-row items-center gap-4 flex-1">
              <View className="w-12 h-12 bg-blue-50 rounded-full items-center justify-center">
                <DoorOpen size={24} color="#2e5bf0" strokeWidth={2.5} />
              </View>
              <View className="flex-1 pr-2">
                <Text className="text-gray-900 font-bold text-base mb-0.5">Add New Room</Text>
                <Text className="text-gray-400 text-xs">Create a new room to organize your devices</Text>
              </View>
            </View>
            <ChevronRight size={20} color="#d1d5db" strokeWidth={2.5} />
          </Pressable>

          {/* Add Device */}
          <Pressable
            onPress={() => router.push('/add/device' as any)}
            className="bg-white rounded-[24px] p-5 shadow-sm border border-gray-100 flex-row items-center justify-between active:bg-gray-50"
          >
            <View className="flex-row items-center gap-4 flex-1">
              <View className="w-12 h-12 bg-blue-50 rounded-full items-center justify-center">
                <Smartphone size={24} color="#2e5bf0" strokeWidth={2.5} />
              </View>
              <View className="flex-1 pr-2">
                <Text className="text-gray-900 font-bold text-base mb-0.5">Add New Device</Text>
                <Text className="text-gray-400 text-xs">Connect a smart device to your home</Text>
              </View>
            </View>
            <ChevronRight size={20} color="#d1d5db" strokeWidth={2.5} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}
