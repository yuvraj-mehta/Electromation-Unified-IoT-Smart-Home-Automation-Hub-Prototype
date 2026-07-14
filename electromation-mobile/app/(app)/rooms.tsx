import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, Trash2, Edit2, Check } from 'lucide-react-native';
import { useAppDispatch, useAppSelector } from '../../src/store/hooks';
import { updateRoom, deleteRoom } from '../../src/store/roomSlice';

export default function RoomsManagementScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const rooms = useAppSelector((s) => s.rooms.rooms);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const startEdit = (id: string, name: string) => {
    setEditingId(id);
    setEditName(name);
  };

  const handleSave = (id: string) => {
    if (!editName.trim()) {
      setEditingId(null);
      return;
    }
    dispatch(updateRoom({ id, data: { name: editName.trim() } }));
    setEditingId(null);
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert(
      'Delete Room',
      `Are you sure you want to delete "${name}"? Devices in this room will be unassigned.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => dispatch(deleteRoom(id)),
        },
      ]
    );
  };

  return (
    <View className="flex-1 bg-[#EEF0F8]">
      {/* Header */}
      <View className="bg-[#2e5bf0] pt-16 rounded-b-[32px] px-6 pb-6 shadow-md flex-row items-center gap-4">
        <Pressable onPress={() => router.back()} className="w-10 h-10 rounded-full items-center justify-center bg-black/10">
          <ChevronLeft size={20} color="#ffffff" strokeWidth={2.5} />
        </Pressable>
        <Text className="text-white text-xl font-bold">Manage Rooms</Text>
      </View>

      <ScrollView className="flex-1 px-6 pt-6" contentContainerStyle={{ paddingBottom: 100 }}>
        <View className="gap-4">
          {rooms.map((room) => {
            const isEditing = editingId === room.id;
            return (
              <View key={room.id} className="bg-white rounded-[20px] shadow-sm p-4 border border-gray-100 flex-row items-center justify-between">
                
                {/* Name or Input */}
                <View className="flex-1 mr-4">
                  {isEditing ? (
                    <TextInput
                      value={editName}
                      onChangeText={setEditName}
                      autoFocus
                      className="bg-gray-50 border border-gray-200 rounded-[12px] px-4 py-2 text-gray-900 font-bold"
                    />
                  ) : (
                    <Text className="text-gray-900 font-bold text-base" numberOfLines={1}>
                      {room.name}
                    </Text>
                  )}
                </View>

                {/* Actions */}
                <View className="flex-row items-center gap-2">
                  {isEditing ? (
                    <Pressable onPress={() => handleSave(room.id)} className="w-10 h-10 rounded-full bg-green-50 items-center justify-center">
                      <Check size={18} color="#16a34a" strokeWidth={2.5} />
                    </Pressable>
                  ) : (
                    <Pressable onPress={() => startEdit(room.id, room.name)} className="w-10 h-10 rounded-full bg-blue-50 items-center justify-center">
                      <Edit2 size={16} color="#2e5bf0" />
                    </Pressable>
                  )}
                  <Pressable onPress={() => handleDelete(room.id, room.name)} className="w-10 h-10 rounded-full bg-red-50 items-center justify-center">
                    <Trash2 size={16} color="#ef4444" />
                  </Pressable>
                </View>

              </View>
            );
          })}
        </View>

        {rooms.length === 0 && (
          <Text className="text-gray-500 text-center mt-10">No rooms created yet.</Text>
        )}

        <Pressable 
          onPress={() => router.push('/(app)/new/room')}
          className="mt-6 bg-[#2e5bf0] rounded-[16px] py-4 items-center shadow-md shadow-blue-500/20"
        >
          <Text className="text-white font-bold text-sm">+ Add New Room</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
