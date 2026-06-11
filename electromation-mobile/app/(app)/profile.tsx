import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, User, Mail, Lock, Plus, Trash2, Shield } from 'lucide-react-native';
import { useAppDispatch, useAppSelector } from '../../src/store/hooks';
import { setUser } from '../../src/store/authSlice';
import { userApi } from '../../src/api/user.api';

export default function ProfileScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const authUser = useAppSelector((s) => s.auth.user);

  // Profile fields state
  const [firstname, setFirstname] = useState('');
  const [lastname, setLastname] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Secondary emails state
  const [emails, setEmails] = useState<string[]>([]);
  const [newEmail, setNewEmail] = useState('');
  const [loadingEmails, setLoadingEmails] = useState(false);
  const [addingEmail, setAddingEmail] = useState(false);

  // Change Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  // Pre-fill profile info
  useEffect(() => {
    if (authUser) {
      setFirstname(authUser.firstname ?? '');
      setLastname(authUser.lastname ?? '');
    }
  }, [authUser]);

  // Load secondary emails
  useEffect(() => {
    loadSecondaryEmails();
  }, []);

  const loadSecondaryEmails = async () => {
    setLoadingEmails(true);
    try {
      const list = await userApi.getSecondaryEmails();
      setEmails(list || []);
    } catch (e: any) {
      console.warn('Failed to load secondary emails:', e.message);
    } finally {
      setLoadingEmails(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!firstname.trim()) {
      Alert.alert('Validation Error', 'First name is required.');
      return;
    }
    setSavingProfile(true);
    try {
      const updated = await userApi.updateMe({
        firstname: firstname.trim(),
        lastname: lastname.trim() || undefined,
      });
      dispatch(setUser(updated));
      Alert.alert('Success', 'Profile updated successfully.');
    } catch (e: any) {
      Alert.alert('Error', e.message ?? 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddEmail = async () => {
    if (!newEmail.trim()) return;
    if (!newEmail.includes('@')) {
      Alert.alert('Validation Error', 'Please enter a valid email address.');
      return;
    }
    setAddingEmail(true);
    try {
      const list = await userApi.addSecondaryEmail(newEmail.trim());
      setEmails(list || []);
      setNewEmail('');
      Alert.alert('Success', 'Secondary email added successfully.');
    } catch (e: any) {
      Alert.alert('Error', e.message ?? 'Failed to add secondary email.');
    } finally {
      setAddingEmail(false);
    }
  };

  const handleRemoveEmail = async (emailToRemove: string) => {
    Alert.alert(
      'Remove Email',
      `Are you sure you want to remove ${emailToRemove}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              const list = await userApi.removeSecondaryEmail(emailToRemove);
              setEmails(list || []);
            } catch (e: any) {
              Alert.alert('Error', e.message ?? 'Failed to remove email.');
            }
          },
        },
      ]
    );
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword) {
      Alert.alert('Validation Error', 'Both current and new passwords are required.');
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert('Validation Error', 'New password must be at least 6 characters.');
      return;
    }
    setSavingPassword(true);
    try {
      await userApi.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      Alert.alert('Success', 'Password updated successfully.');
    } catch (e: any) {
      Alert.alert('Error', e.message ?? 'Failed to update password.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <View className="flex-1 bg-[#EEF0F8]">
      {/* Header */}
      <View className="bg-[#2e5bf0] pt-16 rounded-b-[32px] px-6 pb-6 shadow-md flex-row items-center gap-4">
        <Pressable onPress={() => router.back()} className="w-10 h-10 rounded-full items-center justify-center bg-black/10">
          <ChevronLeft size={20} color="#ffffff" strokeWidth={2.5} />
        </Pressable>
        <Text className="text-white text-xl font-bold">Profile Settings</Text>
      </View>

      <ScrollView className="flex-1 px-6 pt-4" contentContainerStyle={{ paddingBottom: 60 }}>
        {/* Profile Card */}
        <View className="bg-white rounded-[24px] shadow-sm p-6 border border-gray-100 mb-4">
          <View className="flex-row items-center gap-2 mb-4">
            <User size={18} color="#2e5bf0" />
            <Text className="text-gray-900 font-bold text-base">Personal Information</Text>
          </View>

          <View className="gap-4">
            <View>
              <Text className="text-gray-500 text-xs font-semibold mb-1.5">First Name</Text>
              <TextInput
                value={firstname}
                onChangeText={setFirstname}
                className="bg-gray-50 border border-gray-200 rounded-[14px] px-4 py-3 text-gray-900 text-sm font-medium focus:border-[#2e5bf0] focus:bg-white"
              />
            </View>

            <View>
              <Text className="text-gray-500 text-xs font-semibold mb-1.5">Last Name</Text>
              <TextInput
                value={lastname}
                onChangeText={setLastname}
                className="bg-gray-50 border border-gray-200 rounded-[14px] px-4 py-3 text-gray-900 text-sm font-medium focus:border-[#2e5bf0] focus:bg-white"
              />
            </View>

            <View>
              <Text className="text-gray-500 text-xs font-semibold mb-1.5">Primary Email</Text>
              <TextInput
                value={authUser?.email ?? ''}
                editable={false}
                className="bg-gray-100 border border-gray-200 rounded-[14px] px-4 py-3 text-gray-400 text-sm font-medium"
              />
              <Text className="text-[10px] text-gray-400 mt-1 pl-1">Primary email cannot be changed.</Text>
            </View>
          </View>

          <Pressable
            onPress={handleSaveProfile}
            disabled={savingProfile}
            className="bg-[#2e5bf0] active:bg-[#1e4ad0] rounded-[16px] py-4 items-center justify-center mt-5 shadow-md shadow-blue-500/20"
          >
            {savingProfile ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-bold text-sm">Save Profile Changes</Text>
            )}
          </Pressable>
        </View>

        {/* Secondary Emails Card */}
        <View className="bg-white rounded-[24px] shadow-sm p-6 border border-gray-100 mb-4">
          <View className="flex-row items-center gap-2 mb-4">
            <Mail size={18} color="#2e5bf0" />
            <Text className="text-gray-900 font-bold text-base">Secondary Emails</Text>
          </View>

          {loadingEmails ? (
            <ActivityIndicator size="small" color="#2e5bf0" className="py-4" />
          ) : (
            <View className="gap-2.5 mb-4">
              {emails.length === 0 ? (
                <Text className="text-gray-400 text-xs py-2 text-center">No secondary emails configured.</Text>
              ) : (
                emails.map((email) => (
                  <View key={email} className="flex-row items-center justify-between bg-gray-50 rounded-xl px-4 py-2.5 border border-gray-100">
                    <Text className="text-gray-700 text-xs font-medium">{email}</Text>
                    <Pressable onPress={() => handleRemoveEmail(email)} className="p-1">
                      <Trash2 size={16} color="#ef4444" />
                    </Pressable>
                  </View>
                ))
              )}
            </View>
          )}

          <View className="flex-row gap-2">
            <TextInput
              value={newEmail}
              onChangeText={setNewEmail}
              placeholder="Add secondary email"
              keyboardType="email-address"
              autoCapitalize="none"
              className="flex-1 bg-gray-50 border border-gray-200 rounded-[14px] px-4 py-3 text-gray-900 text-xs font-medium focus:border-[#2e5bf0] focus:bg-white"
            />
            <Pressable
              onPress={handleAddEmail}
              disabled={addingEmail}
              className="bg-[#2e5bf0] active:bg-[#1e4ad0] rounded-[14px] px-4 items-center justify-center"
            >
              {addingEmail ? (
                <ActivityIndicator color="white" />
              ) : (
                <Plus size={18} color="white" strokeWidth={2.5} />
              )}
            </Pressable>
          </View>
        </View>

        {/* Change Password Card */}
        <View className="bg-white rounded-[24px] shadow-sm p-6 border border-gray-100">
          <View className="flex-row items-center gap-2 mb-4">
            <Lock size={18} color="#2e5bf0" />
            <Text className="text-gray-900 font-bold text-base">Change Password</Text>
          </View>

          <View className="gap-4">
            <View>
              <Text className="text-gray-500 text-xs font-semibold mb-1.5">Current Password</Text>
              <TextInput
                value={currentPassword}
                onChangeText={setCurrentPassword}
                secureTextEntry
                className="bg-gray-50 border border-gray-200 rounded-[14px] px-4 py-3 text-gray-900 text-sm font-medium focus:border-[#2e5bf0] focus:bg-white"
              />
            </View>

            <View>
              <Text className="text-gray-500 text-xs font-semibold mb-1.5">New Password</Text>
              <TextInput
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry
                className="bg-gray-50 border border-gray-200 rounded-[14px] px-4 py-3 text-gray-900 text-sm font-medium focus:border-[#2e5bf0] focus:bg-white"
              />
            </View>
          </View>

          <Pressable
            onPress={handleChangePassword}
            disabled={savingPassword}
            className="bg-[#2e5bf0] active:bg-[#1e4ad0] rounded-[16px] py-4 items-center justify-center mt-5 shadow-md shadow-blue-500/20"
          >
            {savingPassword ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-bold text-sm">Update Password</Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}
