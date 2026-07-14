import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  Image,
  ActivityIndicator,
  FlatList,
  Dimensions,
} from 'react-native';
import {
  Search,
  Lightbulb,
  Tv,
  Settings2,
  Lock,
  Navigation2,
  Camera,
  Power,
  Fan,
  Wifi,
  X,
  Plus,
  Activity,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAppSelector, useAppDispatch } from '../../../src/store/hooks';
import { setFeatureValue, selectDevicesArray } from '../../../src/store/deviceApiSlice';
import type { Device } from '../../../src/api/types';
import { getFeature, isPowerOn } from '../../../src/api/types';
import { userApi } from '../../../src/api/user.api';

const typeIconMap: Record<string, React.ElementType> = {
  light: Lightbulb,
  fan: Fan,
  socket: Wifi,
  switch: Power,
  appliance: Tv,
  ac: Navigation2,
  camera: Camera,
  sensor: Activity,
};

const screenWidth = Dimensions.get('window').width;

export default function HomeScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  // Server-wired data
  const user = useAppSelector((s) => s.auth.user);
  const devices = useAppSelector(selectDevicesArray);
  const rooms = useAppSelector((s) => s.rooms.rooms);
  const apiLoading = useAppSelector((s) => s.deviceApi.loading);

  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [profilePictureUrl, setProfilePictureUrl] = useState<string | null>(null);

  // Load avatar picture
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

  const currentTab = activeTab || 'All';
  const runningCount = devices.filter((d) => isPowerOn(d)).length;

  const q = searchQuery.trim().toLowerCase();
  const displayedDevices = q
    ? devices.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          (d.brand ?? '').toLowerCase().includes(q) ||
          d.type.toLowerCase().includes(q)
      )
    : currentTab === 'All'
      ? devices
      : devices.filter((d) => {
          const room = rooms.find((r) => r.id === d.room_id);
          return room?.name === currentTab;
        });

  const isSearching = q.length > 0;

  const handlePowerToggle = (dev: Device) => {
    const powerFeature = getFeature(dev, 'power');
    if (!powerFeature) return;
    const newValue = powerFeature.current_value === 'ON' ? 'OFF' : 'ON';
    dispatch(
      setFeatureValue({
        deviceId: dev.id,
        featureId: powerFeature.id,
        value: newValue,
      })
    );
  };

  const initials = user
    ? ((user.firstname?.[0] || '') + (user.lastname?.[0] || '')).toUpperCase() || '?'
    : '?';
  const displayName = user?.firstname || 'there';

  return (
    <View className="flex-1 bg-[#EEF0F8]">
      {/* Sticky Header */}
      <View className="bg-[#2e5bf0] pt-16 rounded-b-[32px] px-6 pb-8 shadow-md flex-row justify-between items-end z-10 h-56">
        <View>
          <Text className="text-white text-3xl font-bold tracking-tight">
            Hi, {displayName} 👋
          </Text>
          <View className="flex-row items-center gap-1.5 mt-2">
            <View className="w-2 h-2 rounded-full bg-green-400" />
            <Text className="text-blue-100 text-xs font-semibold">
              {runningCount} devices running
            </Text>
          </View>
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

      {/* Scrollable container for Home Screen elements */}
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 160 }}>
        {/* Date and Search Bar */}
        <View className="px-6 pt-6">
          <Text className="text-gray-400 text-xs font-bold uppercase mb-2">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'short',
              day: 'numeric',
            })}
          </Text>

          {/* Search Bar */}
          <View className="bg-white rounded-2xl px-4 py-3 flex-row items-center gap-3 shadow-sm">
            <Search size={20} color="#9ca3af" strokeWidth={2} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search device, room, type..."
              placeholderTextColor="#9ca3af"
              className="flex-1 bg-transparent text-gray-900 text-sm font-medium h-6 p-0"
            />
            {isSearching && (
              <Pressable onPress={() => setSearchQuery('')}>
                <View className="p-1 rounded-full bg-gray-100">
                  <X size={14} color="#6b7280" />
                </View>
              </Pressable>
            )}
          </View>
        </View>

        {/* Room Switcher tabs */}
        {!isSearching && (
          <View className="mt-6">
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 24, gap: 16 }}
            >
              {[{ id: 'all', name: 'All' }, ...rooms].map((room) => {
                const isActive = room.name === currentTab;
                return (
                  <Pressable
                    key={room.id}
                    onPress={() => setActiveTab(room.name)}
                    onLongPress={() => router.push('/rooms' as any)}
                    className="pb-2 relative"
                  >
                    <Text className={`text-sm font-bold tracking-wide ${isActive ? 'text-[#2e5bf0]' : 'text-gray-400'}`}>
                      {room.name}
                    </Text>
                    {isActive && (
                      <View className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#2e5bf0] rounded-full" />
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>
            <Text className="text-center text-[9px] font-semibold text-gray-400 mt-2">
              ✏️ Long-press a room to manage
            </Text>
          </View>
        )}

        {/* Search Results Metadata */}
        {isSearching && (
          <View className="px-6 pt-5 pb-1">
            <Text className="text-xs font-semibold text-gray-400">
              {displayedDevices.length === 0
                ? 'No results'
                : `${displayedDevices.length} result${displayedDevices.length !== 1 ? 's' : ''}`}{' '}
              for <Text className="text-[#2e5bf0] font-bold">"{searchQuery}"</Text>
            </Text>
          </View>
        )}

        {/* Loading Spinner */}
        {apiLoading && (
          <View className="flex-1 justify-center pt-20">
            <ActivityIndicator size="large" color="#2e5bf0" />
          </View>
        )}

        {/* Device Grid */}
        {!apiLoading && (
          <View className="px-6 pt-4">
            {displayedDevices.length === 0 ? (
              <View className="items-center justify-center py-20">
                <View className="w-16 h-16 rounded-full bg-gray-100 items-center justify-center mb-4">
                  <Search size={24} color="#d1d5db" />
                </View>
                <Text className="text-base font-bold text-gray-500">
                  {isSearching ? `No devices match "${searchQuery}"` : 'No devices in this room'}
                </Text>
                <Text className="text-xs text-gray-400 mt-1">
                  {isSearching ? 'Try search by name, brand, or type' : 'Tap Add tab to register your first device'}
                </Text>
              </View>
            ) : (
              <View className="flex-row flex-wrap justify-between">
                {displayedDevices.map((dev) => {
                  const Icon = typeIconMap[dev.type] ?? Lightbulb;
                  const isOn = isPowerOn(dev);
                  const room = rooms.find((r) => r.id === dev.room_id);
                  const powerFeature = getFeature(dev, 'power');

                  // Calculate exact 2-column layout width
                  const cardWidth = (screenWidth - 48 - 16) / 2;

                  return (
                    <Pressable
                      key={dev.id}
                      onPress={() => router.push(`/device/${dev.id}`)}
                      style={{ width: cardWidth }}
                      className="mb-4"
                    >
                      <View
                        className={`rounded-[24px] p-5 shadow-sm border border-transparent aspect-[4/5] justify-between ${
                          isOn ? 'bg-[#2e5bf0] text-white shadow-blue-500/20' : 'bg-white text-gray-900 border-gray-100'
                        }`}
                      >
                        <View className="flex-row justify-between items-start">
                          <Icon size={26} color={isOn ? '#ffffff' : '#4b5563'} strokeWidth={2} />
                          
                          {dev.is_online === 0 ? (
                            <View className="bg-red-50 border border-red-100 px-2 py-0.5 rounded-full flex-row items-center gap-1">
                              <View className="w-1.5 h-1.5 rounded-full bg-red-500" />
                              <Text className="text-[0.6rem] font-bold text-red-500 uppercase tracking-widest">Offline</Text>
                            </View>
                          ) : (getFeature(dev, 'temperature') || getFeature(dev, 'motion') || getFeature(dev, 'humidity')) ? (
                            <View className="items-end">
                              {getFeature(dev, 'temperature') && (
                                <Text className={`text-sm font-bold ${isOn ? 'text-white' : 'text-gray-900'}`}>
                                  {getFeature(dev, 'temperature')?.current_value}°C
                                </Text>
                              )}
                              {getFeature(dev, 'humidity') && (
                                <Text className={`text-[10px] font-semibold opacity-75 ${isOn ? 'text-blue-100' : 'text-gray-400'}`}>
                                  {getFeature(dev, 'humidity')?.current_value}% RH
                                </Text>
                              )}
                              {getFeature(dev, 'motion') && (
                                <Text className={`text-[9px] font-bold uppercase tracking-wider ${isOn ? 'text-blue-200' : 'text-blue-600'}`}>
                                  {getFeature(dev, 'motion')?.current_value === 'ON' ? 'Motion' : 'Clear'}
                                </Text>
                              )}
                            </View>
                          ) : powerFeature ? (
                            <Pressable 
                              onPress={(e) => {
                                e.stopPropagation();
                                handlePowerToggle(dev);
                              }}
                              className={`w-11 h-6 rounded-full p-1 justify-center ${isOn ? 'bg-blue-400/50' : 'bg-gray-200'}`}
                            >
                              <View className={`w-4 h-4 rounded-full bg-white shadow-sm ${isOn ? 'align-self-end ml-5' : 'align-self-start'}`} />
                            </Pressable>
                          ) : null}
                        </View>

                        <View className="mt-8">
                          <Text className={`font-bold text-base ${isOn ? 'text-white' : 'text-gray-800'}`}>
                            {dev.name}
                          </Text>
                          <Text className={`text-xs mt-0.5 ${isOn ? 'text-blue-100' : 'text-gray-400'}`}>
                            {dev.brand}
                          </Text>
                          {!isSearching && room && (
                            <View className={`self-start mt-2 px-2 py-0.5 rounded-full ${isOn ? 'bg-white/20' : 'bg-gray-100'}`}>
                              <Text className={`text-[9px] font-semibold ${isOn ? 'text-white' : 'text-gray-500'}`}>{room.name}</Text>
                            </View>
                          )}
                        </View>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
