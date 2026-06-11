import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setFeatureValue } from '../../store/deviceApiSlice';
import { getFeature } from '../../api/types';

interface ColorPickerProps {
  deviceId: string;
}

const PRESET_COLORS = ['#ffffff', '#ffd700', '#ff6b6b', '#4ecdc4', '#2e5bf0', '#a78bfa'];

export default function ColorPickerCard({ deviceId }: ColorPickerProps) {
  const dispatch = useAppDispatch();
  const device = useAppSelector((s) => s.deviceApi.devices[deviceId]);
  const colorFeature = device ? getFeature(device, 'color') : undefined;

  const storeValue = colorFeature?.current_value || '#ffffff';
  const [localColor, setLocalColor] = useState(storeValue);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setLocalColor(storeValue);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [storeValue]);

  const handleColorChange = (color: string) => {
    setLocalColor(color);
    if (!colorFeature) return;

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      dispatch(
        setFeatureValue({
          deviceId,
          featureId: colorFeature.id,
          value: color,
        }) as any
      );
    }, 150);
  };

  if (!colorFeature) return null;

  return (
    <View className="bg-white rounded-[24px] shadow-sm p-6 border border-gray-100">
      <View className="flex-row justify-between items-center mb-4">
        <Text className="text-gray-900 font-bold text-sm">Color</Text>
        <Text className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{localColor}</Text>
      </View>
      <View className="flex-row flex-wrap gap-3 items-center">
        {PRESET_COLORS.map((c) => {
          const isSelected = localColor.toLowerCase() === c.toLowerCase();
          return (
            <Pressable
              key={c}
              onPress={() => handleColorChange(c)}
              className={`w-9 h-9 rounded-full border-2 transition-all ${
                isSelected ? 'border-gray-800 scale-110 shadow-md' : 'border-gray-200'
              }`}
              style={{ backgroundColor: c }}
            />
          );
        })}
      </View>
    </View>
  );
}
