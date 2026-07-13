import React, { useState } from 'react';
// import { CameraView, useCameraPermissions } from 'expo-camera';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  ChevronLeft,
  ChevronRight,
  Hash,
  Loader2,
  AlertCircle,
  Lightbulb,
  Fan,
  Activity,
  Zap,
  Thermometer,
  Droplets,
  CheckCircle2,
  Scan,
} from 'lucide-react-native';
import { useAppDispatch, useAppSelector } from '../../../src/store/hooks';
import { createDevice, updateDeviceRecord } from '../../../src/store/deviceApiSlice';
import type { DeviceFeature } from '../../../src/api/types';
import { matterApi } from '../../../src/api/matter.api';
import { provisionDevice, requestBlePermissions } from '../../../modules/matter-commissioner';

const FEATURE_META: Record<
  string,
  { label: string; Icon: React.ElementType; color: string; bg: string }
> = {
  power:       { label: 'Power',       Icon: Zap,         color: '#2563eb', bg: 'bg-blue-50 border-blue-100' },
  brightness:  { label: 'Brightness',  Icon: Lightbulb,   color: '#d97706', bg: 'bg-amber-50 border-amber-100' },
  speed:       { label: 'Fan Speed',   Icon: Fan,         color: '#0891b2', bg: 'bg-cyan-50 border-cyan-100' },
  color:       { label: 'Color',       Icon: Lightbulb,   color: '#7c3aed', bg: 'bg-purple-50 border-purple-100' },
  temperature: { label: 'Temperature', Icon: Thermometer, color: '#ea580c', bg: 'bg-orange-50 border-orange-100' },
  humidity:    { label: 'Humidity',    Icon: Droplets,    color: '#0284c7', bg: 'bg-sky-50 border-sky-100' },
  motion:      { label: 'Motion',      Icon: Activity,    color: '#4f46e5', bg: 'bg-indigo-50 border-indigo-100' },
};

function DetectedFeaturesPanel({ features }: { features: DeviceFeature[] }) {
  if (!features || features.length === 0) return null;
  return (
    <View className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100 mb-5">
      <Text className="text-gray-700 font-bold text-xs mb-3">
        Detected Capabilities
      </Text>
      <View className="flex-row flex-wrap gap-2">
        {features.map((f) => {
          const meta = FEATURE_META[f.type];
          if (!meta) {
            return (
              <View
                key={f.id}
                className="border rounded-full px-3 py-1.5 bg-gray-50 border-gray-200"
              >
                <Text className="text-[10px] font-bold text-gray-600">{f.name}</Text>
              </View>
            );
          }
          const { label, Icon, color, bg } = meta;
          return (
            <View
              key={f.id}
              className={`flex-row items-center gap-1.5 border rounded-full px-3 py-1.5 ${bg}`}
            >
              <Icon size={12} color={color} strokeWidth={2.5} />
              <Text className="text-[10px] font-bold" style={{ color }}>
                {label}
                {f.read_only === 1 && ' (read-only)'}
              </Text>
            </View>
          );
        })}
      </View>
      <Text className="text-gray-400 text-[10px] mt-3 leading-relaxed">
        Automatically detected from the device's Matter cluster manifest.
      </Text>
    </View>
  );
}

type CommissionState = 'idle' | 'commissioning' | 'probing' | 'success' | 'error';

export default function AddDeviceScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const rooms = useAppSelector((s) => s.rooms.rooms);

  const [step, setStep] = useState(1);

  // Step 1 - name
  const [deviceName, setDeviceName] = useState('');
  const [deviceNickname, setDeviceNickname] = useState('');
  const [createdDeviceId, setCreatedDeviceId] = useState<string | null>(null);

  // Step 2 - commissioning
  const [pairingCode, setPairingCode] = useState('');
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPassword, setWifiPassword] = useState('');
  const [commissionState, setCommissionState] = useState<CommissionState>('idle');
  const [commissionError, setCommissionError] = useState('');
  const [matterNodeId, setMatterNodeId] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  // const [cameraPermission, requestCameraPermission] = useCameraPermissions();

  // Step 3 - room assignment & finalize
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [detectedFeatures, setDetectedFeatures] = useState<DeviceFeature[]>([]);
  const [saving, setSaving] = useState(false);

  const handleNext = () => setStep((s) => Math.min(s + 1, 3));
  const handleBack = () => {
    if (step === 2) {
      setCommissionState('idle');
      setCommissionError('');
      setMatterNodeId(null);
      setPairingCode('');
    }
    if (step > 1) setStep((s) => s - 1);
    else router.back();
  };

  const handlePairingCodeChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 11);
    setPairingCode(digits);
    if (commissionState === 'error') {
      setCommissionState('idle');
      setCommissionError('');
    }
  };

  const handleCommission = async (payloadOverride?: string) => {
    const codeToUse = typeof payloadOverride === 'string' ? payloadOverride : pairingCode;
    
    if (!codeToUse.startsWith('MT:') && codeToUse.length < 8) {
      setCommissionError('Pairing code must be at least 8 digits.');
      setCommissionState('error');
      return;
    }

    setCommissionState('commissioning');
    setCommissionError('');

    try {
      console.log("Sending payload for commissioning: ", codeToUse);
      // Step 1: Request BLE permissions (Android only — iOS is automatic)
      let permResult = { granted: true, denied: [] as string[] };
      if (Platform.OS === 'android') {
        const permissions = [];
        if (Platform.Version >= 31) {
          permissions.push(PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN);
          permissions.push(PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT);
          permissions.push(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
        } else {
          permissions.push(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
        }
        const granted = await PermissionsAndroid.requestMultiple(permissions);
        const denied = Object.keys(granted).filter(k => granted[k] !== 'granted');
        permResult = { granted: denied.length === 0, denied };
      }
      if (!permResult.granted && permResult.denied.length > 0) {
        throw new Error(
          `Bluetooth permissions required: ${permResult.denied.join(', ')}. ` +
          `Please enable in device Settings > Apps > Electromation > Permissions.`
        );
      }

      // Step 2: Push Wi-Fi credentials over BLE using ESP-BLE-Prov
      try {
        await provisionDevice(wifiSsid, wifiPassword, 'PROV_', 'electromation');
      } catch (nativeError: any) {
        console.warn("BLE Provisioning failed:", nativeError.message);
        throw new Error(`BLE Error: ${nativeError.message}`);
      }

      // Step 3: Commission it over IP via the Server API
      let finalNodeId = '';
      const serverResult = await matterApi.commission({
        pairingCode: codeToUse,
        name: deviceName || 'New Device',
      }); // Note: The API SDK needs to point to /commission-on-network ideally, or server handles it
      
      if (serverResult?.device?.matter_node_id || serverResult?.device?.nodeId) {
        finalNodeId = serverResult.device.matter_node_id || serverResult.device.nodeId;
        if (serverResult?.device?.id) {
          setCreatedDeviceId(serverResult.device.id);
        }
        setMatterNodeId(finalNodeId);
        setCommissionState('probing');
        // Give the server 6 s to probe clusters (10×500 ms + buffer)
        setTimeout(() => {
          setCommissionState('success');
        }, 6000);
      } else {
         throw new Error(serverResult?.message ?? 'Commissioning failed — device not found.');
      }

    } catch (e: any) {
      console.error('Commissioning error:', e);
      setCommissionState('error');
      
      const msg = e?.message || '';
      if (msg.includes('PAIRING_CODE_INVALID')) {
        setCommissionError('Invalid pairing code. Please check and try again.');
      } else if (msg.includes('NOT_IMPLEMENTED')) {
        setCommissionError('Native Matter module not available. Ensure you are using a development build.');
      } else {
        setCommissionError(
          msg.includes('unreachable')
            ? 'Device unreachable. Please check if it is powered on.'
            : msg || 'Commissioning failed.'
        );
      }
    }
  };

  const handleComplete = async () => {
    setSaving(true);
    try {
      let result;
      if (createdDeviceId) {
        result = await dispatch(
          updateDeviceRecord({
            id: createdDeviceId,
            data: {
              nickname: deviceNickname || undefined,
              room_id: selectedRoomId || undefined,
            }
          })
        ).unwrap();
      } else {
        result = await dispatch(
          createDevice({
            name: deviceName,
            nickname: deviceNickname || undefined,
            room_id: selectedRoomId || undefined,
            matter_node_id: matterNodeId ?? undefined,
          })
        ).unwrap();
      }

      if (result.features) setDetectedFeatures(result.features);

      // Defer navigation by one tick to ensure the navigation context is
      // fully mounted (especially important after returning from the
      // Google Play Services commissioning Activity intent).
      const targetId = result?.id;
      setTimeout(() => {
        if (targetId) {
          router.replace(`/device/${targetId}` as any);
        } else {
          router.replace('/(app)/(tabs)/' as any);
        }
      }, 0);
    } catch (e: any) {
      Alert.alert('Error', e.message ?? 'Failed to add device.');
    } finally {
      setSaving(false);
    }
  };


  const getHeaderTitle = () => {
    if (step === 1) return 'Add New Device';
    if (step === 2) return 'Commission Device';
    return 'Almost Done';
  };

  return (
    <View className="flex-1 bg-[#EEF0F8]">
      {/* Header */}
      <View className="bg-[#2e5bf0] pt-16 rounded-b-[32px] px-6 pb-6 shadow-md flex-row items-center justify-between">
        <Pressable onPress={handleBack} className="w-10 h-10 rounded-full items-center justify-center bg-black/10">
          <ChevronLeft size={20} color="#ffffff" strokeWidth={2.5} />
        </Pressable>
        <Text className="text-white text-xl font-bold">{getHeaderTitle()}</Text>
        <View className="w-10" />
      </View>

      {/* Progress Dots */}
      <View className="flex-row gap-2 justify-center my-4">
        {[1, 2, 3].map((i) => (
          <View
            key={i}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === step ? 'w-6 bg-[#2e5bf0]' : i < step ? 'w-3 bg-blue-300' : 'w-3 bg-gray-200'
            }`}
          />
        ))}
      </View>

      <ScrollView className="flex-1 px-6 pb-6" contentContainerStyle={{ paddingBottom: 60 }}>
        {/* STEP 1: Name and nickname */}
        {step === 1 && (
          <View>
            <View className="items-center mb-6">
              <Text className="text-gray-900 font-bold text-lg mb-1">Name Your Device</Text>
              <Text className="text-gray-400 text-xs text-center">
                Give it a name before commissioning. The type is auto-detected.
              </Text>
            </View>

            {/* Info notice */}
            <View className="flex-row items-start gap-3 bg-blue-50 border border-blue-200 rounded-[18px] px-4 py-3.5 mb-5">
              <Activity size={18} color="#2e5bf0" className="mt-0.5" />
              <View className="flex-1">
                <Text className="text-blue-700 font-bold text-xs">Auto-detection enabled</Text>
                <Text className="text-blue-600 text-[10px] mt-0.5 leading-relaxed">
                  The device type, icon, and capabilities are automatically detected from its Matter cluster manifest after commissioning.
                </Text>
              </View>
            </View>

            <View className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100">
              <View className="mb-4">
                <Text className="text-gray-500 text-xs font-semibold mb-1.5">Device Name *</Text>
                <TextInput
                  value={deviceName}
                  onChangeText={setDeviceName}
                  placeholder="e.g., Ceiling Light"
                  className="bg-gray-50 border border-gray-200 rounded-[14px] px-4 py-3 text-gray-900 text-sm font-medium focus:border-[#2e5bf0] focus:bg-white"
                />
              </View>

              <View>
                <Text className="text-gray-500 text-xs font-semibold mb-1.5">Nickname (optional)</Text>
                <TextInput
                  value={deviceNickname}
                  onChangeText={setDeviceNickname}
                  placeholder="e.g., Cozy Corner"
                  className="bg-gray-50 border border-gray-200 rounded-[14px] px-4 py-3 text-gray-900 text-sm font-medium focus:border-[#2e5bf0] focus:bg-white"
                />
              </View>
            </View>

            <Pressable
              disabled={!deviceName.trim()}
              onPress={handleNext}
              className={`rounded-[16px] py-4 items-center justify-center mt-6 shadow-md ${
                deviceName.trim() ? 'bg-[#2e5bf0] active:bg-[#1e4ad0] shadow-blue-500/20' : 'bg-gray-200'
              }`}
            >
              <Text className={`font-bold text-sm ${deviceName.trim() ? 'text-white' : 'text-gray-400'}`}>
                Continue to Commissioning
              </Text>
            </Pressable>
          </View>
        )}

        {/* STEP 2: Matter Commissioning */}
        {step === 2 && (
          <View>
            {commissionState === 'success' ? (
              <View className="items-center py-10">
                <View className="w-20 h-20 rounded-full bg-green-100 items-center justify-center mb-6">
                  <CheckCircle2 size={40} color="#10b981" strokeWidth={1.5} />
                </View>
                <Text className="text-gray-900 font-bold text-xl mb-1">Device Commissioned!</Text>
                <Text className="text-gray-400 text-xs text-center mb-6">
                  Connected to Matter network — capabilities auto-detected.
                </Text>
                <Text className="text-xs font-mono text-gray-500 bg-gray-100 rounded-lg px-3 py-1 mb-8">
                  Node ID: {matterNodeId}
                </Text>

                <Pressable
                  onPress={handleNext}
                  className="w-full bg-[#2e5bf0] active:bg-[#1e4ad0] rounded-[16px] py-4 flex-row items-center justify-center gap-2 shadow-md shadow-blue-500/20"
                >
                  <ChevronRight size={18} color="white" />
                  <Text className="text-white font-bold text-sm">Continue to Room Assignment</Text>
                </Pressable>
              </View>
            ) : (
              <View>
                <View className="flex-row items-start gap-3 bg-blue-50 border border-blue-200 rounded-[18px] px-4 py-3.5 mb-5">
                  <Hash size={18} color="#2e5bf0" className="mt-0.5" />
                  <View className="flex-1">
                    <Text className="text-blue-700 font-bold text-xs">Where to find pairing code</Text>
                    <Text className="text-blue-600 text-[10px] mt-0.5 leading-relaxed">
                      Check the packaging label or a sticker on the device. It is an 11-digit number (e.g., 20202021070).
                    </Text>
                  </View>
                </View>

                <View className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100 mb-4">
                  <Text className="text-gray-900 font-bold text-base mb-4">Enter Matter Pairing Code</Text>
                  
                  <Text className="text-gray-500 text-xs font-semibold mb-1.5">Pairing Code *</Text>
                  <TextInput
                    value={pairingCode.startsWith('MT:') ? 'QR Code Scanned' : pairingCode}
                    onChangeText={handlePairingCodeChange}
                    placeholder="20202021070"
                    keyboardType="numeric"
                    maxLength={pairingCode.startsWith('MT:') ? 40 : 11}
                    className={`font-mono text-center text-lg tracking-[0.2em] border-2 rounded-xl px-4 py-4 outline-none ${
                      commissionState === 'error'
                        ? 'border-red-400 bg-red-50 text-red-600'
                        : (pairingCode.length === 11 || pairingCode.startsWith('MT:'))
                          ? 'border-emerald-400 bg-emerald-50 text-emerald-700'
                          : 'border-gray-200 bg-gray-50 text-gray-900 focus:border-[#2e5bf0] focus:bg-white'
                    }`}
                  />
                  <Text className="text-gray-400 text-[10px] mt-1.5 pl-1">
                    {pairingCode.startsWith('MT:') ? 'QR Payload Ready' : `${pairingCode.length}/11 digits`}
                  </Text>

                  {commissionState === 'error' && commissionError && (
                    <View className="flex-row items-start gap-2 bg-red-50 border border-red-200 rounded-xl p-3 mt-3">
                      <AlertCircle size={16} color="#ef4444" className="mt-0.5" />
                      <Text className="text-red-600 text-xs font-semibold flex-1">{commissionError}</Text>
                    </View>
                  )}
                </View>

                <View className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100 mb-4">
                  <Text className="text-gray-900 font-bold text-base mb-4">Wi-Fi Credentials</Text>
                  
                  <Text className="text-gray-500 text-xs font-semibold mb-1.5">Network Name (SSID) *</Text>
                  <TextInput
                    value={wifiSsid}
                    onChangeText={setWifiSsid}
                    placeholder="My Home Wi-Fi"
                    className="bg-gray-50 border border-gray-200 rounded-[14px] px-4 py-3 text-gray-900 text-sm font-medium focus:border-[#2e5bf0] focus:bg-white mb-4"
                  />

                  <Text className="text-gray-500 text-xs font-semibold mb-1.5">Password *</Text>
                  <TextInput
                    value={wifiPassword}
                    onChangeText={setWifiPassword}
                    placeholder="Password"
                    secureTextEntry
                    className="bg-gray-50 border border-gray-200 rounded-[14px] px-4 py-3 text-gray-900 text-sm font-medium focus:border-[#2e5bf0] focus:bg-white"
                  />
                  <Text className="text-gray-400 text-[10px] mt-2 leading-relaxed">
                    Make sure your phone is currently connected to a 2.4GHz Wi-Fi network. The ESP32 device will connect to this network.
                  </Text>
                </View>

                <View className="flex-row items-center my-4">
                  <View className="flex-1 h-[1px] bg-gray-200" />
                  <Text className="text-gray-400 font-semibold text-xs mx-4 uppercase">OR</Text>
                  <View className="flex-1 h-[1px] bg-gray-200" />
                </View>

                <Pressable
                  onPress={async () => {
                    Alert.alert('Camera Disabled', 'Please enter the 11-digit manual pairing code instead.');
                  }}
                  className="bg-white border-2 border-[#2e5bf0] rounded-[16px] py-4 items-center justify-center flex-row gap-2 mb-4"
                >
                  <Scan size={18} color="#2e5bf0" />
                  <Text className="text-[#2e5bf0] font-bold text-sm">Scan QR Code</Text>
                </Pressable>

                <Pressable
                  disabled={pairingCode.length < 8 || !wifiSsid || !wifiPassword || commissionState === 'commissioning'}
                  onPress={() => handleCommission()}
                  className={`rounded-[16px] py-4 items-center justify-center flex-row gap-2 ${
                    pairingCode.length >= 8 && wifiSsid && wifiPassword && commissionState !== 'commissioning'
                      ? 'bg-[#2e5bf0] active:bg-[#1e4ad0]'
                      : 'bg-gray-200'
                  }`}
                >
                  {commissionState === 'commissioning' || commissionState === 'probing' ? (
                    <>
                      <Loader2 size={18} color="white" className="animate-spin" />
                      <Text className="text-white font-bold text-sm">
                        {commissionState === 'probing' ? 'Detecting capabilities...' : 'Commissioning...'}
                      </Text>
                    </>
                  ) : (
                    <Text className={`font-bold text-sm ${pairingCode.length >= 8 ? 'text-white' : 'text-gray-400'}`}>
                      Commission Device
                    </Text>
                  )}
                </Pressable>

                {commissionState === 'commissioning' && (
                  <Text className="text-center text-gray-400 text-[10px] mt-3 leading-relaxed">
                    Negotiating with Matter network via hub. This can take 15–30 seconds...
                  </Text>
                )}
                {commissionState === 'probing' && (
                  <Text className="text-center text-[#2e5bf0] text-[10px] mt-3 font-semibold animate-pulse">
                    Success! Reading cluster manifest to auto-detect capabilities...
                  </Text>
                )}
              </View>
            )}
          </View>
        )}

        {/* STEP 3: Assign to room & Complete */}
        {step === 3 && (
          <View>
            <View className="items-center mb-6">
              <Text className="text-gray-900 font-bold text-lg mb-1">Almost Done</Text>
              <Text className="text-gray-400 text-xs text-center">Assign to a room and complete setup</Text>
            </View>

            {detectedFeatures.length > 0 && <DetectedFeaturesPanel features={detectedFeatures} />}

            <View className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100 mb-6">
              <Text className="text-gray-900 font-bold text-base mb-4">Assign to Room</Text>
              {rooms.length === 0 ? (
                <Text className="text-gray-400 text-xs py-4 text-center">
                  No rooms created yet. You can assign a room later.
                </Text>
              ) : (
                <View className="flex-row flex-wrap justify-between gap-y-3">
                  {rooms.map((room) => {
                    const isSelected = selectedRoomId === room.id;
                    return (
                      <Pressable
                        key={room.id}
                        onPress={() => setSelectedRoomId(room.id)}
                        style={{ width: '48%' }}
                        className={`py-3.5 px-2 rounded-[14px] items-center justify-center border transition-all ${
                          isSelected ? 'border-[#2e5bf0] bg-blue-50/50' : 'border-gray-200 bg-white'
                        }`}
                      >
                        <Text className={`text-xs font-semibold ${isSelected ? 'text-[#2e5bf0]' : 'text-gray-700'}`}>
                          {room.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>

            <Pressable
              disabled={saving}
              onPress={handleComplete}
              className="bg-[#2e5bf0] active:bg-[#1e4ad0] rounded-[16px] py-4 flex-row items-center justify-center gap-2 shadow-md shadow-blue-500/20"
            >
              {saving ? (
                <Loader2 size={18} color="white" className="animate-spin" />
              ) : (
                <CheckCircle2 size={18} color="white" />
              )}
              <Text className="text-white font-bold text-sm">
                {saving ? 'Adding Device...' : 'Complete Setup'}
              </Text>
            </Pressable>
          </View>
        )}
      </ScrollView>

      {/* Camera Scanning UI Temporarily Disabled */}
    </View>
  );
}
