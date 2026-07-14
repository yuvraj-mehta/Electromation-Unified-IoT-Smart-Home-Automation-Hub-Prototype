import { NativeModules, Platform } from 'react-native';
import { ESPProvisionManager, ESPTransport, ESPSecurity } from '@orbital-systems/react-native-esp-idf-provisioning';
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
 * Provision a Matter device (ESP32) by sending Wi-Fi credentials over BLE.
 * @param wifiSsid - Network SSID
 * @param wifiPassword - Network password
 * @param devicePrefix - Optional prefix of the BLE device name, default is "PROV_"
 * @param pop - Optional proof of possession string
 * @returns Promise that resolves when Wi-Fi is successfully provisioned
 */
export async function provisionDevice(
  wifiSsid: string, 
  wifiPassword: string, 
  devicePrefix = 'PROV_',
  pop = ''
): Promise<void> {
  const devices = await ESPProvisionManager.searchESPDevices(
    devicePrefix,
    ESPTransport.ble,
    ESPSecurity.secure
  );
  
  if (!devices || devices.length === 0) {
    throw new Error("No ESP-BLE-Prov devices found");
  }

  const device = devices[0];
  await device.connect(pop);
  await device.provision(wifiSsid, wifiPassword);
  // Wait for ESP32 to connect to Wi-Fi, obtain IP, and start mDNS advertising.
  // 8s covers DHCP + Matter stack startup time on most home networks.
  await new Promise(resolve => setTimeout(resolve, 8000));
}
