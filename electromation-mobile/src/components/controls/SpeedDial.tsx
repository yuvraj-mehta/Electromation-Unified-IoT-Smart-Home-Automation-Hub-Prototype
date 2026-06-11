import React, { useRef, useState, useEffect } from 'react';
import { View, Text, PanResponder, Pressable } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setFeatureValue } from '../../store/deviceApiSlice';
import { getFeature, isPowerOn } from '../../api/types';

interface SpeedDialProps {
  deviceId: string;
  label?: string;
  featureType?: 'brightness' | 'speed' | 'position' | 'color' | 'power' | 'locked' | 'temperature' | 'humidity';
}

export const PRESETS = [
  { label: 'OFF',  value: 0,   color: '#94a3b8' },
  { label: 'LOW',  value: 25,  color: '#60a5fa' },
  { label: 'MED',  value: 55,  color: '#3b82f6' },
  { label: 'HIGH', value: 80,  color: '#2563eb' },
  { label: 'MAX',  value: 100, color: '#2e5bf0' },
];

function snapToPreset(value: number): number {
  return PRESETS.reduce((prev, curr) =>
    Math.abs(curr.value - value) < Math.abs(prev.value - value) ? curr : prev
  ).value;
}

function presetFromValue(value: number) {
  return PRESETS.find(p => p.value === value) ?? PRESETS[0];
}

const CX = 100, CY = 100, R = 78;
const SWEEP = 270;
const ROT = 135;
const CIRC = 2 * Math.PI * R;
const TRACK = (SWEEP / 360) * CIRC;

function arcPt(deg: number) {
  const rad = (deg * Math.PI) / 180;
  return { x: CX + R * Math.cos(rad), y: CY + R * Math.sin(rad) };
}

export default function SpeedDial({ deviceId, label = 'Fan Speed', featureType = 'speed' }: SpeedDialProps) {
  const dispatch = useAppDispatch();
  const device = useAppSelector((s) => s.deviceApi.devices[deviceId]);

  const dialFeature = device ? getFeature(device, featureType) : undefined;
  const storeValue = snapToPreset(dialFeature ? Number(dialFeature.current_value ?? 0) : 0);

  const [localValue, setLocalValue] = useState(storeValue);
  const [isDragging, setIsDragging] = useState(false);
  const lastSentValue = useRef<number | null>(null);
  const containerLayout = useRef({ x: 0, y: 0, width: 200, height: 200 });
  const viewRef = useRef<View>(null);

  useEffect(() => {
    if (!isDragging) {
      if (lastSentValue.current !== null && storeValue === lastSentValue.current) {
        lastSentValue.current = null;
      }
      if (lastSentValue.current === null) {
        setLocalValue(storeValue);
      }
    }
  }, [storeValue, isDragging]);

  const onLayout = () => {
    if (viewRef.current) {
      viewRef.current.measure((x, y, width, height, pageX, pageY) => {
        containerLayout.current = { x: pageX, y: pageY, width, height };
      });
    }
  };

  const handleTouch = (evt: any, gestureState: any, isEnd: boolean) => {
    if (!dialFeature) return;
    const { x, y, width, height } = containerLayout.current;
    
    const centerX = x + width / 2;
    const centerY = y + height / 2;
    
    const touchX = gestureState.moveX;
    const touchY = gestureState.moveY;

    let angle = (Math.atan2(touchY - centerY, touchX - centerX) * 180) / Math.PI;
    if (angle < 0) angle += 360;
    
    let mapped = angle - ROT;
    if (mapped < 0) mapped += 360;

    if (mapped <= SWEEP + 20 || mapped >= 360 - 20) {
      let percentage = 0;
      if (mapped <= SWEEP + 20) {
        percentage = Math.max(0, Math.min(100, Math.round((mapped / SWEEP) * 100)));
      }
      
      const snapped = snapToPreset(percentage);
      setLocalValue(snapped);

      if (isEnd) {
        lastSentValue.current = snapped;
        dispatch(
          setFeatureValue({
            deviceId,
            featureId: dialFeature.id,
            value: snapped,
          }) as any
        );
      }
    }
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        setIsDragging(true);
      },
      onPanResponderMove: (evt, gestureState) => {
        handleTouch(evt, gestureState, false);
      },
      onPanResponderRelease: (evt, gestureState) => {
        setIsDragging(false);
        handleTouch(evt, gestureState, true);
      },
      onPanResponderTerminate: () => {
        setIsDragging(false);
      },
    })
  ).current;

  const handlePresetClick = (val: number) => {
    if (!dialFeature) return;
    setLocalValue(val);
    lastSentValue.current = val;
    dispatch(
      setFeatureValue({
        deviceId,
        featureId: dialFeature.id,
        value: val,
      }) as any
    );
  };

  const displayValue = localValue;
  const activePreset = presetFromValue(displayValue);
  const filled = (displayValue / 100) * TRACK;
  const knob = arcPt(ROT + (displayValue / 100) * SWEEP);
  const gradId = `sd-grad-${deviceId}`;
  
  const isOn = device ? isPowerOn(device) : false;
  const arcColor = isOn ? activePreset.color : '#94a3b8';

  return (
    <View className="mx-6 mt-4">
      <View
        ref={viewRef}
        onLayout={onLayout}
        {...panResponder.panHandlers}
        className="bg-white rounded-[24px] shadow-sm p-7 items-center justify-center"
        style={{
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.04,
          shadowRadius: 16,
        }}
      >
        <View className="relative w-full aspect-square max-w-[240px] items-center justify-center">
          <Svg viewBox="0 0 200 200" className="w-full h-full">
            <Defs>
              <LinearGradient id={gradId} x1="1" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor="#818cf8" />
                <Stop offset="100%" stopColor={arcColor} />
              </LinearGradient>
            </Defs>

            {/* Track rail */}
            <Circle
              cx={CX}
              cy={CY}
              r={R}
              fill="none"
              stroke="#e8edf8"
              strokeWidth={7}
              strokeLinecap="round"
              strokeDasharray={`${TRACK} ${CIRC - TRACK}`}
              transform={`rotate(${ROT}, ${CX}, ${CY})`}
            />

            {/* Progress arc */}
            <Circle
              cx={CX}
              cy={CY}
              r={R}
              fill="none"
              stroke={`url(#${gradId})`}
              strokeWidth={7}
              strokeLinecap="round"
              strokeDasharray={`${filled} ${CIRC - filled}`}
              transform={`rotate(${ROT}, ${CX}, ${CY})`}
            />

            {/* Preset dots */}
            {PRESETS.map((p) => {
              const pct = p.value / 100;
              const pt = arcPt(ROT + pct * SWEEP);
              const isActive = p.value === displayValue;
              return (
                <Circle
                  key={p.label}
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 5 : 3.5}
                  fill={isActive ? p.color : '#cbd5e1'}
                />
              );
            })}

            {/* Knob halo */}
            <Circle
              cx={knob.x}
              cy={knob.y}
              r={14}
              fill={arcColor}
              opacity={0.15}
            />

            {/* Knob */}
            <Circle
              cx={knob.x}
              cy={knob.y}
              r={9}
              fill="white"
              stroke={arcColor}
              strokeWidth={2.5}
            />
            <Circle
              cx={knob.x}
              cy={knob.y}
              r={3.5}
              fill={arcColor}
            />
          </Svg>

          <View className="absolute items-center justify-center pointer-events-none gap-0.5">
            <Text 
              className="font-bold tracking-tight text-4xl tabular-nums"
              style={{ color: (!isOn || activePreset.value === 0) ? '#94a3b8' : '#1e293b' }}
            >
              {displayValue}%
            </Text>
            <View className="items-center">
              <Text className="text-[11px] font-extrabold text-[#2e5bf0] uppercase tracking-widest">
                {activePreset.label}
              </Text>
              <Text className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">
                {label}
              </Text>
            </View>
          </View>
        </View>

        {/* Preset click shortcuts below the dial */}
        <View className="flex-row gap-2 mt-6 justify-center">
          {PRESETS.map((p) => {
            const isActive = p.value === displayValue;
            return (
              <Pressable
                key={p.label}
                onPress={() => handlePresetClick(p.value)}
                className={`px-3 py-1.5 rounded-xl border ${
                  isActive ? 'bg-[#2e5bf0] border-[#2e5bf0]' : 'bg-gray-50 border-gray-100'
                }`}
              >
                <Text className={`text-[10px] font-bold ${isActive ? 'text-white' : 'text-gray-500'}`}>
                  {p.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}
import { View as ViewType } from 'react-native';
