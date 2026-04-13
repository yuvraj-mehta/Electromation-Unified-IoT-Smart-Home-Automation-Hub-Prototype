# Data Flow — How Data Moves Through the System
> **For: Everyone** — Read this to understand how the three components connect.
> Matter-specific steps (steps involving ESP32 ↔ server) are owned by Yuvraj.

This document traces exactly what happens at every step when you interact with a device.

---

## Flow 1: User Logs In

```
1. User fills Login form → clicks "Sign In"

2. Dashboard dispatches: loginThunk({ email, password })
   └─ api/axios.ts: POST /api/v1/auth/login
                    { email: "user@example.com", password: "secret" }

3. Server: auth.routes.js → AuthController.login → AuthService.login
   └─ Checks password hash (bcrypt)
   └─ Creates accessToken (JWT, 15 min expiry)
   └─ Creates refreshToken (stored hash in sessions table)

4. Server responds:
   { accessToken: "eyJ...", refreshToken: "abc123...", user: { id, name, ... } }

5. Dashboard: authSlice.loginSuccess({ accessToken, user })
   └─ Redux stores token + user
   └─ axios.ts interceptor now adds "Authorization: Bearer eyJ..." to ALL future requests

6. App.tsx: useEffect detects isAuthenticated=true
   └─ wsClient.connect()  ← opens WebSocket connection
   └─ dispatch(fetchDevices())
   └─ dispatch(fetchRooms())

7. User is redirected to / (Home page)
```

---

## Flow 2: Dashboard Loads Devices

```
1. App.tsx dispatches: fetchDevices()

2. api/axios.ts: GET /api/v1/devices
   (Authorization header added automatically)

3. Server → device.routes.js → DeviceController.getDevices
   └─ DeviceService.getDevices(userId)
   └─ SQL: SELECT devices.*, device_features.* FROM devices
           LEFT JOIN device_features ON device_features.device_id = devices.id
           WHERE devices.id IN (user's devices)

4. Response: array of Device objects, each with a nested `features` array

5. Dashboard: deviceApiSlice stores devices in Redux
   └─ Home.tsx re-renders → shows device cards
```

---

## Flow 3: User Changes Brightness (The Full Journey)

```
1. User drags BrightnessDial to 80%

2. BrightnessDial.tsx calculates value = 80
   └─ Dispatches: updateFeatureValue({ deviceId, featureId, value: 80 })

3. Redux: OPTIMISTIC UPDATE — immediately sets brightness to 80 in the store
   └─ UI shows 80% instantly (<50ms perceived lag)

4. api/axios.ts: PATCH /api/v1/devices/:deviceId/features/:featureId/value
                 body: { value: 80 }

5. Server: device.routes.js → DeviceController.setFeatureValue
   └─ DeviceService.setFeatureValue(deviceId, featureId, value=80, userId)
   └─ DB: reads device_features row → gets matter_cluster='LevelControl', matter_node_id

6. Server → MatterController.setMatterBrightness(nodeId, level=203)
   └─ Converts 80% → Matter scale (0–254): 80/100 * 254 = 203
   └─ matter.js SDK: sends LevelControl::MoveToLevel command over Wi-Fi to ESP32

7. ESP32: receives command
   └─ LevelControl cluster handler fires
   └─ PWM duty cycle set to 80%
   └─ LED dims to 80% brightness
   └─ esp_matter reports AttributeChanged event back to SDK

8. matter.js: receives attribute change confirmation from ESP32
   └─ Fires state listener callback in matterController.js

9. matterController.js listener:
   └─ DeviceService.updateFeatureValue(deviceId, featureId, value=203) → SQLite updated
   └─ gateway.sendToUser(userId, 'DEVICE_FEATURE_UPDATED', { deviceId, featureId, value: 203 })

10. WebSocket: broadcasts to all dashboard sessions for this user

11. Dashboard: App.tsx WS listener receives 'DEVICE_FEATURE_UPDATED'
    └─ dispatch(wsUpdateFeature({ deviceId, featureId, value: 203 }))
    └─ Redux store updated (now confirmed from hardware)
    └─ BrightnessDial re-renders with confirmed value
    └─ (If optimistic value matched → no visible change. If different → corrects smoothly.)
```

---

## Flow 4: Commissioning a New ESP32 Device

```
1. User navigates to /add/device, enters pairing code "20202021"

2. Dashboard: POST /api/v1/matter/commission
              body: { pairingCode: "20202021" }

3. Server: matter.routes.js → MatterController.commissionDevice("20202021")
   └─ matter.js SDK starts BLE scan for a device advertising with this pairing code

4. ESP32 (powered on, freshly flashed): broadcasting BLE advertisement

5. matter.js finds the device via BLE
   └─ PASE handshake (Password-Authenticated Session Establishment)
      — uses pairing code to mutually authenticate
   └─ Sends Wi-Fi credentials to the ESP32
   └─ CASE handshake (Certificate-Authenticated Session Establishment)
      — issues operational certificate to ESP32
   └─ ESP32 switches from BLE to Wi-Fi, joins the fabric

6. matter.js: commission complete → returns nodeId (e.g., 3)

7. Server: DeviceService.registerDevice({ nodeId, deviceType, features })
   └─ SQLite: INSERT INTO devices (matter_node_id=3, type='light', ...)
   └─ SQLite: INSERT INTO device_features (matter_cluster='OnOff', ...)
   └─ SQLite: INSERT INTO device_features (matter_cluster='LevelControl', ...)
   └─ SQLite: INSERT INTO device_features (matter_cluster='ColorControl', ...)
   (all within a single atomic transaction — if anything fails, all rolled back)

8. Server → gateway.sendToUser(userId, 'DEVICE_STATE_CHANGED', newDevice)

9. Dashboard: dispatch(wsUpdateDevice(...))
   └─ New device appears on Home page automatically
```

---

## Flow 5: Server Restart (After Shutdown)

```
1. Admin presses Ctrl+C (SIGINT signal)

2. server.js: shutdown handler fires
   └─ stopMatter() — gracefully closes Matter SDK
   └─ closeWebSocketGateway() — closes all WS connections
   └─ db.close() — flushes SQLite WAL pages, closes connection
   └─ server.close() — stops accepting new HTTP connections
   └─ process.exit(0)

3. On next start:
   server.js:
   └─ Express + WebSocket start immediately (Phase A)
   └─ resetAllDevicesOffline() — sets is_online=0 for all devices in DB
   └─ initMatter() runs in background (Phase B)

4. Dashboard clients that were connected:
   └─ WebSocket disconnects → wsClient auto-reconnects every few seconds
   └─ Once server is back, they reconnect and re-sync
```

---

## Token Refresh Flow (Transparent to User)

```
1. User's accessToken expires after 15 minutes (automatically)

2. Next API request returns 401 Unauthorized

3. axios.ts response interceptor catches the 401:
   └─ Calls POST /api/v1/auth/refresh with { refreshToken }
   └─ Server: validates refresh token hash from sessions table
   └─ Returns new { accessToken }
   └─ Retries the original failed request with the new token

4. User never sees a "session expired" error
   └─ Only happens if refreshToken itself expires (365 days)
```
