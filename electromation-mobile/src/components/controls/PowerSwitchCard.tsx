import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Power } from 'lucide-react-native';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setFeatureValue } from '../../store/deviceApiSlice';
import { getFeature } from '../../api/types';

interface PowerSwitchCardProps {
  deviceId: string;
}

export default function PowerSwitchCard({ deviceId }: PowerSwitchCardProps) {
  const dispatch = useAppDispatch();
  const device = useAppSelector((s) => s.deviceApi.devices[deviceId]);

  const powerFeature = device ? getFeature(device, 'power') : undefined;
  const isOn = powerFeature?.current_value === 'ON';

  const handleToggle = () => {
    if (!powerFeature) return;
    dispatch(
      setFeatureValue({
        deviceId,
        featureId: powerFeature.id,
        value: isOn ? 'OFF' : 'ON',
      }) as any
    );
  };

  return (
    <View
      className="mx-6 bg-white rounded-[24px] shadow-sm p-6 border border-gray-100 flex-row items-center justify-between"
      style={{
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.04,
        shadowRadius: 16,
      }}
    >
      <View className="flex-row items-center gap-4">
        <View className={`w-14 h-14 rounded-full items-center justify-center ${isOn ? 'bg-blue-50' : 'bg-gray-50'}`}>
          <Power size={24} color={isOn ? '#2e5bf0' : '#9ca3af'} strokeWidth={2.5} />
        </View>
        <View>
          <Text className="text-gray-900 font-bold text-sm leading-tight mb-1">Switch {isOn ? 'On' : 'Off'}</Text>
          <Text className="text-gray-400 text-xs">Device is currently {isOn ? 'ON' : 'OFF'}</Text>
        </View>
      </View>

      <Pressable
        onPress={handleToggle}
        disabled={!powerFeature}
        className={`w-16 h-9 rounded-full p-1 justify-center ${isOn ? 'bg-[#2e5bf0]' : 'bg-gray-200'}`}
      >
        <View className={`w-7 h-7 bg-white rounded-full shadow-md ${isOn ? 'align-self-end ml-7' : 'align-self-start'}`} />
      </Pressable>
    </View>
  );
}
