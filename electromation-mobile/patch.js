const fs = require('fs');
const file = './app/(app)/new/device.tsx';
let content = fs.readFileSync(file, 'utf8');
content = content.replace(
  "const permResult = await requestBlePermissions();",
  `let permResult = { granted: true, denied: [] as string[] };
      if (Platform.OS === 'android') {
        const { PermissionsAndroid } = require('react-native');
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
      }`
);
fs.writeFileSync(file, content);
