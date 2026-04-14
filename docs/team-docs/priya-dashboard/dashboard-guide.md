# Dashboard Guide — `electromation-dashboard`
> **Owner: Priya Kumari** — You own everything in this guide.
> The server wiring and Matter stack are handled separately by Sachin and Yuvraj.

## Folder Structure

```
electromation-dashboard/
├── src/
│   ├── main.tsx          ← Entry point (mounts React app + Redux Provider)
│   ├── App.tsx           ← Route definitions (what URL = what page)
│   ├── index.css         ← Global CSS (design tokens, variables)
│   │
│   ├── api/              ← Server communication
│   │   ├── axios.ts          ← Axios instance with JWT interceptors
│   │   ├── websocket.ts      ← WebSocket client (connect, reconnect, listeners)
│   │   └── types.ts          ← Shared TypeScript types (Device, Feature, WsEvent, etc.)
│   │
│   ├── store/            ← Redux state management
│   │   ├── store.ts          ← Configures the Redux store (combines all slices)
│   │   ├── authSlice.ts      ← Login state, user info, token management
│   │   ├── deviceApiSlice.ts ← Device list, feature values, WS device updates
│   │   ├── deviceSlice.ts    ← (Legacy) statistics/notifications — ignore for now
│   │   ├── roomSlice.ts      ← Room list
│   │   └── notificationSlice.ts ← Notification history
│   │
│   ├── pages/            ← One folder/file per screen
│   │   ├── Login.tsx         ← Login form
│   │   ├── Signup.tsx        ← Registration form
│   │   ├── Home.tsx          ← Dashboard home (device cards)
│   │   ├── Notifications.tsx ← Notification history
│   │   ├── Settings.tsx      ← Settings menu
│   │   ├── devices/          ← Per-device control pages
│   │   │   ├── DeviceRouter.tsx  ← Decides which device page to show based on device type
│   │   │   └── Statistics.tsx
│   │   ├── add/              ← Add device / add room workflow
│   │   ├── profile/          ← User profile pages (name, password, emails, security)
│   │   └── settings/         ← Settings sub-pages (cloud, device, notifications)
│   │
│   ├── components/       ← Reusable UI building blocks
│   │   ├── BrightnessDial.tsx   ← Circular drag-gesture brightness control
│   │   ├── SpeedDial.tsx        ← Fan speed (Low/Med/High) preset buttons
│   │   ├── ColorPickerCard.tsx  ← HSL color wheel for lights
│   │   ├── PowerSwitchCard.tsx  ← On/Off toggle card
│   │   ├── Header.tsx           ← Top navigation bar
│   │   ├── PageHeader.tsx       ← Page title bar
│   │   ├── Sidebar.tsx          ← Desktop sidebar navigation
│   │   └── BottomNav.tsx        ← Mobile bottom navigation bar
│   │
│   └── layouts/
│       └── MainLayout.tsx    ← Wraps all authenticated pages (adds nav + sidebar)
│
├── index.html            ← HTML shell (React mounts into <div id="root">)
├── vite.config.ts        ← Vite build config (dev proxy, etc.)
├── tsconfig.app.json     ← TypeScript config
└── package.json
```

---

## How Routing Works (App.tsx)

```
/login          → Login page (redirects to / if already logged in)
/signup         → Signup page

/               → Home (device list) — protected (redirects to /login if not authed)
/notifications  → Notification history
/settings       → Settings menu
/settings/cloud → Cloud settings sub-page
/profile        → Profile (name, avatar)
/profile/password → Change password

/add            → Add device or room menu
/add/device     → Commission a new Matter device
/add/room       → Room management
/add/room-new   → Create a new room

/device/:deviceId   → DeviceRouter: shows Light or Fan control page based on device type
/device/statistics  → Statistics page
```

All routes inside `MainLayout` are **protected** — if you're not logged in, you get redirected to `/login`.

---

## Redux Store (State Management)

The Redux store is the "single source of truth" for all app state. Here's what each slice holds:

### `auth` (authSlice.ts)
```typescript
{
  isAuthenticated: boolean,
  accessToken: string | null,
  user: { id, firstname, lastname, email, role, profile_picture } | null
}
```
Actions: `loginSuccess`, `logout`, `updateUser`

### `deviceApi` (deviceApiSlice.ts)
```typescript
{
  devices: Device[],            // all commissioned devices
  loading: boolean,
  error: string | null,
  wsConnected: boolean          // is WebSocket connected?
}
```
Thunks (async actions): `fetchDevices()`, `updateFeatureValue(deviceId, featureId, value)`  
WS actions: `wsUpdateDevice()`, `wsUpdateFeature()`, `setWsConnected()`

### `rooms` (roomSlice.ts)
```typescript
{
  rooms: Room[],   // { id, name, icon }
  loading: boolean
}
```
Thunks: `fetchRooms()`

### `notifications` (notificationSlice.ts)
```typescript
{
  notifications: Notification[],
  loading: boolean
}
```
Thunks: `fetchNotifications()`  
WS action: `addNotification(notification)`

---

## The WebSocket Client (`api/websocket.ts`)

```typescript
// Connect (called in App.tsx when user logs in)
wsClient.connect()

// Add a listener for incoming events
const unsub = wsClient.addListener((event: WsEvent) => {
  if (event.type === 'DEVICE_FEATURE_UPDATED') { ... }
});

// Remove the listener (cleanup on component unmount)
unsub()
```

The client automatically reconnects if the connection drops. Events received are forwarded into the Redux store in `App.tsx`.

---

## How Axios is Set Up (`api/axios.ts`)

The Axios instance has two interceptors:

1. **Request interceptor**: Automatically adds `Authorization: Bearer <accessToken>` to every request — you never need to add it manually.
2. **Response interceptor**: If you get a `401 Unauthorized`, it automatically tries to refresh the access token using the refresh token, then retries the original request — transparent to the user.

**Usage in a component or thunk:**
```typescript
import api from '../api/axios';

// GET request
const response = await api.get('/devices');

// POST request
const response = await api.post('/auth/login', { email, password });

// PATCH request
const response = await api.patch(`/devices/${id}/features/${fid}/value`, { value: 75 });
```

---

## Key Components Explained

### `BrightnessDial.tsx`
- Renders a circular dial that you drag clockwise/counter-clockwise
- Uses mouse/touch event tracking to calculate angle → brightness value (0–100)
- Sends `PATCH /devices/:id/features/:fid/value` on drag end
- Fires an **optimistic update** first (Redux store updated immediately), then corrects from WebSocket confirmation

### `SpeedDial.tsx`
- Three buttons: **Low** | **Med** | **High**
- Maps to Matter `LevelControl` values: 85 / 170 / 254
- Sends `PATCH /devices/:id/features/:fid/value` with the preset value

### `ColorPickerCard.tsx`
- HSL color picker — drag to change hue and saturation
- Sends separate `hue` and `saturation` feature updates

### `DeviceRouter.tsx`
- Reads the device's `type` field from Redux store
- Routes to the correct control page: `type='light'` → Light page, `type='fan'` → Fan page

---

## How to Add a New Page

1. Create `src/pages/YourPage.tsx`
2. Add a route in `App.tsx`:
   ```tsx
   import YourPage from './pages/YourPage';
   // inside <Routes>:
   <Route path="/your-page" element={<YourPage />} />
   ```
3. Add a nav link in `Sidebar.tsx` or `BottomNav.tsx` if needed

---

## TypeScript Tips for This Project

- All device/feature types are in `src/api/types.ts` — check there before creating new interfaces
- Use `useSelector((s: RootState) => s.deviceApi.devices)` to read from the store
- Use `useDispatch<AppDispatch>()` and then `dispatch(fetchDevices())` to trigger actions
- The `RootState` and `AppDispatch` types are exported from `store/store.ts`
