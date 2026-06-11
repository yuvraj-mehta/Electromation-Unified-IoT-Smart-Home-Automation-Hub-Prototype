# Matter Controller — Deep Dive
## `electromation-server/src/matter/modules/*`

> **Owner: Yuvraj** — This file is the heart of the Matter SDK integration.
> Priya and Sachin do not need to modify this file.

---

## What This File Does

The current Matter runtime is split into focused modules and re-exported through `src/matter/index.js`.
Everything Matter-related in the server flows through these modules:
- Starting and stopping the Matter stack
- Commissioning (pairing) new ESP32 devices over BLE
- Sending cluster commands to commissioned devices (power, brightness, color, speed)
- Listening for attribute change reports from devices → updating the database + broadcasting via WebSocket

---

## Boot Sequence (Phase B — Background)

```
server.js calls: initMatter()    ← runs in background, non-blocking
     │
     ▼
matterController.initMatter()
     │
     ├─ Creates MatterServer instance (matter.js)
     ├─ Sets SQLite-backed Matter storage (`matter_storage`)
     ├─ Registers cluster command handlers (OnOff, LevelControl, ColorControl, FanControl)
     ├─ Loads previously commissioned nodes from persistent storage
     ├─ Sets up attribute change listeners for all known nodes
     └─ Sets matterReady = true
           │
           ▼
     readinessMiddleware now allows /devices and /matter routes
```

---

## Key Functions

### `initMatter()` — async
Starts the Matter SDK. Called once on boot. Sets the global `matterReady` flag.
```javascript
import { initMatter } from './matter/index.js';
await initMatter();  // called in server.js — do NOT await it (runs in background)
```

### `stopMatter()` — async
Gracefully closes the Matter stack. Called in the SIGINT/SIGTERM shutdown handler.
```javascript
await stopMatter();
```

### `commissionDevice(pairingCode)` — async
Pairs a new ESP32 device using its pairing code (e.g. `"20202021"`).
```javascript
const { nodeId, deviceType } = await commissionDevice('20202021');
// nodeId: "3" — the unique Matter node ID assigned to this device
// deviceType: automatically detected from the device's descriptor cluster
```
**Internally:**
1. Scans BLE for a device advertising with the given pairing code
2. Performs PASE handshake (Password-Authenticated Session Establishment)
3. Transfers Wi-Fi credentials to the ESP32 over BLE
4. Performs CASE handshake (Certificate-Authenticated Session Establishment)
5. Issues an operational certificate to the device
6. The ESP32 switches from BLE to Wi-Fi, joins the fabric
7. Registers attribute change listeners on the newly commissioned node

### `setPower(nodeId, on)` — async
Sends `OnOff::On` or `OnOff::Off` cluster command.
```javascript
await setPower('3', true);   // turns on
await setPower('3', false);  // turns off
```
- Cluster: `OnOff` (0x0006)
- Attribute: `OnOff` (0x0000)

### `setMatterBrightness(nodeId, level)` — async
Sends `LevelControl::MoveToLevelWithOnOff` command.
```javascript
await setMatterBrightness('3', 200);  // level: 0–254
```
- Cluster: `LevelControl` (0x0008)
- Level 0 = off, 254 = 100% brightness

### `setMatterColor(nodeId, hue, saturation)` — async
Sends `ColorControl::MoveToHueAndSaturation` command.
```javascript
await setMatterColor('3', 128, 200);  // hue: 0–254, saturation: 0–254
```
- Cluster: `ColorControl` (0x0300)
- Hue is "enhanced hue" (mapped from degrees or hex color by device.service.js)

### `setFanSpeed(nodeId, preset)` — async
Maps a human preset to a Matter `FanControl` level.
```javascript
await setFanSpeed('3', 'Low');   // → level 1 (Low)
await setFanSpeed('3', 'Med');   // → level 2 (Med)
await setFanSpeed('3', 'High');  // → level 3 (High)
```
- Cluster: `FanControl` (0x0202)
- Attribute: `FanMode`

---

## Attribute Change Listeners

After commissioning (and on every boot for already-commissioned devices), the controller registers a listener for **every attribute on every cluster** on every commissioned node.

When the ESP32 reports a change (e.g., someone physically toggled a switch):
```
ESP32 → matter.js attribute change event
     │
     ▼
matterController attribute listener
     │
     ├─ Translates Matter attribute → feature type (e.g., OnOff → 'power')
     ├─ Calls DeviceService.updateFeatureValue(deviceId, featureId, newValue)
     │      └─ Writes to SQLite
     └─ Calls gateway.sendToUser(userId, 'DEVICE_FEATURE_UPDATED', { ... })
            └─ WebSocket broadcasts to all connected dashboards for this user
```

This is what makes the dashboard update in real-time even when a device is controlled by something other than the dashboard (e.g., a physical button on the ESP32).

---

## The `matterReady` Flag

```javascript
// Exported from src/matter/index.js — used by readiness.middleware.js
export let matterReady = false;
```

`readiness.middleware.js` checks this flag. While it's `false`, all `/api/v1/devices` and `/api/v1/matter` requests return:
```json
HTTP 503 Service Unavailable
{ "error": "ServiceUnavailable", "message": "Matter SDK is still initializing. Retry-After: 10" }
```

---

## Matter Node Storage

Commissioned node credentials and fabric state are persisted through the Matter SDK storage adapter into SQLite `matter_storage`.

- SQLite stores: device metadata (name, room, features, current values)
- `matter_storage`: cryptographic credentials, fabric membership, node operational keys

Both must be present for a commissioned device to work. If you delete either, you'll need to recommission.

---

## Adding Support for a New Matter Device Type

> This is Yuvraj's job. Steps:

1. **Flash new firmware** to the ESP32 with the new cluster(s)
2. **Commission** the device using `/api/v1/matter/commission`
3. **In `src/matter/modules/commands.js`:** add a new handler for the new cluster
   ```javascript
   case 'DoorLock':
     await commissionedNode.getClusterClient(DoorLock)
       .lockDoor({ pinCode: new Uint8Array(0) });
     break;
   ```
4. **In `device.service.js`:** add a new `case` for the new feature `type`
   ```javascript
   case 'lock':
     await MatterController.setDoorLock(nodeId, value === 'LOCKED');
     break;
   ```
5. **In the dashboard's `DeviceRouter.tsx`:** add the new `type` → page mapping

---

## Troubleshooting

| Problem | Likely Cause | Fix |
|:--------|:-------------|:----|
| `Matter: BLE scan timeout` | ESP32 not powered or already commissioned | Power cycle ESP32; erase flash if needed |
| `Matter: PASE failed` | Wrong pairing code | Check `menuconfig` → verify `CHIP_DEVICE_CONFIG_USE_TEST_SETUP_PIN_CODE` |
| Device shows offline after server restart | Normal — matter.js reconnects | Wait 10–15 seconds |
| Matter init fails on boot | Port conflict or corrupt storage | Inspect or clear relevant `matter_storage` rows, then recommission if needed |
| `Cannot read property of undefined` in listener | Cluster not supported by this device type | Only register listeners for clusters present on the device |
