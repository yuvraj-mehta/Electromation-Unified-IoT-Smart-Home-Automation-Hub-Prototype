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
- `CloudSettings.tsx`, `SubscriptionSettings.tsx`, `SecuritySettings.tsx` — amber 🚧 banners indicating Phase 3 dependency.

**Docs updated:**
- `electromation-dashboard/README.md` — full wiring status table + design system rules
- `electromation-server/README.md` — complete API reference

#### Key decisions
- **Primary email read-only** in ProfileDetails — it's the JWT login identity; changing it would require server-side email verification flow.
- **Picture upload picker deferred** — the server endpoint exists (`PATCH /me/picture`) but the UI needs a file input + cropper; queued as Phase 3.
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
- `store.ts` — Root store updated. Legacy `app` slice kept active (still serves notifications + statistics until Phase 3 synchronization)

**Pages wired:**
- `Login.tsx` — Replaced `handleLogin` mock logic with `dispatch(loginThunk(...))`. Real server error messages propagate to the shake + alert UI. Removed the test-user Hint chip.
- `Signup.tsx` — Added full field state (`firstname`, `lastname`, `email`, `password`, `confirm`). Password match + length validation runs client-side before `signupThunk`.
- `Home.tsx` — Reads `auth.user` for name/initials/avatar. Reads `deviceApi.devices` + `rooms.rooms` (dynamic tabs from server). Power toggle on card calls `setFeatureValue`. Loading spinner while `loading = true`. "Add Device" CTA on empty room.
- `App.tsx` — `isAuthenticated` now from `auth` slice. `useEffect` on mount: connect WS + `fetchDevices` + `fetchRooms` if already logged in. Second `useEffect` attaches `DEVICE_STATE_CHANGED` listener → `wsUpdateDevice`.

**Components wired:**
- `PowerSwitchCard.tsx` — Reads `power` feature from `deviceApi.devices[deviceId]`. Toggle dispatches `setFeatureValue({ value: 'ON' | 'OFF' })`. Disabled state when no power feature.
- `BrightnessDial.tsx` — Reads `brightness` feature. Drag dispatches `setFeatureValue({ value: 0-100 })`. Falls back to 75% if no feature.

**Device pages:**
- `Light.tsx` — Power (`PowerSwitchCard`) ✅, Brightness (`BrightnessDial`) ✅, Scene presets ✅ (dispatches brightness via `setFeatureValue`), Color section (`ColorPickerCard`) fully wired for Phase 2 baseline.
- `DeviceRouter.tsx` — Reads from `deviceApi` store (not legacy `app` store). Routes `light` → `Light`, all others → `DevicePlaceholder`
- `DevicePlaceholder.tsx` — Shows device type + "Phase 3 Ready" with full roadmap badge (Fan · TV · Lock · Curtains · Router · Sprinkler · CCTV · Switches)

**Infrastructure:**
- `.env` added with `VITE_API_URL` + `VITE_WS_URL`

#### Key decisions
- **Dual-store approach:** The legacy `app` slice (notifications, statistics) is *not* deleted — keeping it avoids regression on those UI sections until Phase 3 server endpoints exist. The new `auth` + `deviceApi` + `rooms` slices live alongside it.
- **No React Query / SWR:** Kept Redux Toolkit async thunks to stay consistent with the existing architecture.
- **Token storage in localStorage:** Standardized for Phase 1 & 2 (local network hub). Hardened with short-lived (15m) access tokens and rotate-on-refresh logic. HttpOnly cookie support remains in the pro-operations backlog for cross-domain deployments.
- **Atomic Shutdown Enabled**: Added process listeners to prevent DB corruption during server restarts.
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
# Commit History — feat/express-backend

> Documenting every commit: what was done, why, and key decisions.

---

## 2026-04-07

### REFACTOR-001 — `refactor: remove MATTER_SIMULATE mode from matter-server entirely`
- **Hash:** `460f098`
- **Files:** 2 files changed, 13 insertions(+), 41 deletions(-)
- **Branch:** `feat/express-backend`
- **What:** Stripped all `MATTER_SIMULATE` conditional branches from `matterController.js`:
  - `initMatter` — always starts the real Matter CommissioningController stack
  - `commissionDevice` — always uses real BLE/IP commissioning via `ManualPairingCodeCodec`
  - `setPower` — always sends real `OnOff` cluster command
  - `setBrightness` — always sends real `LevelControl.moveToLevel` command
  - `setColor` — always sends real `ColorControl.moveToHueAndSaturation` command
  - `server.js` — removed SIMULATE startup warning log
  - `.env` — removed `MATTER_SIMULATE=false` line
- **Why:** The simulation shortcut was a development scaffold. The matter-server is production-ready with real hardware. Keeping simulation paths creates dead code and false test confidence.

---

### WIRE-003 — `feat: wire Matter commissioning to AddDevice step 3`
- **Hash:** `f270358`
- **Files:** 6 files changed, 378 insertions(+), 63 deletions(-)
- **Branch:** `feat/express-backend`
- **What:** `POST /api/v1/matter/commission` is now consumed by the React dashboard.
  - `AddDevice.tsx` step 3 replaced the fake spinner with a real 11-digit pairing code input
  - Calls `matterApi.commission({ pairingCode, name, type })` on submit
  - On success: stores `nodeId`, shows green success screen, advances to step 4
  - On error: shows actionable error message (offline hub vs bad pairing code)
  - Step 4 `createDevice` call now includes `matter_node_id` → device is linked to physical Matter node
  - New file: `src/api/matter.api.ts` — client module for all 4 Matter proxy endpoints

---

### WIRE-002 — `feat: wire Phase 1 server endpoints to React UI`
- **Hash:** `adae14b`
- **Files:** 19 files changed, 958 insertions, 842 deletions
- **Branch:** `feat/express-backend`
- **What:** Wired all implemented server endpoints to the React dashboard UI pages:
  - **Login/Signup** — replaced TEST_USER hardcode + fake auth bypass with `loginThunk`/`signupThunk`
  - **Logout** — replaced `setAuthentication(false)` with `logoutThunk` (revokes session on server, clears JWT)
  - **ProfileLayout + Settings** — real user name/initials/avatar from `GET /me`, live device count from `deviceApi`
  - **ProfileDetails** — pre-fill from `auth.user`, save via `PATCH /me`, dispatches `setUser`
  - **ChangePassword** — `PATCH /me/password` with real server error propagation
  - **SecondaryEmails** — full `GET/POST/DELETE /me/emails` CRUD with per-action loading states
  - **RoomManager** — reads `state.rooms.rooms` + device counts from `state.deviceApi.devices`
  - **AddRoom** — dispatches `createRoom` thunk → `POST /rooms`
  - **AddDevice** — step 4 dispatches `createDevice` thunk → `POST /devices`, navigates to new device page
  - **deviceApiSlice** — added `createDevice` async thunk + `fulfilled` extraReducer
  - **Future-update banners** — amber banners on CloudSettings, SubscriptionSettings, SecuritySettings
  - **Docs** — `electromation-server/README.md` expanded to full API reference; `electromation-dashboard/README.md` has full wiring status table

---

### FIX-003 — `fix: address all 20 audit findings from code review`
- **Hash:** `cfe7d3a`
- **Files:** 14 files changed, 2441 insertions, 308 deletions
- **What:** Full code audit sweep applying all 20 findings:
  - **BUG-1** `jwt.js` — secret now read lazily inside each fn (was captured at module load time, undefined with ESM hoisting)
  - **BUG-2** `gateway.js` — added `path: '/ws'` to WebSocketServer (was accepting connections on any path)
  - **BUG-3** `user.service.js` — old profile picture deleted from disk when replaced
  - **BUG-4** All 4 services — `db.prepare()` calls hoisted to module-level constants (was re-compiling SQL every request)
  - **DESIGN-1** `device.service.js` — device + features insert wrapped in one DB transaction
  - **DESIGN-3** `auth.service/controller.js` — `user_agent` captured on login/signup and stored in sessions table
  - **DESIGN-4** `device.service.js` + `server.js` — `resetAllDevicesOffline()` called on boot
  - **DESIGN-5** `server.js` — JSON parse error handler added before global middleware
  - **DESIGN-6** `nodemon.json` added — watches `src/` only, ignores `data/` and `uploads/`
  - **LOGIC-1** Dead `callMatterServer()` function removed
  - **LOGIC-2** Unused `uuidv4` import removed from `user.service.js`
  - **LOGIC-3** Matter endpoint URLs verified against `actionRoutes.js` — confirmed correct
  - **LOGIC-4** All `JSON.parse(secondary_emails)` calls guarded with try/catch
  - **LOGIC-5** Power command skips Matter call if device already in desired state
  - **QUALITY-1** JSON body limit: 10mb → 100kb
  - **QUALITY-4** `safeUser()` extracted to `utils/safeUser.js` (was duplicated in 2 files)
  - **QUALITY-5** `UPLOADS_DIR` centralised in `config/paths.js` (was in 3 different files)
- **New files:** `src/utils/safeUser.js`, `src/config/paths.js`, `nodemon.json`

---

### BUILD-002 — `feat: scaffold electromation-server Phase 1 complete`
- **Hash:** `54bf192`
- **Files:** 29 files changed, 1980 insertions
- **What:** Built the entire Phase 1 server from scratch:
  - SQLite DB + schema (users, sessions, rooms, devices, device_features)
  - Auth service (signup, login, JWT token pair, refresh, logout)
  - User service (profile CRUD, password change, profile picture to disk, secondary emails)
  - Room service (full CRUD + devices-in-room)
  - Device service (CRUD + **device_features model** + Matter proxy commands)
  - WebSocket gateway (JWT auth, broadcast, ping/pong)
  - All middlewares (auth, error, multer upload)
  - All controllers + routes wired to Express
  - Matter proxy routes (forwards to matter-server on :5001, untouched)
  - README with full API reference
- **Key decisions:**
  - Port 5002 to avoid conflict with matter-server on 5001
  - `device_features` table replaces the old flat `device_states` — each feature (power, brightness, color) is its own row with min/max/unit/matter_cluster
  - Feature-value endpoint `POST /devices/:id/features/:featureId/value` is the universal control path
  - Phase 1 supports **light** type only (3 features: power, brightness, color)
  - Profile pictures saved to disk in `uploads/` folder, served via `/uploads/` static route
  - `fetch()` used natively (Node 18+) for matter-server proxy calls

---

### INIT-001 — `chore: create server-docs folder and system design`
- **Branch:** `feat/express-backend` (created from `main`)
- **Files:** `server-docs/design/system-design.md`, `server-docs/plans/phase-1-plan.md`, `server-docs/tasks/tasks.md`, `server-docs/commits/commit-history.md`
- **What:** Created the `feat/express-backend` branch. Analyzed the entire codebase — React dashboard, React Native app, matter-server, and gladys-server — and produced the backend system design document.
- **Key decisions:**
  - New server will be called `electromation-server/` and live alongside other folders in the monorepo.
  - Auth uses JWT (access + refresh token pair), inspired by Gladys Assistant's session model.
  - SQLite for local persistence (everything in one file, portable for a home hub).
  - DuckDB for analytics/telemetry (columnar, fast aggregates).
  - Matter SDK code migrated from `matter-server/` into the new server.
  - WebSocket gateway unified (not a separate file).
  - 8 open questions sent to Yuvraj for input before implementation.
