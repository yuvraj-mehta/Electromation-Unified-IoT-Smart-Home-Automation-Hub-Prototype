# Electromation Dashboard — Phase 2 Integration Plan

> **Status:** P0 + P1 complete ✅ (commit `adae14b`) — P2–P7 planned
> **Prerequisites:** Phase 2 server endpoints must be live for P4–P5

---

## Overview

Phase 2 will complete the full API wiring started in Phase 1. The API client modules (`src/api/`) are already scaffolded — Phase 2 is primarily about **wiring the remaining UI pages** to those endpoints and building new UI components.

---

## Priority Order

### P0 — Profile pages ✔ DONE (commit `adae14b`)
All `userApi` calls in UI are now live.

- [x] **`ProfileDetails.tsx`** — Wire firstname/lastname to `PATCH /me`
- [x] **`ChangePassword.tsx`** — Wire to `PATCH /me/password`
- [x] **`SecondaryEmails.tsx`** — Wire to `GET/POST/DELETE /me/emails`
- [x] **`ProfileLayout.tsx`** — Real name, avatar, device count
- [x] **`Settings.tsx`** — Real avatar, device count, logoutThunk
- [ ] **Profile picture upload UI** — File input + `userApi.uploadPicture(file)` → `PATCH /me/picture` (server endpoint exists)
- [ ] **`SecuritySettings.tsx`** — List sessions via `GET /auth/sessions`, revoke via `DELETE /auth/sessions/:id` (UI design needed)

### P1 — Add Device / Room flows ✔ DONE (commit `adae14b`)

- [x] **`AddDevice.tsx`** — `POST /devices` with type, name, room_id on step 4
- [x] **`AddRoom.tsx`** — `POST /rooms` via `createRoom` thunk
- [x] **`RoomManager.tsx`** — Reads rooms from `roomSlice`, device counts from `deviceApiSlice`
- [ ] **Room edit/delete** — `PATCH/DELETE /rooms/:id` (UI swipe actions not yet built)

### P2 — New device types (requires Phase 2 server types)
Each page needs:
- Feature detection from `device.features[]`
- One or more UI controls wired to `setFeatureValue`

| Device | Features | UI needed |
|---|---|---|
| Fan | power, speed (0-100) | PowerSwitchCard + SpeedDial |
| TV | power, volume | PowerSwitchCard + VolumeSlider |
| Lock | locked (true/false) | Lock toggle button |
| Curtains | position (0-100), auto_mode | PositionSlider + AutoModeToggle |
| Router | status (read-only) | Status badge only |
| Sprinkler | power, auto_mode | PowerSwitchCard + AutoModeToggle |
| CCTV | power, recording | PowerSwitchCard + RecordBadge |
| Switches | child switches list | ChildSwitchList |

### P3 — Light color picker
Server already supports `color` feature (`#rrggbb`). Need:
- A `ColorPicker.tsx` component (wheel or swatches)
- Wire to `setFeatureValue({ value: '#rrggbb' })`
- Remove "Phase 2" badge from `Light.tsx`

### P4 — Notifications from server
- Replace mock `notifications[]` in `deviceSlice` with server events
- Add `GET /notifications` polling OR WebSocket `NOTIFICATION_RECEIVED` event
- Wire `Notifications.tsx` to real data

### P5 — Statistics
- Replace random stats mock with `GET /statistics` endpoint data
- Wire `Statistics.tsx` to real chart data (consider recharts or chart.js)

### P6 — Matter commissioning UI
- Add pairing code input to `AddDevice.tsx`
- Call `POST /api/v1/matter/commission` with pairing code
- Poll `GET /api/v1/matter/status` for commission result
- On success, pre-fill `matter_node_id` in device creation

### P7 — UX polish
- Loading skeletons for device grid (while `deviceApi.loading = true`)
- Toast system for API errors and success messages
- Offline mode banner when WebSocket disconnects
- Optimistic UI for power toggle (update local state before server confirms)
- Pull-to-refresh on Home page (mobile)

---

## Files to Create (New)

| File | Purpose |
|---|---|
| `src/components/ColorPicker.tsx` | Color wheel / swatch picker for Light |
| `src/components/SpeedDial.tsx` | Speed control dial (reuse BrightnessDial logic) |
| `src/components/VolumeSlider.tsx` | Volume bar for TV |
| `src/components/ChildSwitchList.tsx` | Per-switch toggle list for Switches device |
| `src/components/Toast.tsx` + `useToast.ts` | Global toast system |
| `src/components/SkeletonCard.tsx` | Loading skeleton for device cards |
| `src/hooks/useDeviceFeature.ts` | Custom hook: `(deviceId, featureType) => { value, setValue }` |
