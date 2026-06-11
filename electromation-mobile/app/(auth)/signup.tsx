import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
} from 'react-native';
import { router } from 'expo-router';
import { useAppDispatch, useAppSelector } from '../../src/store/hooks';
import { signupThunk, clearError } from '../../src/store/authSlice';
import { Mail, Lock, Zap, User, Eye, EyeOff, AlertCircle } from 'lucide-react-native';

export default function SignupScreen() {
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((s) => s.auth);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [firstname, setFirstname] = useState('');
  const [lastname, setLastname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [localError, setLocalError] = useState('');

  const displayError = localError || error;

  const handleSignup = async () => {
    setLocalError('');
    dispatch(clearError());

    if (!firstname.trim()) {
      setLocalError('Please enter your first name.');
      return;
    }
    if (!email.trim()) {
      setLocalError('Please enter your email address.');
      return;
    }
    if (password.length < 8) {
      setLocalError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setLocalError("Passwords don't match.");
      return;
    }

    const result = await dispatch(
      signupThunk({
        firstname: firstname.trim(),
        lastname: lastname.trim() || undefined,
        email: email.trim().toLowerCase(),
        password,
      })
    );

    if (signupThunk.fulfilled.match(result)) {
      router.replace('/(app)');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-[#2e5bf0]"
    >
      <StatusBar barStyle="light-content" backgroundColor="#2e5bf0" />
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        className="flex-1"
      >
        {/* Mobile header banner */}
        <View className="px-7 pt-16 pb-8 bg-[#2e5bf0]">
          <View className="flex-row items-center gap-2 mb-8">
            <View className="w-8 h-8 border-2 border-[#ffdb4d] rounded-full items-center justify-center">
              <Zap size={16} color="#ffdb4d" fill="#ffdb4d" />
            </View>
            <Text className="font-bold tracking-wide text-white text-base">Electromations</Text>
          </View>
          <Text className="text-white text-3xl font-bold mb-2 tracking-tight">Create Account</Text>
          <Text className="text-blue-100 text-sm">Join thousands of smart home users</Text>
        </View>

        {/* Form panel */}
        <View className="bg-[#EEF0F8] flex-1 rounded-t-[32px] px-6 pt-8 pb-10">
          {/* Toggle selector pill */}
          <View className="flex-row bg-[#eef2f9] rounded-full p-1.5 mb-6">
            <Pressable
              onPress={() => router.push('/(auth)/login')}
              className="flex-1 py-3 items-center justify-center"
            >
              <Text className="text-sm font-semibold text-gray-400">Login</Text>
            </Pressable>
            <View className="flex-1 py-3 bg-white shadow-sm rounded-full items-center justify-center">
              <Text className="text-sm font-bold text-gray-900">Sign Up</Text>
            </View>
          </View>

          {/* Error Banner */}
          {displayError ? (
            <View className="flex-row items-start gap-2.5 bg-red-50 border border-red-200 text-red-600 rounded-2xl p-4 mb-5">
              <AlertCircle size={16} color="#dc2626" className="mt-0.5" />
              <Text className="text-red-600 text-xs font-semibold flex-1 leading-normal">{displayError}</Text>
            </View>
          ) : null}

          {/* Fields */}
          <View className="gap-4">
            {/* First Name */}
            <View>
              <Text className="text-sm font-medium text-gray-900 mb-2">First Name *</Text>
              <View className="relative justify-center">
                <View className="absolute left-4 z-10">
                  <User size={20} color="#9ca3af" />
                </View>
                <TextInput
                  value={firstname}
                  onChangeText={(val) => {
                    setFirstname(val);
                    setLocalError('');
                    dispatch(clearError());
                  }}
                  placeholder="First name"
                  placeholderTextColor="#9ca3af"
                  className="w-full bg-white border border-gray-200 rounded-[14px] py-4 pl-12 pr-4 text-sm text-gray-900 font-semibold h-14"
                />
              </View>
            </View>

            {/* Last Name */}
            <View>
              <Text className="text-sm font-medium text-gray-900 mb-2">Last Name (optional)</Text>
              <View className="relative justify-center">
                <View className="absolute left-4 z-10">
                  <User size={20} color="#9ca3af" />
                </View>
                <TextInput
                  value={lastname}
                  onChangeText={setLastname}
                  placeholder="Last name"
                  placeholderTextColor="#9ca3af"
                  className="w-full bg-white border border-gray-200 rounded-[14px] py-4 pl-12 pr-4 text-sm text-gray-900 font-semibold h-14"
                />
              </View>
            </View>

            {/* Email */}
            <View>
              <Text className="text-sm font-medium text-gray-900 mb-2">Email Address *</Text>
              <View className="relative justify-center">
                <View className="absolute left-4 z-10">
                  <Mail size={20} color="#9ca3af" />
                </View>
                <TextInput
                  value={email}
                  onChangeText={(val) => {
                    setEmail(val);
                    setLocalError('');
                    dispatch(clearError());
                  }}
                  placeholder="you@example.com"
                  placeholderTextColor="#9ca3af"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  className="w-full bg-white border border-gray-200 rounded-[14px] py-4 pl-12 pr-4 text-sm text-gray-900 font-semibold h-14"
                />
              </View>
            </View>

            {/* Password */}
            <View>
              <Text className="text-sm font-medium text-gray-900 mb-2">Password *</Text>
              <View className="relative justify-center">
                <View className="absolute left-4 z-10">
                  <Lock size={20} color="#9ca3af" />
                </View>
                <TextInput
                  value={password}
                  onChangeText={(val) => {
                    setPassword(val);
                    setLocalError('');
                    dispatch(clearError());
                  }}
                  placeholder="Min. 8 characters"
                  placeholderTextColor="#9ca3af"
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  className="w-full bg-white border border-gray-200 rounded-[14px] py-4 pl-12 pr-12 text-sm text-gray-900 font-semibold h-14"
                />
                <Pressable
                  onPress={() => setShowPassword(!showPassword)}
                  className="absolute right-4 p-1"
                >
                  {showPassword ? (
                    <EyeOff size={18} color="#9ca3af" />
                  ) : (
                    <Eye size={18} color="#9ca3af" />
                  )}
                </Pressable>
              </View>
            </View>

            {/* Confirm Password */}
            <View>
              <Text className="text-sm font-medium text-gray-900 mb-2">Confirm Password *</Text>
              <View className="relative justify-center">
                <View className="absolute left-4 z-10">
                  <Lock size={20} color="#9ca3af" />
                </View>
                <TextInput
                  value={confirm}
                  onChangeText={(val) => {
                    setConfirm(val);
                    setLocalError('');
                    dispatch(clearError());
                  }}
                  placeholder="Repeat your password"
                  placeholderTextColor="#9ca3af"
                  secureTextEntry={!showConfirm}
                  autoCapitalize="none"
                  autoCorrect={false}
                  className="w-full bg-white border border-gray-200 rounded-[14px] py-4 pl-12 pr-12 text-sm text-gray-900 font-semibold h-14"
                />
                <Pressable
                  onPress={() => setShowConfirm(!showConfirm)}
                  className="absolute right-4 p-1"
                >
                  {showConfirm ? (
                    <EyeOff size={18} color="#9ca3af" />
                  ) : (
                    <Eye size={18} color="#9ca3af" />
                  )}
                </Pressable>
              </View>
            </View>
          </View>

          {/* Submit */}
          <Pressable
            onPress={handleSignup}
            disabled={loading || !firstname || !email || !password || !confirm}
            className={`w-full rounded-[16px] py-4 items-center justify-center flex-row gap-2 mt-8 shadow-sm ${
              loading || !firstname || !email || !password || !confirm ? 'bg-blue-300' : 'bg-[#2e5bf0]'
            }`}
          >
            {loading && <ActivityIndicator color="white" className="mr-1" />}
            <Text className="text-white font-bold text-base">
              {loading ? 'Creating account...' : 'Sign Up'}
            </Text>
          </Pressable>

          {/* Agreement details */}
          <Text className="text-center text-[10px] text-gray-400 mt-8 leading-normal">
            By continuing, you agree to our{' '}
            <Text className="text-[#2e5bf0] font-semibold">Terms of Service</Text> and{' '}
            <Text className="text-[#2e5bf0] font-semibold">Privacy Policy</Text>
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
