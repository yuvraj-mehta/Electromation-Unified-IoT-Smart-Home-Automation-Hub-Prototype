import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Alert,
  ActivityIndicator,
  Modal,
  TextInput,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft, Trash2, ShieldAlert, Wifi, Activity as ActivityIcon, Edit2, X, Lock as LockIcon, Unlock as UnlockIcon } from 'lucide-react-native';
import { useAppDispatch, useAppSelector } from '../../../src/store/hooks';
import { deleteDeviceRecord, setFeatureValue, updateDeviceRecord } from '../../../src/store/deviceApiSlice';
import { getFeature, isPowerOn } from '../../../src/api/types';

// Controls
import BrightnessDial from '../../../src/components/controls/BrightnessDial';
import SpeedDial from '../../../src/components/controls/SpeedDial';
import PowerSwitchCard from '../../../src/components/controls/PowerSwitchCard';
import ColorPickerCard from '../../../src/components/controls/ColorPickerCard';
import { showToast } from '../../../src/components/Toast';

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
  const rooms = useAppSelector((s) => s.rooms.rooms);

  const [editModalOpen, setEditModalOpen] = React.useState(false);
  const [editName, setEditName] = React.useState('');
  const [editRoomId, setEditRoomId] = React.useState('');
  const [savingEdit, setSavingEdit] = React.useState(false);

  const deviceError = useAppSelector((s) => s.deviceApi.error);

  React.useEffect(() => {
    if (deviceError) {
      showToast(deviceError, 'error');
    }
  }, [deviceError]);

  React.useEffect(() => {
    if (device && editModalOpen) {
      setEditName(device.name);
      setEditRoomId(device.room_id || '');
    }
  }, [device, editModalOpen]);

  const handleSaveEdit = async () => {
    if (!device) return;
    setSavingEdit(true);
    try {
      await dispatch(updateDeviceRecord({
        id: device.id,
        data: { name: editName.trim() || device.name, room_id: editRoomId || null }
      })).unwrap();
      setEditModalOpen(false);
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to update device');
    } finally {
      setSavingEdit(false);
    }
  };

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

    // ── LOCK CONTROLLER ──
    if (device.type === 'lock') {
      const lockFeature = getFeature(device, 'lock');
      const isLocked = lockFeature?.current_value === 'LOCKED';

      return (
        <ScrollView className="flex-1 px-6 pt-4" contentContainerStyle={{ paddingBottom: 80 }}>
          {/* Status card */}
          <View className={`rounded-[24px] p-8 items-center shadow-sm border mb-4 ${
            isLocked ? 'bg-red-50 border-red-100' : 'bg-green-50 border-green-100'
          }`}>
            <View className={`w-20 h-20 rounded-full items-center justify-center mb-4 ${
              isLocked ? 'bg-red-100' : 'bg-green-100'
            }`}>
              {/* Lock icon */}
              {isLocked
                ? <LockIcon size={36} color="#ef4444" strokeWidth={2.5} />
                : <UnlockIcon size={36} color="#22c55e" strokeWidth={2.5} />}
            </View>
            <Text className={`text-2xl font-bold mb-1 ${isLocked ? 'text-red-600' : 'text-green-600'}`}>
              {isLocked ? 'Locked' : 'Unlocked'}
            </Text>
            <Text className="text-xs text-gray-400">
              {isLocked ? 'Door is securely locked' : 'Door is open'}
            </Text>
          </View>

          {/* Lock/Unlock buttons */}
          {lockFeature && (
            <View className="flex-row gap-4">
              <Pressable
                disabled={isLocked}
                onPress={() => dispatch(setFeatureValue({ deviceId: device.id, featureId: lockFeature.id, value: 'LOCKED' }) as any)}
                className={`flex-1 py-5 rounded-[20px] items-center border-2 ${
                  isLocked ? 'bg-red-50 border-red-200 opacity-50' : 'bg-white border-gray-200'
                }`}
              >
                <LockIcon size={24} color={isLocked ? '#fca5a5' : '#6b7280'} />
                <Text className="text-xs font-bold text-gray-600 mt-2">Lock Door</Text>
              </Pressable>
              <Pressable
                disabled={!isLocked}
                onPress={() => dispatch(setFeatureValue({ deviceId: device.id, featureId: lockFeature.id, value: 'UNLOCKED' }) as any)}
                className={`flex-1 py-5 rounded-[20px] items-center border-2 ${
                  !isLocked ? 'bg-green-50 border-green-200 opacity-50' : 'bg-white border-green-200'
                }`}
              >
                <UnlockIcon size={24} color={!isLocked ? '#86efac' : '#22c55e'} />
                <Text className="text-xs font-bold text-green-700 mt-2">Unlock Door</Text>
              </Pressable>
            </View>
          )}
        </ScrollView>
      );
    }

    // ── CURTAINS CONTROLLER ──
    if (device.type === 'curtains') {
      const posFeature = getFeature(device, 'position');
      const pos = Number(posFeature?.current_value ?? 0);

      return (
        <ScrollView className="flex-1 px-6 pt-4" contentContainerStyle={{ paddingBottom: 80 }}>
          <View className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100 mb-4">
            <Text className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 mb-2">Position</Text>
            <Text className="text-5xl font-extrabold text-gray-900 mb-1">{pos}<Text className="text-2xl text-gray-400">%</Text></Text>
            <Text className="text-xs text-gray-400">{pos === 0 ? 'Fully closed' : pos === 100 ? 'Fully open' : `${pos}% open`}</Text>
          </View>

          {/* Quick position buttons */}
          {posFeature && (
            <View className="flex-row gap-3 mb-4">
              {[0, 25, 50, 75, 100].map(v => (
                <Pressable key={v} onPress={() => dispatch(setFeatureValue({ deviceId: device.id, featureId: posFeature.id, value: String(v) }) as any)}
                  className={`flex-1 py-3 rounded-2xl items-center border ${pos === v ? 'bg-[#2e5bf0] border-[#2e5bf0]' : 'bg-white border-gray-200'}`}
                >
                  <Text className={`text-xs font-bold ${pos === v ? 'text-white' : 'text-gray-600'}`}>{v}%</Text>
                </Pressable>
              ))}
            </View>
          )}
        </ScrollView>
      );
    }

    // ── TV CONTROLLER ──
    if (device.type === 'tv') {
      return (
        <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 80 }}>
          <View className="mt-4">
            {powerFeature && <PowerSwitchCard deviceId={device.id} />}
            <View className="mx-6 mt-4 bg-white rounded-[24px] p-5 border border-gray-100 shadow-sm">
              <Text className="text-gray-900 font-bold text-sm mb-3">Device Info</Text>
              <View className="gap-2">
                {[['Brand', device.brand], ['Type', 'Smart TV'], ['Node ID', device.matter_node_id ?? 'N/A']].map(([label, val]) => (
                  <View key={label} className="flex-row justify-between py-2 border-b border-gray-50">
                    <Text className="text-gray-400 text-xs font-semibold">{label}</Text>
                    <Text className="text-gray-900 text-xs font-bold">{val || '—'}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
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

        <Text className="text-white text-xl font-bold max-w-[150px]" numberOfLines={1}>
          {device.name}
        </Text>

        <View className="flex-row items-center gap-2">
          <Pressable onPress={() => setEditModalOpen(true)} className="w-10 h-10 rounded-full items-center justify-center bg-black/10 active:bg-black/20">
            <Edit2 size={18} color="#ffffff" strokeWidth={2.2} />
          </Pressable>
          <Pressable onPress={handleDecommission} className="w-10 h-10 rounded-full items-center justify-center bg-red-500/20 active:bg-red-500/40">
            <Trash2 size={18} color="#fca5a5" strokeWidth={2.2} />
          </Pressable>
        </View>
      </View>

      {/* Main Content */}
      <View className="flex-1 mt-4">{renderContent()}</View>

      {/* Edit Modal */}
      <Modal visible={editModalOpen} animationType="slide" transparent={true}>
        <View className="flex-1 justify-end bg-black/40">
          <View className="bg-white rounded-t-[32px] max-h-[85%] flex-col overflow-hidden">
            <View className="flex-row justify-between items-center px-6 py-4 border-b border-gray-100">
              <Pressable onPress={() => setEditModalOpen(false)} className="p-1">
                <X size={20} color="#9ca3af" />
              </Pressable>
              <Text className="text-gray-900 font-bold text-base">Edit Device</Text>
              <Pressable onPress={handleSaveEdit} disabled={savingEdit} className="bg-blue-50 px-4 py-2 rounded-full">
                {savingEdit ? <ActivityIndicator size="small" color="#2e5bf0" /> : <Text className="text-[#2e5bf0] font-bold text-xs">Save</Text>}
              </Pressable>
            </View>

            <ScrollView className="p-6 gap-6">
              <View>
                <Text className="text-gray-500 text-xs font-semibold mb-1.5">Device Name</Text>
                <TextInput
                  value={editName}
                  onChangeText={setEditName}
                  placeholder="e.g., Living Room Light"
                  className="bg-gray-50 border border-gray-200 rounded-[14px] px-4 py-3 text-gray-900 text-sm font-medium focus:border-[#2e5bf0] focus:bg-white"
                />
              </View>

              <View>
                <Text className="text-gray-500 text-xs font-semibold mb-2">Room Assignment</Text>
                <View className="flex-row flex-wrap gap-2">
                  <Pressable
                    onPress={() => setEditRoomId('')}
                    className={`px-4 py-2.5 rounded-xl border ${editRoomId === '' ? 'border-[#2e5bf0] bg-blue-50/50' : 'border-gray-200 bg-white'}`}
                  >
                    <Text className={`text-xs font-semibold ${editRoomId === '' ? 'text-[#2e5bf0]' : 'text-gray-600'}`}>No Room</Text>
                  </Pressable>
                  {rooms.map(r => (
                    <Pressable
                      key={r.id}
                      onPress={() => setEditRoomId(r.id)}
                      className={`px-4 py-2.5 rounded-xl border ${editRoomId === r.id ? 'border-[#2e5bf0] bg-blue-50/50' : 'border-gray-200 bg-white'}`}
                    >
                      <Text className={`text-xs font-semibold ${editRoomId === r.id ? 'text-[#2e5bf0]' : 'text-gray-600'}`}>{r.name}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
              <View className="h-20" />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

import { Power } from 'lucide-react-native';
