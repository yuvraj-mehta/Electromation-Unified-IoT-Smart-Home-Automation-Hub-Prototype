import React, { useEffect, useRef, useState } from 'react';
import { Animated, View, Text, Platform } from 'react-native';
import { CheckCircle, AlertCircle, Info } from 'lucide-react-native';
import { EventEmitter } from 'eventemitter3';

export type ToastType = 'success' | 'error' | 'info';

export const toastEmitter = new EventEmitter();

export function showToast(message: string, type: ToastType = 'error', duration = 3500) {
  toastEmitter.emit('show', { message, type, duration });
}

export function Toast() {
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [type, setType] = useState<ToastType>('error');
  const slideAnim = useRef(new Animated.Value(-100)).current;
  const timer = useRef<any>(null);

  useEffect(() => {
    const show = ({ message, type, duration }: { message: string; type: ToastType; duration: number }) => {
      if (timer.current) clearTimeout(timer.current);
      setMessage(message);
      setType(type);
      setVisible(true);
      Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true }).start();
      timer.current = setTimeout(() => {
        Animated.timing(slideAnim, { toValue: -120, duration: 300, useNativeDriver: true }).start(() => setVisible(false));
      }, duration);
    };
    toastEmitter.on('show', show);
    return () => { toastEmitter.off('show', show); };
  }, [slideAnim]);

  if (!visible) return null;

  const colors = {
    error:   { bg: 'bg-red-500',   icon: AlertCircle,   iconColor: '#fff' },
    success: { bg: 'bg-green-500', icon: CheckCircle,   iconColor: '#fff' },
    info:    { bg: 'bg-[#2e5bf0]', icon: Info,          iconColor: '#fff' },
  }[type];
  const Icon = colors.icon;

  return (
    <Animated.View
      style={{ transform: [{ translateY: slideAnim }], position: 'absolute', top: 60, left: 16, right: 16, zIndex: 999 }}
    >
      <View className={`${colors.bg} rounded-2xl px-4 py-3 flex-row items-center gap-3 shadow-lg`}>
        <Icon size={18} color={colors.iconColor} strokeWidth={2.5} />
        <Text className="text-white font-semibold text-sm flex-1">{message}</Text>
      </View>
    </Animated.View>
  );
}
