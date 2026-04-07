# Commit History — Electromation Dashboard (feat/express-backend)

> Documenting every frontend commit: what was done, why, and key decisions.

---

## 2026-04-07

### WIRE-003 — `feat: wire Matter commissioning to AddDevice step 3`
- **Hash:** `f270358`
- **Files:** 6 files changed, 378 insertions(+), 63 deletions(-)
- **Branch:** `feat/express-backend`

#### What was done

**`src/api/matter.api.ts`** — New API module:
- `matterApi.commission({ pairingCode, name, type })` → `POST /matter/commission`
- `matterApi.getNodes()` → `GET /matter/devices`
- `matterApi.getNodeStatus(nodeId)` → `GET /matter/devices/:nodeId/status`
- `matterApi.decommission(nodeId)` → `DELETE /matter/devices/:nodeId`
- `MatterNode` + `CommissionResponse` + `CommissionRequest` TypeScript interfaces added

**`AddDevice.tsx`** step 3 — Real commissioning:
- Replaced the fake "connecting" spinner with a proper pairing code input field
- Input: 11-digit pairing code (numeric only, formatted inline), 8-digit minimum enforced
- Info banner: tells user where to find the pairing code (box label / device sticker)
- Commission button calls `matterApi.commission()` with 15–30s spinner + status messaging
- **Success state:** `nodeId` displayed with green checkmark, "Continue to Configuration" button revealed
- **Error states:** Matter server offline → friendly message; wrong code → specific error from server
- Step 4 passes `matter_node_id` to `createDevice` thunk → device record linked to physical Matter node
- Progress dots indicator (4 steps) shown in header area
- `matter_node_id` badge shown on step 4 confirming the device is commissioned

#### Key decisions
- **8-digit minimum** (not 11) — some pairing codes are shorter; server validates exact format
- **Method-agnostic** — all pairing methods (BLE, WiFi, LAN, QR, Manual) lead to the same pairing code input because the Matter protocol uses a unified code regardless of transport
- **No polling** — commission is a synchronous call on the server side (blocks until matter-server responds), so there's no need for client-side polling

---

### WIRE-002 — `feat: wire Phase 1 server endpoints to React UI`
- **Hash:** `adae14b`
- **Files:** 19 files changed, 958 insertions, 842 deletions
- **Branch:** `feat/express-backend`

#### What was done

**Auth pages:**
- `Login.tsx` — `loginThunk` replaces hardcoded `TEST_USER`. Server errors displayed via animated banner. Hint chip removed.
- `Signup.tsx` — `signupThunk` with `firstname`/`lastname` split. Client-side password-match + length validation before dispatch.
- `ProfileIndex.tsx` + `Settings.tsx` — `logoutThunk` POSTs to `/auth/logout` (revokes session + clears JWT) instead of `setAuthentication(false)`.

**Profile pages:**
- `ProfileLayout.tsx` — Real `firstname` from `auth.user`, device count from `isPowerOn(deviceApi.devices)`, avatar from `GET /me/picture` with initials fallback.
- `Settings.tsx` — Same real avatar + device count. Removed hardcoded ui-avatars URL.
- `ProfileDetails.tsx` — Pre-fills from `auth.user` via `useEffect`. Saves via `PATCH /me`. Dispatches `setUser` to keep store in sync. Primary email read-only.
- `ChangePassword.tsx` — Calls `PATCH /me/password`. Real server error shown if current password is wrong.
- `SecondaryEmails.tsx` — Fetches on mount (`GET /me/emails`). Add via `POST /me/emails`. Remove via `DELETE /me/emails/:email`. Per-button loading states.

**Room + Device add flows:**
- `RoomManager.tsx` — Reads `state.rooms.rooms` + device count computed by filtering `state.deviceApi.devices` by `room_id`.
- `AddRoom.tsx` — Dispatches `createRoom` thunk → `POST /rooms`. Navigates back on success.
- `AddDevice.tsx` step 4 — Dispatches `createDevice` thunk → `POST /devices`. Navigates to `/device/:newId` on success. Room list from `state.rooms.rooms`.
- `deviceApiSlice.ts` — Added `createDevice` async thunk + `fulfilled` extraReducer (upserts into `state.devices`).

**Future-update banners:**
- `CloudSettings.tsx`, `SubscriptionSettings.tsx`, `SecuritySettings.tsx` — amber 🚧 banners indicating Phase 2 dependency.

**Docs updated:**
- `electromation-dashboard/README.md` — full wiring status table + design system rules
- `electromation-server/README.md` — complete API reference

#### Key decisions
- **Primary email read-only** in ProfileDetails — it's the JWT login identity; changing it would require server-side email verification flow.
- **Picture upload picker deferred** — the server endpoint exists (`PATCH /me/picture`) but the UI needs a file input + cropper; queued as Phase 2.
- **Security settings page** — left with a "Future Update" banner instead of wiring `/auth/sessions` because the UI for session management (list + revoke) is not yet designed.

---

### WIRE-001 — `feat: wire electromation-dashboard to electromation-server API`
- **Hash:** `bb39451`
- **Files:** 88 files changed, 11,775 insertions, 382 deletions
- **Branch:** `feat/express-backend`

#### What was done
**Pre-wire snapshot:**
- `electromation-dashboard-backup/` — full snapshot of pre-wire dashboard (no `node_modules`)
  committed so the original mock-data code is always recoverable

**New API layer (`src/api/`):**
- `client.ts` — Central `fetch` wrapper with Bearer token injection, automatic silent token refresh on 401 (using `POST /auth/token`), and typed `ApiError` class
- `types.ts` — Full TypeScript type definitions (Device, DeviceFeature, Room, AuthUser, AuthResponse, Session, WsEvent, helper fns `getFeature`, `isPowerOn`)
- `auth.api.ts` — wrapper for all `/auth/*` endpoints
- `user.api.ts` — wrapper for all `/me/*` endpoints, including multipart picture upload
- `room.api.ts` — wrapper for all `/rooms/*` endpoints
- `device.api.ts` — wrapper for all `/devices/*` endpoints + `setFeature()`
- `websocket.ts` — Singleton `ElecWsClient` with auto-reconnect (3s backoff), listener pattern, `DEVICE_STATE_CHANGED` dispatch

**New Redux slices:**
- `authSlice.ts` — `loginThunk` / `signupThunk` / `logoutThunk` with `pending/fulfilled/rejected` states. Replaces the hardcoded `TEST_USER` and the `setAuthentication(true)` bypass. Tokens written to `localStorage` via `tokenStore`.
- `deviceApiSlice.ts` — `fetchDevices` (GET all), `setFeatureValue` (POST feature value), `wsUpdateDevice` (WS push). Devices stored as `Record<id, Device>` for O(1) lookup.
- `roomSlice.ts` — `fetchRooms`, `createRoom`, `updateRoom`, `deleteRoom`
- `store.ts` — Root store updated. Legacy `app` slice kept active (still serves notifications + statistics until Phase 2)

**Pages wired:**
- `Login.tsx` — Replaced `handleLogin` mock logic with `dispatch(loginThunk(...))`. Real server error messages propagate to the shake + alert UI. Removed the test-user Hint chip.
- `Signup.tsx` — Added full field state (`firstname`, `lastname`, `email`, `password`, `confirm`). Password match + length validation runs client-side before `signupThunk`.
- `Home.tsx` — Reads `auth.user` for name/initials/avatar. Reads `deviceApi.devices` + `rooms.rooms` (dynamic tabs from server). Power toggle on card calls `setFeatureValue`. Loading spinner while `loading = true`. "Add Device" CTA on empty room.
- `App.tsx` — `isAuthenticated` now from `auth` slice. `useEffect` on mount: connect WS + `fetchDevices` + `fetchRooms` if already logged in. Second `useEffect` attaches `DEVICE_STATE_CHANGED` listener → `wsUpdateDevice`.

**Components wired:**
- `PowerSwitchCard.tsx` — Reads `power` feature from `deviceApi.devices[deviceId]`. Toggle dispatches `setFeatureValue({ value: 'ON' | 'OFF' })`. Disabled state when no power feature.
- `BrightnessDial.tsx` — Reads `brightness` feature. Drag dispatches `setFeatureValue({ value: 0-100 })`. Falls back to 75% if no feature.

**Device pages:**
- `Light.tsx` — Power (`PowerSwitchCard`) ✅, Brightness (`BrightnessDial`) ✅, Scene presets ✅ (dispatches brightness via `setFeatureValue`), Color section stubbed out with Phase 2 badge
- `DeviceRouter.tsx` — Reads from `deviceApi` store (not legacy `app` store). Routes `light` → `Light`, all others → `DevicePlaceholder`
- `DevicePlaceholder.tsx` — Shows device type + "Coming in Phase 2" with full roadmap badge (Fan · TV · Lock · Curtains · Router · Sprinkler · CCTV · Switches)

**Infrastructure:**
- `.env` added with `VITE_API_URL` + `VITE_WS_URL`

#### Key decisions
- **Dual-store approach:** The legacy `app` slice (notifications, statistics) is *not* deleted — keeping it avoids regression on those UI sections until Phase 2 server endpoints exist. The new `auth` + `deviceApi` + `rooms` slices live alongside it.
- **No React Query / SWR:** Kept Redux Toolkit async thunks to stay consistent with the existing architecture.
- **Token storage in localStorage:** Acceptable for Phase 1 (single-user, local network hub). Will add HttpOnly cookie option in Phase 2 security hardening.
- **Auto-refresh logic in client.ts:** Single `isRefreshing` flag prevents parallel refresh race conditions.
- **WS listener in App.tsx:** Centralised so the entire app benefits from real-time updates regardless of which page is active.

---

### BACKUP-001 — Initial state (pre-wire)

The entire pre-wire codebase lives in:
- `electromation-dashboard-backup/` — committed at the same time as WIRE-001

All mock behaviour in the backup:
- Auth: hardcoded `TEST_USER = { email: 'yuvraj@electromation.com', password: 'admin123' }` in `Login.tsx`
- Devices: 14 static device objects hardcoded in `deviceSlice.ts` `initialState`
- Rooms: `ROOMS` array hardcoded in `Home.tsx`
- Power toggle: local Redux mutation only (no API call)
- Notifications: 8 mock items hardcoded in `deviceSlice.ts`
- Statistics: `[40, 60, 100, 45, 75, 30, 60, 40]` random array
