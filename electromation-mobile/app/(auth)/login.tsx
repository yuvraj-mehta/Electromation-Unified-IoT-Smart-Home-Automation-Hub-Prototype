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
import { router, Link } from 'expo-router';
import { useAppDispatch, useAppSelector } from '../../src/store/hooks';
import { loginThunk, clearError } from '../../src/store/authSlice';
import { Mail, Lock, Zap, Eye, EyeOff, AlertCircle } from 'lucide-react-native';

export default function LoginScreen() {
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((s) => s.auth);

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    dispatch(clearError());
    if (!email || !password) return;

    const result = await dispatch(
      loginThunk({ email: email.trim().toLowerCase(), password })
    );
    if (loginThunk.fulfilled.match(result)) {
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
        {/* Mobile-only brand header */}
        <View className="px-7 pt-16 pb-8 bg-[#2e5bf0]">
          <View className="flex-row items-center gap-2 mb-8">
            <View className="w-8 h-8 border-2 border-[#ffdb4d] rounded-full items-center justify-center">
              <Zap size={16} color="#ffdb4d" fill="#ffdb4d" />
            </View>
            <Text className="font-bold tracking-wide text-white text-base">Electromations</Text>
          </View>
          <Text className="text-white text-3xl font-bold mb-2 tracking-tight">Welcome back</Text>
          <Text className="text-blue-100 text-sm">Sign in to your account</Text>
        </View>

        {/* Form Sheet */}
        <View className="bg-[#EEF0F8] flex-1 rounded-t-[32px] px-6 pt-8 pb-10">
          {/* Toggle Pill */}
          <View className="flex-row bg-[#eef2f9] rounded-full p-1.5 mb-8">
            <View className="flex-1 py-3 bg-white shadow-sm rounded-full items-center justify-center">
              <Text className="text-sm font-bold text-gray-900">Login</Text>
            </View>
            <Pressable
              onPress={() => router.push('/(auth)/signup')}
              className="flex-1 py-3 items-center justify-center"
            >
              <Text className="text-sm font-semibold text-gray-400">Sign Up</Text>
            </Pressable>
          </View>

          {/* Error Banner */}
          {error ? (
            <View className="flex-row items-start gap-2.5 bg-red-50 border border-red-200 text-red-600 rounded-2xl p-4 mb-5">
              <AlertCircle size={16} color="#dc2626" className="mt-0.5" />
              <Text className="text-red-600 text-xs font-semibold flex-1 leading-normal">{error}</Text>
            </View>
          ) : null}

          {/* Fields */}
          <View className="gap-5">
            {/* Email */}
            <View>
              <Text className="text-sm font-medium text-gray-900 mb-2">Email Address</Text>
              <View className="relative justify-center">
                <View className="absolute left-4 z-10">
                  <Mail size={20} color="#9ca3af" />
                </View>
                <TextInput
                  value={email}
                  onChangeText={(val) => {
                    setEmail(val);
                    dispatch(clearError());
                  }}
                  placeholder="you@example.com"
                  placeholderTextColor="#9ca3af"
                  autoComplete="email"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  className="w-full bg-white border border-gray-200 rounded-[14px] py-4 pl-12 pr-4 text-sm text-gray-900 font-semibold h-14"
                />
              </View>
            </View>

            {/* Password */}
            <View>
              <Text className="text-sm font-medium text-gray-900 mb-2">Password</Text>
              <View className="relative justify-center">
                <View className="absolute left-4 z-10">
                  <Lock size={20} color="#9ca3af" />
                </View>
                <TextInput
                  value={password}
                  onChangeText={(val) => {
                    setPassword(val);
                    dispatch(clearError());
                  }}
                  placeholder="Enter password"
                  placeholderTextColor="#9ca3af"
                  secureTextEntry={!showPassword}
                  autoComplete="password"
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
          </View>

          {/* Submit Button */}
          <Pressable
            onPress={handleLogin}
            disabled={loading || !email || !password}
            className={`w-full rounded-[16px] py-4 items-center justify-center flex-row gap-2 mt-8 shadow-sm ${
              loading || !email || !password ? 'bg-blue-300' : 'bg-[#2e5bf0]'
            }`}
          >
            {loading && <ActivityIndicator color="white" className="mr-1" />}
            <Text className="text-white font-bold text-base">
              {loading ? 'Signing in...' : 'Login'}
            </Text>
          </Pressable>

          {/* Google Sign In UI */}
          <View className="relative my-8 justify-center">
            <View className="absolute left-0 right-0 h-[1px] bg-gray-200" />
            <View className="self-center bg-[#EEF0F8] px-4">
              <Text className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Or</Text>
            </View>
          </View>

          <Pressable
            onPress={() => {}}
            className="w-full bg-white rounded-[16px] py-4 flex-row items-center justify-center gap-3 border border-gray-200 shadow-sm"
          >
            {/* Simple Inline Google SVG representation */}
            <View className="w-5 h-5 items-center justify-center bg-gray-100 rounded-full" />
            <Text className="text-gray-800 font-bold text-sm">Continue with Google</Text>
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
