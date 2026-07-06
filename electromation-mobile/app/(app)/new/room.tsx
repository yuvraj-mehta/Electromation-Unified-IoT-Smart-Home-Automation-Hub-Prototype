import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, DoorOpen } from 'lucide-react-native';
import { useAppDispatch } from '../../../src/store/hooks';
import { createRoom } from '../../../src/store/roomSlice';

const roomTypes = [
  'Bedroom', 'Kitchen', 'Study Room', 'Home Office',
  "Children's Room", 'Dining Room', 'Drawing Room', 'Bathroom', 'Other',
];

export default function AddRoomScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [roomName, setRoomName] = useState('');
  const [roomType, setRoomType] = useState('Bedroom');
  const [saving, setSaving] = useState(false);

  const handleCreate = async () => {
    const name = roomName.trim() || roomType;
    setSaving(true);
    try {
      await dispatch(createRoom({ name })).unwrap();
      Alert.alert('Success', `Room "${name}" created successfully.`, [
        { text: 'OK', onPress: () => router.replace('/(app)/(tabs)/add') }
      ]);
    } catch (e: any) {
      Alert.alert('Error', e.message ?? 'Failed to create room.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View className="flex-1 bg-[#EEF0F8]">
      {/* Header */}
      <View className="bg-[#2e5bf0] pt-16 rounded-b-[32px] px-6 pb-6 shadow-md flex-row items-center gap-4">
        <Pressable onPress={() => router.back()} className="w-10 h-10 rounded-full items-center justify-center bg-black/10">
          <ChevronLeft size={20} color="#ffffff" strokeWidth={2.5} />
        </Pressable>
        <Text className="text-white text-xl font-bold">Add New Room</Text>
      </View>

      <ScrollView className="flex-1 px-6 pt-4" contentContainerStyle={{ paddingBottom: 60 }}>
        {/* Room Details Card */}
        <View className="bg-white rounded-[24px] shadow-sm p-6 border border-gray-100 mb-4">
          <View className="flex-row items-center gap-2 mb-4">
            <DoorOpen size={18} color="#2e5bf0" />
            <Text className="text-gray-900 font-bold text-base">Room Details</Text>
          </View>

          <View>
            <Text className="text-gray-500 text-xs font-semibold mb-1.5">Room Name *</Text>
            <TextInput
              value={roomName}
              onChangeText={setRoomName}
              placeholder="e.g., Master Bedroom"
              className="bg-gray-50 border border-gray-200 rounded-[14px] px-4 py-3 text-gray-900 text-sm font-medium focus:border-[#2e5bf0] focus:bg-white"
            />
          </View>
        </View>

        {/* Room Type Card */}
        <View className="bg-white rounded-[24px] shadow-sm p-6 border border-gray-100">
          <Text className="text-gray-900 font-bold text-sm mb-4">Room Template Type</Text>

          <View className="flex-row flex-wrap justify-between gap-y-3 mb-6">
            {roomTypes.map((type) => {
              const isSelected = roomType === type;
              return (
                <Pressable
                  key={type}
                  onPress={() => setRoomType(type)}
                  style={{ width: '48%' }}
                  className={`py-3.5 px-2 rounded-[14px] items-center justify-center border transition-all ${
                    isSelected
                      ? 'border-[#2e5bf0] bg-blue-50/50'
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  <Text className={`text-xs font-semibold ${isSelected ? 'text-[#2e5bf0]' : 'text-gray-600'}`}>
                    {type}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable
            disabled={saving}
            onPress={handleCreate}
            className={`rounded-[16px] py-4 items-center justify-center ${
              roomName.trim() || roomType ? 'bg-[#2e5bf0] active:bg-[#1e4ad0]' : 'bg-gray-200'
            }`}
          >
            {saving ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-bold text-sm">Create Room</Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}
