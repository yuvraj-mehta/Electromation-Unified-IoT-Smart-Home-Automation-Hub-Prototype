import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft, Trash2, ShieldAlert, Wifi, Activity as ActivityIcon } from 'lucide-react-native';
import { useAppDispatch, useAppSelector } from '../../../src/store/hooks';
import { deleteDeviceRecord, setFeatureValue } from '../../../src/store/deviceApiSlice';
import { getFeature, isPowerOn } from '../../../src/api/types';

// Controls
import BrightnessDial from '../../../src/components/controls/BrightnessDial';
import SpeedDial from '../../../src/components/controls/SpeedDial';
import PowerSwitchCard from '../../../src/components/controls/PowerSwitchCard';
import ColorPickerCard from '../../../src/components/controls/ColorPickerCard';

const scenes = [
  { name: 'Reading', emoji: '📖', value: 85, color: '#fde047' },
  { name: 'Relax',   emoji: '🌅', value: 40, color: '#ffedd5' },
  { name: 'Movie',   emoji: '🎬', value: 15, color: '#818cf8' },
  { name: 'Bright',  emoji: '☀️', value: 100, color: '#ffffff' },
];

export default function DeviceDetailScreen() {
  const { deviceId } = useLocalSearchParams<{ deviceId: string }>();
  const router = useRouter();
  const dispatch = useAppDispatch();

  const device = useAppSelector((s) => (deviceId ? s.deviceApi.devices[deviceId] : null));

  if (!device) {
    return (
      <View className="flex-1 items-center justify-center bg-[#EEF0F8] p-6">
        <Text className="text-gray-500 font-semibold text-base">Device not found</Text>
        <Pressable onPress={() => router.back()} className="mt-4 px-6 py-2.5 bg-[#2e5bf0] rounded-full">
          <Text className="text-white font-bold">Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const handleDecommission = () => {
    Alert.alert(
      'Decommission Device',
      `Are you sure you want to decommission ${device.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Decommission',
          style: 'destructive',
          onPress: () => {
            dispatch(deleteDeviceRecord(device.id) as any);
            router.replace('/(app)/(tabs)');
          },
        },
      ]
    );
  };

  const applyScene = (value: number, color: string) => {
    const brightnessFeature = getFeature(device, 'brightness');
    const colorFeature = getFeature(device, 'color');

    if (brightnessFeature) {
      dispatch(setFeatureValue({ deviceId: device.id, featureId: brightnessFeature.id, value }) as any);
    }
    if (colorFeature) {
      dispatch(setFeatureValue({ deviceId: device.id, featureId: colorFeature.id, value: color }) as any);
    }
  };

  // Render sub-components based on type
  const renderContent = () => {
    const powerFeature = getFeature(device, 'power');
    const brightnessFeature = getFeature(device, 'brightness');
    const colorFeature = getFeature(device, 'color');
    const speedFeature = getFeature(device, 'speed');

    // ── LIGHT CONTROLLER ──
    if (device.type === 'light') {
      return (
        <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 80 }}>
          {brightnessFeature && <BrightnessDial deviceId={device.id} label="Brightness" />}
          
          <View className="gap-4 mt-4">
            {powerFeature && <PowerSwitchCard deviceId={device.id} />}

            {/* Scenes */}
            {brightnessFeature && (
              <View className="mx-6 bg-white rounded-[24px] shadow-sm p-6 border border-gray-100">
                <Text className="text-gray-900 font-bold text-sm mb-4">Scene Modes</Text>
                <View className="flex-row justify-between gap-2">
                  {scenes.map((scene) => (
                    <Pressable
                      key={scene.name}
                      onPress={() => applyScene(scene.value, scene.color)}
                      className="flex-1 items-center py-4 rounded-[20px] bg-gray-50 border border-transparent active:border-[#2e5bf0]"
                    >
                      <Text className="text-2xl mb-1">{scene.emoji}</Text>
                      <Text className="text-gray-800 text-[10px] font-bold">{scene.name}</Text>
                      <Text className="text-gray-400 text-[9px] mt-0.5">{scene.value}%</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}

            {colorFeature && <ColorPickerCard deviceId={device.id} />}
          </View>
        </ScrollView>
      );
    }

    // ── FAN CONTROLLER ──
    if (device.type === 'fan') {
      return (
        <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 80 }}>
          {speedFeature && <SpeedDial deviceId={device.id} label="Fan Speed" />}
          
          <View className="mt-4">
            {powerFeature && <PowerSwitchCard deviceId={device.id} />}
          </View>
        </ScrollView>
      );
    }

    // ── SWITCHES CONTROLLER ──
    if (device.type === 'switches') {
      const switches = device.features.filter((f) => f.type === 'power') || [];
      return (
        <ScrollView className="flex-1 px-6 pt-4" contentContainerStyle={{ paddingBottom: 80 }}>
          <View className="gap-3">
            {switches.map((sw) => {
              const isSwOn = sw.current_value === 'ON';
              return (
                <View key={sw.id} className="bg-white rounded-[24px] p-5 shadow-sm border border-gray-100 flex-row items-center justify-between">
                  <View className="flex-row items-center gap-4">
                    <View className={`w-11 h-11 rounded-full items-center justify-center ${isSwOn ? 'bg-blue-50' : 'bg-gray-50'}`}>
                      <Power size={18} color={isSwOn ? '#2e5bf0' : '#9ca3af'} strokeWidth={2.5} />
                    </View>
                    <View>
                      <Text className="text-gray-900 font-bold text-sm">{sw.name}</Text>
                      <Text className={`text-[10px] font-bold mt-0.5 ${isSwOn ? 'text-green-500' : 'text-gray-400'}`}>
                        {isSwOn ? 'ON' : 'OFF'}
                      </Text>
                    </View>
                  </View>
                  <Pressable
                    onPress={() =>
                      dispatch(
                        setFeatureValue({
                          deviceId: device.id,
                          featureId: sw.id,
                          value: isSwOn ? 'OFF' : 'ON',
                        }) as any
                      )
                    }
                    className={`w-14 h-8 rounded-full p-1 justify-center ${isSwOn ? 'bg-[#2e5bf0]' : 'bg-gray-200'}`}
                  >
                    <View className={`w-6 h-6 bg-white rounded-full shadow-sm ${isSwOn ? 'align-self-end ml-6' : 'align-self-start'}`} />
                  </Pressable>
                </View>
              );
            })}
          </View>
        </ScrollView>
      );
    }

    // ── SENSOR CONTROLLER ──
    if (device.type === 'sensor') {
      const motionFeature = getFeature(device, 'motion');
      const isOccupied = motionFeature?.current_value === 'ON';
      const statusLabel = isOccupied ? 'Occupied' : 'Clear';
      const statusTone = isOccupied
        ? 'border-blue-500 bg-blue-50 text-blue-700'
        : 'border-gray-100 bg-white text-gray-900';

      return (
        <ScrollView className="flex-1 px-6 pt-4" contentContainerStyle={{ paddingBottom: 80 }}>
          <View className={`rounded-[24px] shadow-sm p-6 border ${statusTone}`}>
            <View className="flex-row justify-between items-start gap-4">
              <View className="flex-1">
                <Text className="text-[10px] font-bold uppercase tracking-[0.24em] text-blue-500">PIR Occupancy</Text>
                <Text className="mt-2 text-3xl font-extrabold text-gray-900">{statusLabel}</Text>
                <Text className="mt-2 text-xs text-gray-400 leading-relaxed">
                  Passive infrared occupancy sensing updates live from the Matter OccupancySensing cluster.
                </Text>
              </View>
              <View className={`w-16 h-16 rounded-full items-center justify-center ${isOccupied ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
                <ActivityIcon size={30} color={isOccupied ? '#ffffff' : '#6b7280'} strokeWidth={2.2} />
              </View>
            </View>

            <View className="flex-row gap-3 mt-6">
              <View className="flex-1 rounded-2xl bg-white/70 border border-white/60 p-3">
                <Text className="text-[8px] font-bold uppercase tracking-[0.22em] text-gray-400">Live State</Text>
                <Text className="mt-1 text-xs font-bold text-gray-900">{isOccupied ? 'Motion detected' : 'No motion'}</Text>
              </View>
              <View className="flex-1 rounded-2xl bg-white/70 border border-white/60 p-3 flex-row items-center gap-2">
                <Wifi size={14} color="#2e5bf0" />
                <View>
                  <Text className="text-[8px] font-bold uppercase tracking-[0.22em] text-gray-400">Transport</Text>
                  <Text className="mt-0.5 text-xs font-bold text-gray-900">Matter live</Text>
                </View>
              </View>
            </View>
          </View>

          {motionFeature && (
            <View className="bg-white border border-gray-100 rounded-[24px] p-5 shadow-sm flex-row items-center gap-4 mt-4">
              <View className={`w-11 h-11 rounded-2xl items-center justify-center ${isOccupied ? 'bg-blue-50' : 'bg-gray-50'}`}>
                <ShieldAlert size={20} color={isOccupied ? '#2e5bf0' : '#6b7280'} />
              </View>
              <View className="flex-1">
                <Text className="text-xs font-bold text-gray-900">Matter attribute</Text>
                <Text className="text-[11px] text-gray-400 mt-0.5">OccupancySensing.Occupancy</Text>
              </View>
              <View className={`px-3 py-1 rounded-full border ${isOccupied ? 'bg-blue-50 border-blue-100' : 'bg-gray-50 border-gray-100'}`}>
                <Text className={`text-[9px] font-bold uppercase ${isOccupied ? 'text-blue-600' : 'text-gray-500'}`}>{statusLabel}</Text>
              </View>
            </View>
          )}
        </ScrollView>
      );
    }

    // ── GENERIC FALLBACK ──
    return (
      <ScrollView className="flex-1 px-6 pt-4" contentContainerStyle={{ paddingBottom: 80 }}>
        <View className="bg-white rounded-[24px] p-6 border border-gray-100">
          <Text className="text-gray-900 font-bold text-sm mb-4">Device Features</Text>
          <View className="gap-3">
            {device.features.map((feat) => (
              <View key={feat.id} className="flex-row justify-between items-center py-3 border-b border-gray-50">
                <Text className="text-gray-700 font-semibold text-xs capitalize">{feat.name || feat.type}</Text>
                <Text className="text-gray-900 font-bold text-xs">{feat.current_value}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    );
  };

  return (
    <View className="flex-1 bg-[#EEF0F8]">
      {/* Page Header */}
      <View className="bg-[#2e5bf0] pt-16 rounded-b-[32px] px-6 pb-6 shadow-md flex-row justify-between items-center">
        <Pressable onPress={() => router.back()} className="w-10 h-10 rounded-full items-center justify-center bg-black/10">
          <ChevronLeft size={20} color="#ffffff" strokeWidth={2.5} />
        </Pressable>

        <Text className="text-white text-xl font-bold max-w-[200px]" numberOfLines={1}>
          {device.name}
        </Text>

        <Pressable onPress={handleDecommission} className="w-10 h-10 rounded-full items-center justify-center bg-red-500/20 active:bg-red-500/40">
          <Trash2 size={18} color="#fca5a5" strokeWidth={2.2} />
        </Pressable>
      </View>

      {/* Main Content */}
      <View className="flex-1 mt-4">{renderContent()}</View>
    </View>
  );
}

import { Power } from 'lucide-react-native';
