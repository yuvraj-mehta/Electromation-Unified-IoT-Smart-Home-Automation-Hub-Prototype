# Electromation Dashboard — Task Tracker

> **Branch:** `feat/express-backend`
> **Last Updated:** 2026-04-07 (post Matter commissioning wiring)
> **Phase 1 complete ✅ | Profile + Add-flow wiring complete ✅ | Matter commissioning wired ✅**

---

## Phase 1 — API Wiring ✔ DONE (commit `cf7fff8`)

### API Client Layer (`src/api/`)

- [x] `client.ts` — Central fetch wrapper with token injection + auto-refresh on 401
- [x] `types.ts` — TypeScript types mirroring all server response shapes
- [x] `auth.api.ts` — login, signup, logout, refresh, sessions
- [x] `user.api.ts` — /me profile, password, picture (upload + get URL), secondary emails
- [x] `room.api.ts` — rooms CRUD
- [x] `device.api.ts` — devices CRUD + `setFeature()` universal control
- [x] `websocket.ts` — Singleton WS client with auto-reconnect (3s backoff)

### Redux Store

- [x] `authSlice.ts` — `loginThunk`, `signupThunk`, `logoutThunk`, `clearError`
- [x] `deviceApiSlice.ts` — `fetchDevices`, `setFeatureValue`, `wsUpdateDevice`, `createDevice`
- [x] `roomSlice.ts` — `fetchRooms`, `createRoom`, `updateRoom`, `deleteRoom`
- [x] `store.ts` — Updated to include all new slices alongside legacy `app` slice

### Pages

- [x] `Login.tsx` — Wired to `loginThunk`, removed hardcoded `TEST_USER`, real error display
- [x] `Signup.tsx` — Wired to `signupThunk`, added real field state + validation
- [x] `Home.tsx` — Real devices/rooms from store, real power toggle via API, real user name/avatar
- [x] `App.tsx` — Uses `auth.isAuthenticated`, WS listener on mount, pre-loads data on login

### Components

- [x] `PowerSwitchCard.tsx` — Reads `power` feature from device, dispatches `setFeatureValue`
- [x] `BrightnessDial.tsx` — Reads `brightness` feature, dispatches `setFeatureValue` on drag

### Device Pages (Phase 1 — Light only)

- [x] `Light.tsx` — Power + brightness + scene presets all wired, color section marked Phase 2
- [x] `DeviceRouter.tsx` — Uses `deviceApi` store, routes `light` → Light, others → placeholder
- [x] `DevicePlaceholder.tsx` — Updated with Phase 2 roadmap banner and device type display

### Infrastructure

- [x] `.env` — `VITE_API_URL` + `VITE_WS_URL` added
- [x] `electromation-dashboard-backup/` — Pre-wire snapshot committed to git

---

## Phase 2 (Future Work)

### Light device enhancements

- [ ] Color picker UI component (server already supports `#rrggbb` feature)
- [ ] Scene presets that also set color temperature (warm/cool)

### New device type pages

- [ ] Fan page (`Fan.tsx`) — power + speed (requires Phase 2 server support)
- [ ] TV page (`TV.tsx`) — power + volume
- [ ] Lock page (`Lock.tsx`) — locked/unlocked
- [ ] Curtains page (`Curtains.tsx`) — position slider + auto mode
- [ ] Router page (`Router.tsx`) — status only (read-only)
- [ ] Sprinkler page (`Sprinkler.tsx`) — power + auto mode
- [ ] CCTV page (`CCTV.tsx`) — live feed + recording toggle
- [ ] Switches page (`Switches.tsx`) — child switch list

### Profile pages ✔ DONE (commit `6b1b730`)

- [x] `ProfileDetails.tsx` → `PATCH /api/v1/me` (firstname, lastname)
- [x] `ChangePassword.tsx` → `PATCH /api/v1/me/password`
- [ ] Profile picture upload → `PATCH /api/v1/me/picture` (upload picker UI pending)
- [x] `SecondaryEmails.tsx` → `GET/POST/DELETE /api/v1/me/emails`
- [x] `ProfileLayout.tsx` — real name + device count + avatar from auth slice
- [x] `Settings.tsx` — real avatar + device count + logoutThunk
- [x] `ProfileIndex.tsx` — logoutThunk replaces setAuthentication(false)
- [ ] `SecuritySettings.tsx` → `GET /api/v1/auth/sessions` + revoke (Phase 2 server feature)

### Auth pages ✔ DONE (commit `cf7fff8`)

- [x] `Login.tsx` — loginThunk, removed TEST_USER, error banner from Redux
- [x] `Signup.tsx` — signupThunk, firstname/lastname split, password match validation
- [x] `ProfileIndex.tsx` + `Settings.tsx` — logoutThunk (revokes server session)

### Add Device / Room flows ✔ DONE (commit `df754dc`)

- [x] `AddDevice.tsx` → `POST /api/v1/devices` + room selection from Redux rooms
- [x] `AddRoom.tsx` → `POST /api/v1/rooms`
- [x] `RoomManager.tsx` — reads roomSlice + device counts from deviceApiSlice
- [ ] Room edit/delete → `PATCH/DELETE /api/v1/rooms/:id` (UI not built)

### Notifications (Phase 2 server feature)

- [ ] Replace mock notifications in `deviceSlice` with server events
- [ ] Real-time push via WebSocket `NOTIFICATION_RECEIVED` event

### Statistics (Phase 2 server feature)

- [ ] Replace random `statistics[]` mock with real telemetry from `GET /api/v1/statistics`
- [ ] Wire statistics charts in `Statistics.tsx`

### Matter commissioning UI

- [ ] Add device flow: render QR/pairing code input
- [ ] `POST /api/v1/matter/commission` integration
- [ ] Commission status polling

### UX improvements

- [ ] Loading skeletons for device cards while `deviceApi.loading = true`
- [ ] Toast notifications for API errors
- [ ] Offline banner when WebSocket disconnected
- [ ] Optimistic updates on power toggle (don't wait for server roundtrip)
