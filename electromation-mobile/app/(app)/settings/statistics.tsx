import React from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { ChevronLeft, Zap } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAppSelector } from '../../../src/store/hooks';

export default function StatisticsScreen() {
  const router = useRouter();
  const statistics = useAppSelector((state) => state.app.statistics);
  
  // Calculate total kWh (matches web logic)
  const totalKwh = Math.round(statistics.reduce((a, b) => a + b, 0) * 0.45);

  const maxVal = Math.max(...statistics, 120); // ensure some headroom
  const labels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  return (
    <View className="flex-1 bg-[#EEF0F8]">
      {/* Header */}
      <View className="bg-[#2e5bf0] pt-16 rounded-b-[32px] px-6 pb-6 shadow-md flex-row items-center justify-between z-10">
        <Pressable onPress={() => router.back()} className="w-10 h-10 rounded-full items-center justify-center bg-black/10">
          <ChevronLeft size={20} color="#ffffff" strokeWidth={2.5} />
        </Pressable>
        <Text className="text-white text-xl font-bold tracking-tight">Statistics</Text>
        <View className="w-10" />
      </View>

      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 60 }}>
        {/* Total Usage Card */}
        <View className="mx-6 mt-8 mb-6 flex-row items-center justify-between">
          <View>
            <Text className="text-[32px] font-bold text-gray-900 tracking-tight leading-none mb-1">{totalKwh} kWh</Text>
            <Text className="text-gray-500 text-sm font-medium">Electricity Usage</Text>
          </View>
          <View className="w-12 h-12 bg-orange-100 rounded-full items-center justify-center">
            <Zap size={24} color="#f97316" strokeWidth={2.5} />
          </View>
        </View>

        {/* Chart Card */}
        <View className="mx-6 bg-white rounded-[24px] p-6 shadow-sm border border-gray-100">
          <View className="flex-row justify-between items-center mb-8">
            <Text className="text-gray-900 font-bold text-base">Weekly Usage</Text>
            <View className="bg-blue-50 px-3 py-1 rounded-full">
              <Text className="text-xs font-bold text-blue-600">This Week</Text>
            </View>
          </View>

          {/* Simple Bar Chart */}
          <View className="h-48 flex-row items-end justify-between px-1">
            {statistics.slice(0, 7).map((val, i) => {
              const heightPercent = Math.min((val / maxVal) * 100, 100);
              const isHigh = val > 80;
              return (
                <View key={i} className="items-center" style={{ width: '12%' }}>
                  {/* Bar Container for max height */}
                  <View className="w-full h-full justify-end rounded-t-lg">
                    {/* The colored bar */}
                    <View 
                      className={`w-full rounded-[8px] ${isHigh ? 'bg-[#3b82f6]' : 'bg-[#e2e8f0]'}`} 
                      style={{ height: `${heightPercent}%` }} 
                    />
                  </View>
                  <Text className="text-gray-400 text-xs font-semibold mt-3">{labels[i]}</Text>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
