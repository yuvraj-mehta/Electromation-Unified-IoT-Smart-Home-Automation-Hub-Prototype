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
