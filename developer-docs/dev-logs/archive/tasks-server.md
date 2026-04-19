# Electromation Server — Task Tracker (v1.3)

> Phase 1 complete. Updated 2026-04-07 (simulate mode removed — real Matter only).

## Phase 1 — Foundation + Light Control ✔ DONE (commit 312be80)

### Scaffold

- [x] Init `electromation-server/` (package.json, ESM)
- [x] Folder structure (api, services, db, utils, uploads)
- [x] .env + .env.example
- [x] config/db.js — SQLite init + schema
- [x] utils/errors.js — Custom error classes
- [x] utils/jwt.js
- [x] utils/bcrypt.js

### Auth

- [x] POST /api/v1/auth/signup
- [x] POST /api/v1/auth/login
- [x] POST /api/v1/auth/token (refresh)
- [x] POST /api/v1/auth/logout
- [x] auth.middleware.js

### User / Profile

- [x] GET /api/v1/me
- [x] PATCH /api/v1/me
- [x] PATCH /api/v1/me/password
- [x] PATCH /api/v1/me/picture (file upload to disk)
- [x] GET /api/v1/me/picture

### Rooms

- [x] GET /api/v1/rooms
- [x] POST /api/v1/rooms
- [x] GET /api/v1/rooms/:id
- [x] PATCH /api/v1/rooms/:id
- [x] DELETE /api/v1/rooms/:id
- [x] GET /api/v1/rooms/:id/devices

### Devices (Lights — Phase 1)

- [x] GET /api/v1/devices (with features)
- [x] POST /api/v1/devices
- [x] GET /api/v1/devices/:id (with features)
- [x] PATCH /api/v1/devices/:id (metadata)
- [x] DELETE /api/v1/devices/:id
- [x] POST /api/v1/devices/:id/features/:featureId/value
  - [x] power (ON/OFF)
  - [x] brightness (0–100)
  - [x] color (#hex)

### Matter Bridge (proxy to matter-server)

- [x] POST /api/v1/matter/commission
- [x] GET /api/v1/matter/devices
- [x] DELETE /api/v1/matter/devices/:nodeId
- [x] GET /api/v1/matter/devices/:nodeId/status (UI uses on-demand via status page)

> **Dashboard Integration (Matter — commit `2dc508b`):**
>
> - `POST /matter/commission` → `AddDevice.tsx` step 3 (real pairing code input + commissioning spinner)
> - `matter_node_id` returned by commission → passed to `POST /devices` on step 4
> - `src/api/matter.api.ts` created — `commission`, `getNodes`, `getNodeStatus`, `decommission`

### WebSocket

- [x] gateway.js — WS server + client registry
- [x] DEVICE_STATE_CHANGED event
- [x] Auth via ?token= query param

### System

- [x] GET /api/v1/ping
- [x] GET /api/v1/auth/setup (onboarding check)
- [x] GET /api/v1/auth/sessions
- [x] DELETE /api/v1/auth/sessions/:id
- [x] Global error middleware
- [x] multer setup for profile picture uploads
- [x] README.md (full API reference with dashboard wiring status table)

### Dashboard Integration (Phase 1)

> All endpoints below are now consumed by the React dashboard (`feat/express-backend` @ `cf7fff8`)

- [x] POST /auth/login → Login.tsx (loginThunk)
- [x] POST /auth/signup → Signup.tsx (signupThunk)
- [x] POST /auth/logout → ProfileIndex.tsx + Settings.tsx (logoutThunk)
- [x] GET /me → ProfileLayout.tsx, ProfileDetails.tsx, Settings.tsx
- [x] PATCH /me → ProfileDetails.tsx (save name)
- [x] PATCH /me/password → ChangePassword.tsx
- [x] GET /me/emails → SecondaryEmails.tsx (on mount)
- [x] POST /me/emails → SecondaryEmails.tsx (add)
- [x] DELETE /me/emails/:email → SecondaryEmails.tsx (remove)
- [x] GET /me/picture → ProfileLayout.tsx, Settings.tsx
- [x] GET /rooms → Home.tsx (tabs), RoomManager.tsx
- [x] POST /rooms → AddRoom.tsx (createRoom thunk)
- [x] GET /devices → Home.tsx (device grid)
- [x] POST /devices → AddDevice.tsx (createDevice thunk)
- [x] POST /devices/:id/features/:featureId/value → Home.tsx power toggle
- [x] WebSocket DEVICE_STATE_CHANGED → App.tsx (wsUpdateDevice)

---

## Phase 2 (Future)

- [ ] Multi-user support
- [ ] Scenes (CRUD + scheduling via node-cron)
- [ ] Notifications (server-generated)
- [ ] Statistics (DuckDB telemetry)
- [ ] Cloud PostgreSQL sync
- [ ] Fan device type (power, speed)
- [ ] Lock device type (locked/unlocked)
- [ ] Curtains device type (position, auto_mode)
- [ ] TV device type (power, volume)
- [ ] Sprinkler device type (power, auto_mode)
- [ ] CCTV device type (power, recording)
- [ ] Thermostat device type (target_temp, mode)
- [ ] Sensor device type (temperature, humidity — read-only)
- [ ] Security hardening (helmet, rate limiting, CORS whitelist)
- [ ] Swagger/OpenAPI documentation
