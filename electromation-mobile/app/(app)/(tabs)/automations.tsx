import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  TextInput,
  Switch,
  Alert,
  Modal,
} from 'react-native';
import {
  Clock,
  Plus,
  Zap,
  ChevronRight,
  Trash2,
  Edit2,
  Layers,
  Power,
  Lightbulb,
  Wind,
  Sun,
  Sunset,
  X,
  Check,
} from 'lucide-react-native';
import { useAppDispatch, useAppSelector } from '../../../src/store/hooks';
import {
  fetchSchedules,
  createScheduleThunk,
  updateScheduleThunk,
  toggleScheduleThunk,
  deleteScheduleThunk,
} from '../../../src/store/automationSlice';
import { selectDevicesArray } from '../../../src/store/deviceApiSlice';
import type { Schedule, Device, DeviceFeature } from '../../../src/api/types';

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Helper functions
function formatTime(time: string): string {
  if (!time || isNaN(parseInt(time[0]))) return time || 'Dynamic';
  const [h, m] = time.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}

function timeAgo(iso: string | null): string {
  if (!iso) return 'Never run';
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60_000);
  const hours = Math.floor(diff / 3_600_000);
  const days = Math.floor(diff / 86_400_000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

function wasRecentlyFired(last_fired_at: string | null): boolean {
  if (!last_fired_at) return false;
  return Date.now() - new Date(last_fired_at).getTime() < 60_000;
}

function getRecurrenceLabel(schedule: Schedule): string {
  if (schedule.type === 'timer') return 'Once';
  if (schedule.is_one_off) return 'Once';
  const days = schedule.days_of_week || [];
  if (days.length === 7) return 'Daily';
  if (days.length === 5 && [1, 2, 3, 4, 5].every((d) => days.includes(d))) return 'Weekdays';
  if (days.length === 2 && [0, 6].every((d) => days.includes(d))) return 'Weekends';
  if (days.length === 0) return 'Once';
  return days.map((d) => DAY_LABELS[d]?.slice(0, 3)).join(', ');
}

export default function AutomationsScreen() {
  const dispatch = useAppDispatch();
  const schedules = useAppSelector((s) => s.automation.schedules);
  const loading = useAppSelector((s) => s.automation.loading);
  const devicesMap = useAppSelector((s) => s.deviceApi.devices);
  const devices = useAppSelector(selectDevicesArray);

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [scheduleToEdit, setScheduleToEdit] = useState<Schedule | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [triggerType, setTriggerType] = useState<'time' | 'sunrise' | 'sunset' | 'timer'>('time');
  const [timeValue, setTimeValue] = useState('07:00');
  const [isOneOff, setIsOneOff] = useState(false);
  const [selectedDays, setSelectedDays] = useState<number[]>([1, 2, 3, 4, 5]);

  // Target Action fields
  type ActionDef = { device_id: string; feature_id: string; value: string };
  const [actions, setActions] = useState<ActionDef[]>([]);

  useEffect(() => {
    dispatch(fetchSchedules());
  }, [dispatch]);

  const openCreateModal = (schedule?: Schedule) => {
    if (schedule) {
      setScheduleToEdit(schedule);
      setName(schedule.name);
      setTriggerType(schedule.type as any);
      setTimeValue(schedule.time_of_day);
      setIsOneOff(Boolean(schedule.is_one_off));
      setSelectedDays(schedule.days_of_week || []);

      const parsedActions = typeof schedule.actions === 'string' ? JSON.parse(schedule.actions) : (schedule.actions || []);
      setActions(parsedActions);
    } else {
      setScheduleToEdit(null);
      setName('');
      setTriggerType('time');
      setTimeValue('07:00');
      setIsOneOff(false);
      setSelectedDays([1, 2, 3, 4, 5]);

      if (devices.length > 0) {
        const dev = devices[0];
        const feat = dev.features.find((f) => !f.read_only);
        if (feat) {
          setActions([{ device_id: dev.id, feature_id: feat.id, value: feat.type === 'power' ? 'ON' : '50' }]);
        } else {
          setActions([]);
        }
      } else {
        setActions([]);
      }
    }
    setModalOpen(true);
  };

  const handleDeviceChange = (index: number, devId: string) => {
    const dev = devicesMap[devId];
    if (!dev) return;
    const feat = dev.features.find((f) => !f.read_only);
    if (!feat) return;
    setActions(prev => {
      const copy = [...prev];
      copy[index] = { device_id: devId, feature_id: feat.id, value: feat.type === 'power' ? 'ON' : '50' };
      return copy;
    });
  };

  const handleFeatureChange = (index: number, featId: string) => {
    setActions(prev => {
      const copy = [...prev];
      const act = copy[index];
      const dev = devicesMap[act.device_id];
      const feat = dev?.features.find((f) => f.id === featId);
      if (feat) {
        copy[index] = { ...act, feature_id: featId, value: feat.type === 'power' ? 'ON' : '50' };
      }
      return copy;
    });
  };

  const handleValueChange = (index: number, value: string) => {
    setActions(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], value };
      return copy;
    });
  };

  const addAction = () => {
    if (devices.length > 0) {
      const dev = devices[0];
      const feat = dev.features.find((f) => !f.read_only);
      if (feat) {
        setActions(prev => [...prev, { device_id: dev.id, feature_id: feat.id, value: feat.type === 'power' ? 'ON' : '50' }]);
      }
    }
  };

  const removeAction = (index: number) => {
    setActions(prev => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Validation Error', 'Please enter a name for the schedule.');
      return;
    }
    if (actions.length === 0) {
      Alert.alert('Validation Error', 'Please add at least one action.');
      return;
    }

    setSaving(true);
    const payload = {
      name: name.trim(),
      type: triggerType,
      days_of_week: isOneOff ? [] : selectedDays,
      time_of_day: timeValue,
      is_one_off: isOneOff,
      device_id: actions[0].device_id, // fallback for schema
      actions: actions,
    };

    try {
      if (scheduleToEdit) {
        await dispatch(updateScheduleThunk({ id: scheduleToEdit.id, payload })).unwrap();
      } else {
        await dispatch(createScheduleThunk(payload)).unwrap();
      }
      setModalOpen(false);
      Alert.alert('Success', 'Schedule saved successfully.');
    } catch (e: any) {
      Alert.alert('Error', e.message ?? 'Failed to save schedule.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = (id: string, enabled: boolean) => {
    dispatch(toggleScheduleThunk({ id, is_enabled: enabled }));
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Schedule', 'Are you sure you want to delete this automation?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => dispatch(deleteScheduleThunk(id)),
      },
    ]);
  };

  const toggleDay = (dayIndex: number) => {
    setSelectedDays((prev) =>
      prev.includes(dayIndex) ? prev.filter((d) => d !== dayIndex) : [...prev, dayIndex].sort()
    );
  };

  const renderTriggerIcon = (type: string) => {
    switch (type) {
      case 'sunrise':
        return <Sun size={20} color="#d97706" />;
      case 'sunset':
        return <Sunset size={20} color="#ea580c" />;
      default:
        return <Clock size={20} color="#6b7280" />;
    }
  };

  const activeDevice = devicesMap[targetDeviceId];
  const activeFeatures = activeDevice?.features.filter((f) => !f.read_only) || [];
  const selectedFeature = activeDevice?.features.find((f) => f.id === targetFeatureId);

  return (
    <View className="flex-1 bg-[#EEF0F8]">
      {/* Header Banner */}
      <View className="bg-[#2e5bf0] pt-16 rounded-b-[32px] px-6 pb-8 shadow-md flex-row justify-between items-end z-10 h-56">
        <View>
          <Text className="text-white text-3xl font-bold tracking-tight">Automations</Text>
          <View className="flex-row items-center gap-1.5 mt-2">
            <View className="w-2 h-2 rounded-full bg-green-400" />
            <Text className="text-blue-100 text-xs font-semibold">
              {schedules.length} schedule{schedules.length !== 1 ? 's' : ''} configured
            </Text>
          </View>
        </View>

        <Pressable
          onPress={() => openCreateModal()}
          className="w-11 h-11 rounded-full items-center justify-center bg-black/10 active:bg-black/20 mb-0.5"
        >
          <Plus size={22} color="#ffffff" strokeWidth={2.5} />
        </Pressable>
      </View>

      {/* Main Content */}
      <ScrollView className="flex-1 px-6 pt-6" contentContainerStyle={{ paddingBottom: 160 }}>
        {/* Info hint */}
        {schedules.length > 0 && (
          <View className="bg-blue-50 border border-blue-100 rounded-2xl px-4 py-3 flex-row items-center gap-3 mb-5">
            <Zap size={16} color="#2e5bf0" className="flex-shrink-0" />
            <Text className="text-[11px] text-blue-700 font-semibold flex-1">
              Schedules run automatically on the Hub. Toggle to pause without deleting.
            </Text>
          </View>
        )}

        {/* Loading spinner */}
        {loading && schedules.length === 0 ? (
          <ActivityIndicator size="large" color="#2e5bf0" className="py-20" />
        ) : schedules.length === 0 ? (
          <View className="items-center justify-center py-20 text-center">
            <View className="w-20 h-20 rounded-[28px] bg-white items-center justify-center mb-6 shadow-sm">
              <Clock size={36} color="#9ca3af" />
            </View>
            <Text className="font-bold text-gray-800 text-lg mb-2">No schedules yet</Text>
            <Text className="text-xs text-gray-400 text-center max-w-xs mb-6 leading-relaxed">
              Create a schedule to automatically set device attributes at specific times of the day.
            </Text>
            <Pressable
              onPress={() => openCreateModal()}
              className="bg-[#2e5bf0] active:bg-[#1e4ad0] rounded-[18px] px-6 py-3.5 shadow-md shadow-blue-500/20"
            >
              <Text className="text-white font-bold text-sm">+ Create First Schedule</Text>
            </Pressable>
          </View>
        ) : (
          <View className="gap-4">
            {schedules.map((schedule) => {
              const enabled = Boolean(schedule.is_enabled);
              const actions = schedule.actions || [];
              const primaryDev = devicesMap[schedule.device_id || actions[0]?.device_id || ''];

              return (
                <View
                  key={schedule.id}
                  className={`bg-white rounded-[24px] p-5 border shadow-sm flex-col ${
                    enabled ? 'border-transparent' : 'border-gray-100 opacity-60'
                  }`}
                >
                  {/* Top Row */}
                  <div className="flex-row justify-between items-start gap-2 mb-3">
                    <View className="flex-row items-center gap-3 flex-1">
                      <View className="w-10 h-10 rounded-2xl bg-blue-50 items-center justify-center">
                        <Clock size={20} color="#2e5bf0" />
                      </View>
                      <View className="flex-1 pr-2">
                        <View className="flex-row items-center gap-1.5 flex-wrap">
                          <Text className="text-gray-900 font-bold text-sm">{schedule.name}</Text>
                          <View className="px-2 py-0.5 bg-blue-100 rounded-md">
                            <Text className="text-[9px] font-bold text-blue-700 uppercase">
                              {getRecurrenceLabel(schedule)}
                            </Text>
                          </View>
                        </View>
                        <Text className="text-gray-400 text-xs mt-0.5">
                          {primaryDev?.name || 'Device'}
                        </Text>
                      </View>
                    </View>

                    <View className="items-end gap-2">
                      <View className="flex-row items-center gap-1.5">
                        <Switch
                          value={enabled}
                          onValueChange={(val) => handleToggle(schedule.id, val)}
                          trackColor={{ false: '#e2e8f0', true: '#93c5fd' }}
                          thumbColor={enabled ? '#2e5bf0' : '#cbd5e1'}
                        />
                        <Pressable onPress={() => openCreateModal(schedule)} className="p-1">
                          <Edit2 size={16} color="#9ca3af" />
                        </Pressable>
                        <Pressable onPress={() => handleDelete(schedule.id)} className="p-1">
                          <Trash2 size={16} color="#f87171" />
                        </Pressable>
                      </View>
                      
                      {wasRecentlyFired(schedule.last_fired_at) && (
                        <View className="bg-green-50 border border-green-100 px-2 py-0.5 rounded-full flex-row items-center gap-1">
                          <Zap size={10} color="#16a34a" />
                          <Text className="text-[9px] font-bold text-green-600 uppercase tracking-widest">Just Fired</Text>
                        </View>
                      )}
                    </View>
                  </div>

                  {/* Trigger Display */}
                  <View className="flex-row items-center gap-2 mb-3">
                    {renderTriggerIcon(schedule.type)}
                    <Text className="text-gray-900 font-extrabold text-2xl">
                      {schedule.type === 'sunrise' || schedule.type === 'sunset'
                        ? schedule.type === 'sunrise' ? 'Sunrise' : 'Sunset'
                        : formatTime(schedule.time_of_day)}
                    </Text>
                  </View>

                  {/* Actions row */}
                  <View className="flex-row flex-wrap gap-2 pt-3 border-t border-gray-50 items-center">
                    {actions.map((act, i) => {
                      const dev = devicesMap[act.device_id];
                      const feat = dev?.features.find((f) => f.id === act.feature_id);
                      return (
                        <View key={i} className="bg-blue-50/50 border border-blue-100 rounded-lg px-2.5 py-1 flex-row items-center gap-1">
                          <Zap size={10} color="#2e5bf0" fill="#2e5bf0" />
                          <Text className="text-[10px] text-blue-700 font-bold">
                            {feat?.name || 'Action'}: {act.value}
                          </Text>
                        </View>
                      );
                    })}
                    <Text className="text-[10px] text-gray-300 font-bold ml-auto uppercase">
                      {timeAgo(schedule.last_fired_at)}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* CREATE/EDIT MODAL */}
      <Modal visible={modalOpen} animationType="slide" transparent={true}>
        <View className="flex-1 justify-end bg-black/40">
          <View className="bg-white rounded-t-[32px] max-h-[85%] flex-col overflow-hidden">
            {/* Modal Header */}
            <View className="flex-row justify-between items-center px-6 py-4 border-b border-gray-100">
              <Pressable onPress={() => setModalOpen(false)} className="p-1">
                <X size={20} color="#9ca3af" />
              </Pressable>
              <Text className="text-gray-900 font-bold text-base">
                {scheduleToEdit ? 'Edit Schedule' : 'New Schedule'}
              </Text>
              <Pressable onPress={handleSave} className="bg-blue-50 px-4 py-2 rounded-full">
                <Text className="text-[#2e5bf0] font-bold text-xs">Save</Text>
              </Pressable>
            </View>

            <ScrollView className="p-6 gap-5">
              {/* Name */}
              <View>
                <Text className="text-gray-500 text-xs font-semibold mb-1.5">Schedule Title *</Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="e.g., Morning Lights ON"
                  className="bg-gray-50 border border-gray-200 rounded-[14px] px-4 py-3 text-gray-900 text-sm font-medium focus:border-[#2e5bf0] focus:bg-white"
                />
              </View>

              {/* Trigger Type */}
              <View>
                <Text className="text-gray-500 text-xs font-semibold mb-2">Schedule Trigger</Text>
                <View className="flex-row justify-between gap-2">
                  {(['time', 'sunrise', 'sunset'] as const).map((t) => {
                    const isSelected = triggerType === t;
                    return (
                      <Pressable
                        key={t}
                        onPress={() => setTriggerType(t)}
                        className={`flex-1 py-2.5 rounded-xl border items-center justify-center ${
                          isSelected ? 'border-[#2e5bf0] bg-blue-50/50' : 'border-gray-200'
                        }`}
                      >
                        <Text className={`text-xs font-bold capitalize ${isSelected ? 'text-[#2e5bf0]' : 'text-gray-500'}`}>
                          {t}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Time value for 'time' type */}
              {triggerType === 'time' && (
                <View>
                  <Text className="text-gray-500 text-xs font-semibold mb-1.5">Trigger Time (24h format)</Text>
                  <TextInput
                    value={timeValue}
                    onChangeText={setTimeValue}
                    placeholder="e.g., 07:30"
                    className="bg-gray-50 border border-gray-200 rounded-[14px] px-4 py-3 text-gray-900 text-sm font-medium focus:border-[#2e5bf0] focus:bg-white font-mono"
                  />
                </View>
              )}

              {/* Recurrence Days */}
              <View>
                <View className="flex-row justify-between items-center mb-2">
                  <Text className="text-gray-500 text-xs font-semibold">Repeat Days</Text>
                  <Pressable onPress={() => setIsOneOff(!isOneOff)} className="px-2 py-1 bg-gray-100 rounded-lg">
                    <Text className="text-gray-500 text-[10px] font-bold">
                      {isOneOff ? "Doesn't repeat" : 'Repeats'}
                    </Text>
                  </Pressable>
                </View>

                {!isOneOff && (
                  <View className="flex-row justify-between gap-1">
                    {DAY_LABELS.map((day, idx) => {
                      const isSelected = selectedDays.includes(idx);
                      return (
                        <Pressable
                          key={day}
                          onPress={() => toggleDay(idx)}
                          className={`w-9 h-9 rounded-full items-center justify-center border ${
                            isSelected ? 'bg-[#2e5bf0] border-[#2e5bf0]' : 'bg-gray-50 border-gray-200'
                          }`}
                        >
                          <Text className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-gray-500'}`}>
                            {day[0]}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              </View>

              {/* Target Actions */}
              <View className="mb-8">
                <View className="flex-row justify-between items-center mb-2">
                  <Text className="text-gray-500 text-xs font-semibold">Target Actions *</Text>
                  <Pressable onPress={addAction} className="px-3 py-1.5 bg-[#2e5bf0] rounded-lg flex-row items-center gap-1">
                    <Plus size={12} color="#fff" />
                    <Text className="text-white text-[10px] font-bold">Add Action</Text>
                  </Pressable>
                </View>

                {actions.map((act, index) => {
                  const activeDevice = devicesMap[act.device_id];
                  const activeFeatures = activeDevice?.features.filter((f) => !f.read_only) || [];
                  const selectedFeature = activeDevice?.features.find((f) => f.id === act.feature_id);

                  return (
                    <View key={index} className="bg-white border border-gray-100 rounded-xl p-4 mb-3 shadow-sm">
                      <View className="flex-row justify-between items-center mb-3">
                        <Text className="text-gray-800 font-bold text-xs">Action {index + 1}</Text>
                        <Pressable onPress={() => removeAction(index)} className="w-6 h-6 items-center justify-center rounded-full bg-red-50">
                          <X size={14} color="#ef4444" />
                        </Pressable>
                      </View>

                      {/* Device Selection (Horizontal Scroll) */}
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
                        {devices.map((d) => {
                          const isSelected = act.device_id === d.id;
                          return (
                            <Pressable
                              key={d.id}
                              onPress={() => handleDeviceChange(index, d.id)}
                              className={`mr-2 px-3 py-2 rounded-xl border ${
                                isSelected ? 'border-[#2e5bf0] bg-blue-50/50' : 'border-gray-200 bg-white'
                              }`}
                            >
                              <Text className={`text-xs font-semibold ${isSelected ? 'text-[#2e5bf0]' : 'text-gray-600'}`}>
                                {d.name}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </ScrollView>

                      {/* Feature Selection (Horizontal Scroll) */}
                      {activeFeatures.length > 0 && (
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
                          {activeFeatures.map((feat) => {
                            const isSelected = act.feature_id === feat.id;
                            return (
                              <Pressable
                                key={feat.id}
                                onPress={() => handleFeatureChange(index, feat.id)}
                                className={`mr-2 px-3 py-2 rounded-xl border ${
                                  isSelected ? 'border-[#2e5bf0] bg-blue-50/50' : 'border-gray-200 bg-white'
                                }`}
                              >
                                <Text className={`text-xs font-semibold ${isSelected ? 'text-[#2e5bf0]' : 'text-gray-600'}`}>
                                  {feat.name}
                                </Text>
                              </Pressable>
                            );
                          })}
                        </ScrollView>
                      )}

                      {/* Value Selection */}
                      {selectedFeature && (
                        <View>
                          {selectedFeature.type === 'power' ? (
                            <View className="flex-row gap-3">
                              {['ON', 'OFF'].map((v) => {
                                const isSelected = act.value === v;
                                return (
                                  <Pressable
                                    key={v}
                                    onPress={() => handleValueChange(index, v)}
                                    className={`flex-1 py-2.5 rounded-xl border items-center justify-center ${
                                      isSelected ? 'bg-[#2e5bf0] border-[#2e5bf0]' : 'border-gray-200 bg-gray-50'
                                    }`}
                                  >
                                    <Text className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-gray-500'}`}>
                                      {v}
                                    </Text>
                                  </Pressable>
                                );
                              })}
                            </View>
                          ) : (
                            <TextInput
                              value={act.value}
                              onChangeText={(v) => handleValueChange(index, v)}
                              placeholder="e.g., 80"
                              keyboardType="numeric"
                              className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 text-sm font-medium focus:border-[#2e5bf0]"
                            />
                          )}
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}
