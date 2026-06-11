import React from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft, Cloud, CreditCard, Activity, Bell, Info } from 'lucide-react-native';

const settingConfig: Record<string, {
  title: string;
  subtitle: string;
  icon: React.ElementType;
  iconColor: string;
  bgColor: string;
  description: string;
  details: { label: string; value: string }[];
}> = {
  cloud: {
    title: 'Cloud Setting',
    subtitle: 'Cloud credentials & security',
    icon: Cloud,
    iconColor: '#a855f7',
    bgColor: 'bg-purple-100',
    description: 'Configure your Electromation Hub cloud bridge integration. This allows secure remote access and voice assistant control (Google Home / Amazon Alexa) via double-encrypted TLS tunnels.',
    details: [
      { label: 'Cloud Connection', value: 'Connected (Live)' },
      { label: 'Bridge Mode', value: 'Hybrid Local/Cloud' },
      { label: 'Encryption Protocol', value: 'AES-256-GCM' },
      { label: 'Voice Assistant Sync', value: 'Enabled' },
    ],
  },
  subscription: {
    title: 'Subscription & Plan',
    subtitle: 'Manage your subscription',
    icon: CreditCard,
    iconColor: '#10b981',
    bgColor: 'bg-emerald-100',
    description: 'Manage your Electromation Premium features, historical metrics data retention, and automated system alerts plan details.',
    details: [
      { label: 'Current Plan', value: 'Electromation Basic (Free)' },
      { label: 'Data Retention', value: '7 Days Historical Metrics' },
      { label: 'Next Renewal', value: 'N/A' },
      { label: 'Payment Method', value: 'None' },
    ],
  },
  device: {
    title: 'Device & System',
    subtitle: 'Device management & access',
    icon: Activity,
    iconColor: '#f97316',
    bgColor: 'bg-orange-100',
    description: 'Advanced configuration for your local Matter network. Scan, audit, and diagnose physical smart nodes over Wi-Fi/Thread networks, commission Matter controllers, and view controller-fabric mappings.',
    details: [
      { label: 'Matter Controller Node', value: 'Active (ID 16543)' },
      { label: 'Fabric ID', value: '1' },
      { label: 'Diagnostics Engine', value: 'Online' },
      { label: 'Firmware Version', value: 'v1.4.2-hub' },
    ],
  },
  notifications: {
    title: 'Notification & Health',
    subtitle: 'Alerts and device status',
    icon: Bell,
    iconColor: '#eab308',
    bgColor: 'bg-yellow-100',
    description: 'Define alert thresholds, push notification preferences, and system diagnostic reports. Customize which severity of triggers alert you in real-time.',
    details: [
      { label: 'Push Notifications', value: 'Enabled' },
      { label: 'Critical Alerts', value: 'Instant Delivery' },
      { label: 'Sensor Polling Frequency', value: 'Every 5 seconds' },
      { label: 'Log Level', value: 'Warn / Error' },
    ],
  },
};

export default function SubSettingsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const currentConfig = id ? settingConfig[id] : null;

  if (!currentConfig) {
    return (
      <View className="flex-1 items-center justify-center bg-[#EEF0F8] p-6">
        <Text className="text-gray-500 font-semibold text-base">Setting not found</Text>
        <Pressable onPress={() => router.back()} className="mt-4 px-6 py-2.5 bg-[#2e5bf0] rounded-full">
          <Text className="text-white font-bold">Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const Icon = currentConfig.icon;

  return (
    <View className="flex-1 bg-[#EEF0F8]">
      {/* Header */}
      <View className="bg-[#2e5bf0] pt-16 rounded-b-[32px] px-6 pb-6 shadow-md flex-row items-center gap-4">
        <Pressable onPress={() => router.back()} className="w-10 h-10 rounded-full items-center justify-center bg-black/10">
          <ChevronLeft size={20} color="#ffffff" strokeWidth={2.5} />
        </Pressable>
        <Text className="text-white text-xl font-bold">{currentConfig.title}</Text>
      </View>

      <ScrollView className="flex-1 px-6 pt-4" contentContainerStyle={{ paddingBottom: 60 }}>
        {/* Info card */}
        <View className="bg-white rounded-[24px] shadow-sm p-6 border border-gray-100 mb-4 items-center">
          <View className={`w-16 h-16 rounded-full items-center justify-center mb-4 ${currentConfig.bgColor}`}>
            <Icon size={32} color={currentConfig.iconColor} strokeWidth={2} />
          </View>
          <Text className="text-gray-900 font-bold text-lg text-center mb-1">{currentConfig.title}</Text>
          <Text className="text-gray-400 text-xs text-center mb-4">{currentConfig.subtitle}</Text>
          
          <View className="bg-blue-50/50 rounded-2xl p-4 border border-blue-100 flex-row gap-3">
            <Info size={18} color="#2e5bf0" strokeWidth={2.5} className="mt-0.5" />
            <Text className="text-gray-600 text-xs leading-relaxed flex-1">
              {currentConfig.description}
            </Text>
          </View>
        </View>

        {/* Details card */}
        <View className="bg-white rounded-[24px] shadow-sm p-6 border border-gray-100">
          <Text className="text-gray-900 font-bold text-sm mb-4">Configuration Details</Text>
          <View className="gap-3">
            {currentConfig.details.map((detail) => (
              <View key={detail.label} className="flex-row justify-between items-center py-3 border-b border-gray-50">
                <Text className="text-gray-500 font-semibold text-xs">{detail.label}</Text>
                <Text className="text-gray-900 font-bold text-xs">{detail.value}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
