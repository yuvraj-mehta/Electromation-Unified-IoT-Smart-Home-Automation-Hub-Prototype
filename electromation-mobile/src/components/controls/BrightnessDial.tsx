import React, { useRef, useState, useEffect } from 'react';
import { View, Text, PanResponder, LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setFeatureValue } from '../../store/deviceApiSlice';
import { getFeature } from '../../api/types';

interface BrightnessDialProps {
  deviceId: string;
  label?: string;
  featureType?: 'brightness' | 'speed' | 'position' | 'color' | 'power' | 'locked' | 'temperature' | 'humidity';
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

export default function BrightnessDial({ deviceId, label = 'Brightness', featureType = 'brightness' }: BrightnessDialProps) {
  const dispatch = useAppDispatch();
  const device = useAppSelector((s) => s.deviceApi.devices[deviceId]);
  
  const dialFeature = device ? getFeature(device, featureType) : undefined;
  const storeValue = dialFeature ? Number(dialFeature.current_value ?? 75) : 75;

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
    
    // Middle of the dial component
    const centerX = x + width / 2;
    const centerY = y + height / 2;
    
    const touchX = gestureState.moveX;
    const touchY = gestureState.moveY;

    let angle = (Math.atan2(touchY - centerY, touchX - centerX) * 180) / Math.PI;
    if (angle < 0) angle += 360;
    
    let mapped = angle - ROT;
    if (mapped < 0) mapped += 360;

    if (mapped <= SWEEP + 20 || mapped >= 360 - 20) {
      // Handle wrap around safely
      let percentage = 0;
      if (mapped <= SWEEP + 20) {
        percentage = Math.max(0, Math.min(100, Math.round((mapped / SWEEP) * 100)));
      } else {
        percentage = 0;
      }
      
      setLocalValue(percentage);

      if (isEnd) {
        lastSentValue.current = percentage;
        dispatch(
          setFeatureValue({
            deviceId,
            featureId: dialFeature.id,
            value: percentage,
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

  const displayValue = localValue;
  const filled = (displayValue / 100) * TRACK;
  const knob = arcPt(ROT + (displayValue / 100) * SWEEP);
  const gradId = `d-grad-${deviceId}`;
  const arcColor = displayValue > 60 ? '#2e5bf0' : displayValue > 30 ? '#3b82f6' : '#60a5fa';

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
            <Text className="font-bold tracking-tight text-4xl text-[#1e293b] tabular-nums">
              {displayValue}%
            </Text>
            <Text className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">
              {label}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}
