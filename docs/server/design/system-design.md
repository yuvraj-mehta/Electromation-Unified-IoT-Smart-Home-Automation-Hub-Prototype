# Electromation Hub — Backend System Design
**Branch:** `feat/express-backend`  
**Version:** 1.1 (Updated after user review)  
**Date:** 2026-04-07  
**Inspired by:** Gladys Assistant  

---

## 1. Executive Overview

The Electromation backend is a **Node.js / Express** server that acts as the central intelligence for the home automation hub. It:

- Bridges the React dashboard (and React Native app) to real Matter-protocol devices via the existing `matter-server` logic.
- Persists all application state (users, rooms, devices, scenes, notifications) in **SQLite** (local) and optionally syncs analytics to **PostgreSQL** (cloud).
- Pushes live device-state changes to all connected clients over **WebSocket**.
- Handles authentication via **JWT** (access + refresh token pair, inspired by Gladys).
- Provides a clean REST API that the frontend can consume directly, replacing the current in-memory Redux mock data with real backend calls.

---

## 1b. Decisions Made (User Q&A)

| Question | Decision |
|---|---|
| Multi-user | Single user first, multi-user in later phase |
| Architecture | New `electromation-server/` beside `matter-server/` (matter-server untouched) |
| Cloud PostgreSQL | Phase-2 |
| Scene triggers | Phase-2 |
| Notifications | Phase-2 |
| Profile picture | Save files to disk (`/uploads/`) |
| Statistics | Phase-2 |
| Security hardening | Later phases |
| Phase-1 device scope | **Bulbs only** (power, brightness, color) |

---

## 2. High-Level Architecture

```
┌────────────────────────────────────────────────────────────────────┐
│                      Client Layer                                  │
│   React Dashboard (Vite)  │  React Native App (Expo)              │
│   HTTP (fetch/axios)      │  WebSocket (ws://)                    │
└──────────────────┬────────────────────────────────────────────────┘
                   │ REST + WS
┌──────────────────▼────────────────────────────────────────────────┐
│                   Express Server  (Port 5001)                      │
│                                                                    │
│  ┌─────────────┐  ┌──────────────┐  ┌───────────────────────────┐ │
│  │  Auth /     │  │  REST API    │  │   WebSocket Gateway       │ │
│  │  Session    │  │  Routers     │  │   (ws library)            │ │
│  │  Middleware │  │              │  │                           │ │
│  └─────────────┘  └──────────────┘  └────────────┬──────────────┘ │
│                                                   │                │
│  ┌────────────────────────────────────────────────▼──────────────┐ │
│  │                   Service Layer                                │ │
│  │  UserService  │  DeviceService  │  RoomService  │ SceneService│ │
│  │  NotifService │  StatsService   │  AuthService  │ HubService  │ │
│  └────────────────────────────────────────────────┬──────────────┘ │
│                                                   │                │
│  ┌────────────────────────────────────────────────▼──────────────┐ │
│  │               Matter Bridge (matterController.js)             │ │
│  │  CommissioningController │ State Listeners │ setPower/Color   │ │
│  └────────────────────────────────────────────────┬──────────────┘ │
│                                                   │                │
│  ┌────────────────────────────────────────────────▼──────────────┐ │
│  │                    Data Layer                                  │ │
│  │  SQLite (better-sqlite3)   │   DuckDB (telemetry/analytics)  │ │
│  │  ├── users                 │   └── telemetry                 │ │
│  │  ├── sessions              │                                 │ │
│  │  ├── rooms                 │                                 │ │
│  │  ├── devices               │  PostgreSQL (cloud sync)        │ │
│  │  ├── scenes                │  └── telemetry (optional)       │ │
│  │  ├── notifications         │                                 │ │
│  │  └── hub_variables         │                                 │ │
│  └────────────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────┘
                               │
              Matter Protocol  │  (BLE / IP / Thread)
                               │
┌──────────────────────────────▼────────────────────────────────────┐
│              Physical Matter Devices                               │
│  Lights │ Fans │ Locks │ Thermostats │ Curtains │ Sensors ...     │
└────────────────────────────────────────────────────────────────────┘
```

---

## 3. Project Structure (New Server)

```
electromation-server/
├── src/
│   ├── server.js                 # Entry point — Express + WS setup
│   ├── config/
│   │   ├── db.js                 # SQLite init + schema migrations
│   │   ├── env.js                # Validated env vars (dotenv + zod/joi)
│   │   └── logger.js             # Winston/pino logger
│   │
│   ├── api/
│   │   ├── routes/               # All Express routers
│   │   │   ├── auth.routes.js
│   │   │   ├── user.routes.js
│   │   │   ├── room.routes.js
│   │   │   ├── device.routes.js
│   │   │   ├── scene.routes.js
│   │   │   ├── notification.routes.js
│   │   │   ├── stats.routes.js
│   │   │   ├── hub.routes.js
│   │   │   └── matter.routes.js
│   │   │
│   │   ├── controllers/          # Request handlers (thin, call services)
│   │   │   ├── auth.controller.js
│   │   │   ├── user.controller.js
│   │   │   ├── room.controller.js
│   │   │   ├── device.controller.js
│   │   │   ├── scene.controller.js
│   │   │   ├── notification.controller.js
│   │   │   ├── stats.controller.js
│   │   │   ├── hub.controller.js
│   │   │   └── matter.controller.js
│   │   │
│   │   └── middlewares/
│   │       ├── auth.middleware.js     # JWT verify + attach req.user
│   │       ├── admin.middleware.js    # Role guard (admin only)
│   │       ├── rateLimit.middleware.js
│   │       ├── validate.middleware.js # Zod schema validation
│   │       └── error.middleware.js    # Global error handler
│   │
│   ├── services/                 # Business logic
│   │   ├── auth.service.js       # login, signup, token refresh, logout
│   │   ├── user.service.js       # CRUD, profile pic, password change
│   │   ├── room.service.js       # CRUD rooms + hierarchy
│   │   ├── device.service.js     # CRUD + link to Matter node
│   │   ├── scene.service.js      # Execute, schedule, CRUD scenes
│   │   ├── notification.service.js
│   │   ├── stats.service.js      # Energy, device usage analytics
│   │   ├── hub.service.js        # Hub info, system stats
│   │   ├── scheduler.service.js  # node-cron based job runner
│   │   └── cloudSync.service.js  # DuckDB → PostgreSQL sync
│   │
│   ├── matter/
│   │   ├── matterController.js   # (migrated from matter-server)
│   │   ├── deviceRegistry.js     # (migrated)
│   │   └── websocket.js          # WS broadcast helpers
│   │
│   ├── db/
│   │   ├── schema.js             # SQLite CREATE TABLE statements
│   │   ├── migrations/           # Versioned migration scripts
│   │   └── seeds/                # Dev seed data
│   │
│   ├── utils/
│   │   ├── errors.js             # Custom error classes
│   │   ├── jwt.js                # sign / verify helpers
│   │   ├── bcrypt.js             # hash/compare helpers
│   │   └── slugify.js            # for selectors
│   │
│   └── websocket/
│       ├── gateway.js             # WS server setup + client tracking
│       └── events.js              # Event type constants
│
├── data/                         # Runtime SQLite + DuckDB files (gitignored)
├── .env.example
├── .gitignore
└── package.json
```

---

---

## 3b. The Device Feature / Trait Model

> **This answers the question: "A bulb has power + brightness + color, a fan has power + speed — how is this handled on both sides?"**

### The Problem
Different device types have entirely different sets of controllable properties:
- **Bulb** → `power (ON/OFF)`, `brightness (0–100%)`, `color (hex)`, `color_temperature (2700K–6500K)`
- **Fan** → `power (ON/OFF)`, `speed (1–5)`
- **Lock** → `locked (true/false)`
- **Curtains** → `position (0–100%)`, `auto_mode (true/false)`
- **Thermostat** → `target_temp (16–30°C)`, `mode (heat/cool/auto)`
- **Sensor** → `temperature`, `humidity`, `occupancy` (read-only)

### The Solution — `device_features` Table

Each device row in `devices` is linked to N rows in `device_features`. Every feature row represents **one controllable or readable property** of that device:

```sql
device_features
  id            TEXT  -- UUID
  device_id     TEXT  -- FK → devices.id
  name          TEXT  -- "Brightness", "Power", "Color"
  category      TEXT  -- "light" | "fan" | "lock" | "cover" | "sensor" | "switch"
  type          TEXT  -- "power" | "brightness" | "color" | "color_temperature"
                      -- "speed" | "position" | "temperature" | "humidity"
                      -- "occupancy" | "locked" | "energy"
  min_value     REAL  -- 0
  max_value     REAL  -- 100 (for brightness), 360 (for color hue), etc.
  step          REAL  -- 1 (for speed 1–5), 0.1 (for temperature)
  unit          TEXT  -- "%" | "°C" | "K" | "W" | null
  read_only     INT   -- 1 = sensor data only (can't be commanded)
  current_value TEXT  -- stored as string ("ON"/"OFF", "75", "#ff5500")
  matter_cluster TEXT -- "OnOff" | "LevelControl" | "ColorControl" | ...
  last_updated  TEXT  -- ISO8601
```

**Example — Philips Hue bulb commissioned via Matter:**
```
device_features for device_id = "light-living-1"
│ category │ type                │ min  │ max   │ unit │ read_only │ matter_cluster  │
│ light    │ power               │ 0    │ 1     │ null │ 0         │ OnOff           │
│ light    │ brightness          │ 0    │ 100   │ %    │ 0         │ LevelControl    │
│ light    │ color               │ 0    │ 360   │ null │ 0         │ ColorControl    │
│ light    │ color_temperature   │ 2700 │ 6500  │ K    │ 0         │ ColorControl    │
```

**Example — Havells ceiling fan:**
```
device_features for device_id = "fan-dining-1"
│ category │ type     │ min │ max │ unit │ read_only │ matter_cluster │
│ fan      │ power    │ 0   │ 1   │ null │ 0         │ OnOff          │
│ fan      │ speed    │ 1   │ 5   │ null │ 0         │ LevelControl   │
```

**Example — Temperature+Humidity sensor:**
```
device_features for device_id = "sensor-bedroom-1"
│ category │ type        │ min   │ max  │ unit │ read_only │ matter_cluster             │
│ sensor   │ temperature │ -40   │ 85   │ °C   │ 1         │ TemperatureMeasurement     │
│ sensor   │ humidity    │ 0     │ 100  │ %    │ 1         │ RelativeHumidityMeasurement│
```

### How the Backend Handles It

1. **At commissioning** (`POST /matter/commission`): `matterController` reports which Matter clusters the device supports. `device.service.js` maps cluster → feature and auto-creates the `device_features` rows.
2. **Reading state** (`GET /devices/:id`): returns device + all its features with `current_value`.
3. **Sending a command** (`POST /devices/:id/features/:featureId/value`): the service looks up `matter_cluster` for that feature, calls the right Matter function (`setPower`, `setBrightness`, `setColor`, `setSpeed`...).
4. **Live updates**: Matter state-change listeners update the `current_value` in `device_features` and broadcast over WebSocket.

### How the Frontend Handles It

The React dashboard currently has **device-type-specific pages** (`Light.tsx`, `Fan.tsx`, `Lock.tsx`, etc.) — this is actually the right pattern. When a page opens for a device:

1. `GET /api/v1/devices/:id` returns device info + features array.
2. The `DeviceRouter.tsx` still routes by `device.type` → correct page component.
3. Each page component reads `device.features` and renders controls **conditionally**:
   - If feature `type === "brightness"` → render `<BrightnessDial>`
   - If feature `type === "color"` → render color picker
   - If feature `type === "power"` → render power toggle
   - If feature `read_only === true` → render sensor display, not control

This means future device types (thermostat, sensor, etc.) **don't require frontend code changes** for basic rendering — just add the device type to the router and implement its feature-driven UI.

### Phase 1 Feature Types (Bulbs Only)
| Type | Direction | Values | Matter Cluster |
|---|---|---|---|
| `power` | read+write | `"ON"` / `"OFF"` | OnOff |
| `brightness` | read+write | `0`–`100` (%) | LevelControl |
| `color` | read+write | hex string `"#rrggbb"` | ColorControl |

---

## 4. Database Schema (SQLite)

### 4.1 `users`
| Column | Type | Notes |
|---|---|---|
| id | TEXT PRIMARY KEY | UUID v4 |
| firstname | TEXT NOT NULL | |
| lastname | TEXT | |
| email | TEXT UNIQUE NOT NULL | |
| password_hash | TEXT NOT NULL | bcrypt |
| role | TEXT | `admin` \| `member` \| `guest` |
| language | TEXT | `en` default |
| birthdate | TEXT | ISO8601 |
| profile_picture | TEXT | base64 or URL |
| secondary_emails | TEXT | JSON array |
| created_at | TEXT | ISO8601 |
| updated_at | TEXT | ISO8601 |

### 4.2 `sessions`
| Column | Type | Notes |
|---|---|---|
| id | TEXT PRIMARY KEY | UUID |
| user_id | TEXT | FK → users.id |
| refresh_token_hash | TEXT | bcrypt hashed |
| scope | TEXT | JSON array |
| user_agent | TEXT | |
| expires_at | TEXT | ISO8601 |
| created_at | TEXT | |
| revoked | INTEGER | 0/1 |

### 4.3 `rooms`
| Column | Type | Notes |
|---|---|---|
| id | TEXT PRIMARY KEY | UUID |
| name | TEXT NOT NULL | e.g. "Living Room" |
| icon | TEXT | lucide icon name |
| created_by | TEXT | FK → users.id |
| created_at | TEXT | |
| updated_at | TEXT | |

### 4.4 `devices`
| Column | Type | Notes |
|---|---|---|
| id | TEXT PRIMARY KEY | UUID (app-side ID) |
| matter_node_id | TEXT | Matter nodeId (from commissioning), nullable for manual |
| name | TEXT NOT NULL | user-given name |
| nickname | TEXT | optional display alias |
| type | TEXT | `light`,`fan`,`tv`,`lock`,`curtains`,`sprinkler`,`cctv`,`switches`,`router`,`thermostat`,`sensor` |
| brand | TEXT | |
| room_id | TEXT | FK → rooms.id |
| vendor_name | TEXT | from Matter BasicInfo |
| product_id | TEXT | |
| is_online | INTEGER | 0/1 |
| icon | TEXT | lucide icon name |
| created_at | TEXT | |
| updated_at | TEXT | |

### 4.5 `device_features` ← **NEW: replaces flat device_states**
| Column | Type | Notes |
|---|---|---|
| id | TEXT PRIMARY KEY | UUID |
| device_id | TEXT | FK → devices.id CASCADE |
| name | TEXT | human label, e.g. "Brightness" |
| category | TEXT | `light`/`fan`/`lock`/`cover`/`sensor`/`switch` |
| type | TEXT | `power`/`brightness`/`color`/`color_temperature`/`speed`/`position`/`temperature`/`humidity`/`occupancy`/`locked`/`energy` |
| min_value | REAL | 0 |
| max_value | REAL | 100 |
| step | REAL | 1 |
| unit | TEXT | `%` / `°C` / `K` / `W` / null |
| read_only | INTEGER | 0=command, 1=sensor |
| current_value | TEXT | stored as string |
| matter_cluster | TEXT | `OnOff` / `LevelControl` / `ColorControl` |
| last_updated | TEXT | ISO8601 |

### 4.6 `scenes`
| Column | Type | Notes |
|---|---|---|
| id | TEXT PRIMARY KEY | UUID |
| name | TEXT NOT NULL | |
| icon | TEXT | |
| actions | TEXT | JSON array of `{device_id, trait, value}` |
| triggers | TEXT | JSON — time/event triggers |
| is_active | INTEGER | |
| created_by | TEXT | FK → users.id |
| created_at | TEXT | |
| updated_at | TEXT | |

### 4.7 `notifications`
| Column | Type | Notes |
|---|---|---|
| id | TEXT PRIMARY KEY | UUID |
| user_id | TEXT | FK → users.id |
| title | TEXT | |
| description | TEXT | |
| icon | TEXT | |
| category | TEXT | `security`/`device`/`system`/`energy` |
| is_read | INTEGER | 0/1 |
| created_at | TEXT | |

### 4.8 `hub_variables`
| Column | Type | Notes |
|---|---|---|
| key | TEXT PRIMARY KEY | e.g. `hub_name` |
| value | TEXT | |
| service_name | TEXT | optional, for service-scope vars |
| user_id | TEXT | optional, for user-scope vars |

---

## 5. REST API Design

**Base URL:** `http://localhost:5001/api/v1`  
**Auth:** Bearer JWT token in `Authorization` header  

### 5.1 Auth / Session

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/setup` | No | Check if any user exists (onboarding gate) |
| POST | `/auth/signup` | No | Create first user |
| POST | `/auth/login` | No | Login → `{ access_token, refresh_token, user }` |
| POST | `/auth/token` | No | Exchange refresh_token → new access_token |
| POST | `/auth/logout` | Yes | Revoke current session |
| GET | `/auth/sessions` | Yes | List active sessions |
| DELETE | `/auth/sessions/:id` | Yes | Revoke specific session |

### 5.2 User / Profile

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/me` | Yes | Get own profile |
| PATCH | `/me` | Yes | Update own profile (firstname, language, etc.) |
| PATCH | `/me/password` | Yes | Change password |
| GET | `/me/picture` | Yes | Get profile picture |
| PATCH | `/me/picture` | Yes | Upload/update profile picture (base64) |
| GET | `/me/emails` | Yes | Get secondary emails |
| POST | `/me/emails` | Yes | Add secondary email |
| DELETE | `/me/emails/:email` | Yes | Remove secondary email |
| GET | `/users` | Yes+Admin | List all users |
| PATCH | `/users/:id` | Yes+Admin | Update any user |
| DELETE | `/users/:id` | Yes+Admin | Delete user |

### 5.3 Rooms

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/rooms` | Yes | List all rooms |
| POST | `/rooms` | Yes | Create room |
| GET | `/rooms/:id` | Yes | Get room details |
| PATCH | `/rooms/:id` | Yes | Update room (name, icon) |
| DELETE | `/rooms/:id` | Yes+Admin | Delete room |
| GET | `/rooms/:id/devices` | Yes | Devices in room |

### 5.4 Devices

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/devices` | Yes | List all devices (with state) |
| GET | `/devices?room_id=` | Yes | Filter by room |
| POST | `/devices` | Yes | Create/register device manually |
| GET | `/devices/:id` | Yes | Get device + state |
| PATCH | `/devices/:id` | Yes | Update device metadata (name, room, etc.) |
| DELETE | `/devices/:id` | Yes+Admin | Remove device |
| PATCH | `/devices/:id/state` | Yes | Update device state (power, brightness, etc.) — triggers Matter command |
| POST | `/devices/:id/power` | Yes | Toggle / explicit ON·OFF |
| POST | `/devices/:id/brightness` | Yes | Set brightness (0–100) |
| POST | `/devices/:id/color` | Yes | Set color (hex) |
| POST | `/devices/:id/value` | Yes | Set generic value (fan speed, curtain %) |

### 5.5 Matter Commissioning

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/matter/devices` | Yes | List commissioned Matter nodes |
| POST | `/matter/commission` | Yes | Commission new Matter device |
| DELETE | `/matter/devices/:nodeId` | Yes+Admin | Decommission node |
| GET | `/matter/devices/:nodeId/status` | Yes | Get raw Matter state |

### 5.6 Scenes

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/scenes` | Yes | List scenes |
| POST | `/scenes` | Yes | Create scene |
| GET | `/scenes/:id` | Yes | Get scene |
| PATCH | `/scenes/:id` | Yes | Update |
| DELETE | `/scenes/:id` | Yes | Delete |
| POST | `/scenes/:id/trigger` | Yes | Execute scene now |

### 5.7 Notifications

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/notifications` | Yes | List notifications (paginated) |
| GET | `/notifications?unread=true` | Yes | Unread only |
| PATCH | `/notifications/:id/read` | Yes | Mark read |
| POST | `/notifications/read-all` | Yes | Mark all read |
| DELETE | `/notifications/:id` | Yes | Delete one |
| DELETE | `/notifications` | Yes | Clear all |

### 5.8 Statistics / Analytics

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/stats/energy` | Yes | Energy usage over time |
| GET | `/stats/devices` | Yes | Device usage trends |
| GET | `/stats/telemetry?device_id=&from=&to=` | Yes | Raw telemetry query |

### 5.9 Hub / System

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/hub/info` | Yes | Hub name, version, uptime |
| GET | `/hub/variables` | Yes+Admin | List hub variables |
| POST | `/hub/variables` | Yes+Admin | Set variable |
| GET | `/ping` | No | Health check |

---

## 6. WebSocket Protocol

**Endpoint:** `ws://localhost:5001/ws`  
**Auth:** JWT token passed as query param `?token=<access_token>` on connect.

### Event Types (Server → Client)
```json
// Device state changed
{ "type": "DEVICE_STATE_CHANGED", "deviceId": "...", "state": { "power": "ON", "brightness": 80 } }

// New notification
{ "type": "NEW_NOTIFICATION", "notification": { ... } }

// Device online/offline
{ "type": "DEVICE_ONLINE",  "deviceId": "..." }
{ "type": "DEVICE_OFFLINE", "deviceId": "..." }

// Scene triggered
{ "type": "SCENE_TRIGGERED", "sceneId": "...", "name": "..." }
```

### Event Types (Client → Server)
```json
// Subscribe to specific device
{ "type": "SUBSCRIBE_DEVICE", "deviceId": "..." }

// Ping
{ "type": "PING" }
```

---

## 7. Authentication Flow

```
Client              Server
  │                    │
  │─── POST /auth/login ──────────────────►│
  │                    │ verify credential  │
  │◄── { access_token (15min), ────────────│
  │       refresh_token (365d), user }      │
  │                    │                    │
  │─── GET /devices  ──────────────────────►│
  │    Authorization: Bearer <access_token> │
  │◄── [{ device... }] ────────────────────│
  │                    │                    │
  │  (token expires)   │                    │
  │─── POST /auth/token ───────────────────►│
  │    { refresh_token }                    │
  │◄── { access_token (new) }──────────────│
  │                    │                    │
  │─── POST /auth/logout ──────────────────►│
  │◄── { success: true } ──────────────────│
```

**Token Strategy (Gladys-inspired):**
- Access token: short-lived (15 min), signed HS256 JWT, contains `{ userId, role, scope }`
- Refresh token: long-lived (365 days), stored as bcrypt hash in DB, single-use on rotation
- On WS connect, access token validated from query param

---

## 8. Matter Integration Strategy

The existing `matter-server` code will be **migrated directly** into the new backend under `src/matter/`. 

Key integration points:
1. `matterController.js` — Core Matter SDK bridge (commissioning, state sync, listeners)
2. `deviceRegistry.js` — SQLite persistence for Matter nodes (will be **merged** into the main `devices` + `device_states` tables)
3. `websocket.js` — State broadcast (will be unified into the WS gateway)

**Mapping: Matter node → App device**
- When `commissionDevice()` succeeds → create a `devices` row with `matter_node_id`
- State changes from Matter listeners → update `device_states` + broadcast WS event
- REST commands (`/devices/:id/power`) → lookup `matter_node_id` from `devices` → call `setPower()`

---

## 9. Scene Engine

Scenes are saved as JSON action lists:
```json
{
  "name": "Movie Night",
  "actions": [
    { "device_id": "light-living-1", "trait": "power", "value": "ON" },
    { "device_id": "light-living-1", "trait": "brightness", "value": 30 },
    { "device_id": "tv-living-1",    "trait": "power", "value": "ON" },
    { "device_id": "curtains-living-1", "trait": "value", "value": 80 }
  ],
  "triggers": [
    { "type": "time", "cron": "0 20 * * *" }
  ]
}
```

At startup, the `scheduler.service.js` reads all scenes with time triggers and registers them with `node-cron`.

---

## 10. Error Handling

Global error middleware categorizes errors:
- `AuthError` → 401
- `ForbiddenError` → 403
- `NotFoundError` → 404
- `ValidationError` → 400
- `ConflictError` → 409
- Uncaught → 500 (logged, generic message to client)

---

## 11. Environment Variables

```env
PORT=5001
NODE_ENV=development

# JWT
JWT_SECRET=<your-secret>
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=365d

# SQLite
SQLITE_PATH=./data/electromation.db

# Matter
MATTER_SIMULATE=false
MATTER_STORAGE_PATH=./data
WIFI_SSID=
WIFI_PASSWORD=

# Analytics (DuckDB)
DUCKDB_PATH=./data/analytics.duckdb

# Cloud Sync (optional)
PG_CLOUD_HOST=
PG_CLOUD_USER=
PG_CLOUD_PASSWORD=
PG_CLOUD_DB=
PG_CLOUD_PORT=5432
SYNC_INTERVAL_CRON=*/15 * * * *
```

---

## 12. Key Dependencies

| Package | Purpose |
|---|---|
| `express` | HTTP framework |
| `ws` | WebSocket server |
| `better-sqlite3` | Local SQLite DB |
| `duckdb` | Analytics/telemetry |
| `jsonwebtoken` | JWT sign/verify |
| `bcryptjs` | Password hashing |
| `zod` | Schema validation (request bodies) |
| `node-cron` | Scene scheduling |
| `morgan` | HTTP request logging |
| `cors` | CORS headers |
| `dotenv` | Environment loading |
| `uuid` | ID generation |
| `@matter/main` | Matter SDK |
| `@project-chip/matter.js` | Matter SDK controller |
| `pg` | Cloud PostgreSQL sync |
| `nodemon` | Dev hot-reload |

---

## 13. ~~Open Questions~~ — All Answered ✅

> The following items need your input before implementation begins:

1. **Authentication scope:** Should the backend support **multiple users** (household members) from day 1, or start single-user and add multi-user later? This affects the `users` + `sessions` table complexity.

2. **Existing matter-server:** Should the new backend **replace** the current `matter-server` entirely (i.e., everything under one `electromation-server` folder)? Or keep them as two separate processes and have the new backend call the matter-server's API as a microservice?

3. **Cloud PostgreSQL:** Is the cloud sync feature a must-have for the first version, or optional/phase-2?

4. **Scene scheduling:** Should scenes support **time-based triggers** (e.g., "turn off all lights at midnight") and **event-based triggers** (e.g., "when motion detected, turn on light") in v1?

5. **Notifications:** Should notifications be **server-generated** (e.g., device goes offline triggers a notification) in v1, or only user-driven (frontend sends notification data)?

6. **Profile picture:** Base64 stored in DB vs. file upload to disk? The dashboard UI shows an avatar — clarify how you'd like to handle this.

7. **Statistics page:** The UI shows a bar chart with 8 data points. Should these map to **real DuckDB telemetry**, or is a simple in-memory simulation sufficient for v1?

8. **Rate limiting & security hardening:** Should I include `helmet`, CORS whitelist, and rate limiting on auth endpoints from day 1?

---

## 14. Implementation Phases

### Phase 1 — Foundation
- Project scaffold (`electromation-server/`)
- SQLite schema + migrations
- Auth (signup, login, token refresh, logout)
- User / Profile CRUD
- Room CRUD

### Phase 2 — Device & Matter Core  
- Device CRUD (linked to Matter nodeId)
- Matter migration (from `matter-server`)
- Device-state REST endpoints → Matter commands
- WebSocket gateway + live state push

### Phase 3 — Features
- Scenes (CRUD + execute + scheduling)
- Notifications (server-generated + REST)
- Statistics (DuckDB telemetry queries)
- Hub info endpoint

### Phase 4 — Polish
- Cloud PostgreSQL sync
- Rate limiting, Helmet, input validation
- Error handling refinement
- API documentation (Swagger/OpenAPI)
- Seeds & dev tooling
