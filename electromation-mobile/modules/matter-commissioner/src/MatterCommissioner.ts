import { NativeModules, Platform } from 'react-native';
import type { CommissionResult, BlePermissionResult } from './MatterCommissioner.types';

const LINKING_ERROR =
  `The native module 'MatterCommissioner' is not available. ` +
  `Make sure you are using a development build, not Expo Go.`;

const MatterCommissionerNative = NativeModules.MatterCommissioner
  ? NativeModules.MatterCommissioner
  : new Proxy(
      {},
      {
        get() {
          throw new Error(LINKING_ERROR);
        },
      }
    );

/**
 * Request BLE permissions needed for Matter commissioning.
 * On Android, requests BLUETOOTH_SCAN, BLUETOOTH_CONNECT, ACCESS_FINE_LOCATION.
 * On iOS, triggers the system Bluetooth permission dialog.
 */
export function requestBlePermissions(): Promise<BlePermissionResult> {
  if (Platform.OS === 'android') {
    return MatterCommissionerNative.requestBlePermissions();
  }
  // iOS permissions are requested automatically by the system
  return Promise.resolve({ granted: true, denied: [] });
}

/**
 * Commission a Matter device using BLE.
 * @param pairingCode - 11-digit manual pairing code from the device label / QR code
 * @returns CommissionResult on success, throws on failure
 */
export function commissionDevice(pairingCode: string): Promise<CommissionResult> {
  return MatterCommissionerNative.commissionDevice(pairingCode);
}
