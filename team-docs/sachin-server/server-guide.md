# Server Guide — `electromation-server`
> **Owner: Sachin Singh** — You own everything in this guide.
> The `matter/` subfolder is owned by **Yuvraj** — do not modify it.

## Folder Structure

```
electromation-server/
├── src/
│   ├── server.js              ← ENTRY POINT — start here
│   ├── config/
│   │   ├── db.js              ← Opens the SQLite database connection
│   │   └── paths.js           ← Shared file/folder paths (uploads dir, etc.)
│   ├── db/
│   │   └── schema.js          ← All 5 SQLite table definitions (CREATE TABLE IF NOT EXISTS)
│   ├── api/
│   │   ├── routes/            ← URL route definitions (what endpoint = what handler)
│   │   │   ├── auth.routes.js
│   │   │   ├── user.routes.js
│   │   │   ├── room.routes.js
│   │   │   ├── device.routes.js
│   │   │   ├── matter.routes.js
│   │   │   └── notification.routes.js
│   │   ├── controllers/       ← Request handlers (parse req, call service, send res)
│   │   └── middlewares/
│   │       ├── auth.middleware.js       ← Verifies JWT on every protected route
│   │       ├── readiness.middleware.js  ← Returns 503 if Matter SDK isn't ready yet
│   │       ├── upload.middleware.js     ← Handles profile picture file uploads (multer)
│   │       └── error.middleware.js      ← Global error handler (last middleware)
│   ├── services/              ← All business logic (database reads/writes)
│   │   ├── auth.service.js
│   │   ├── user.service.js
│   │   ├── device.service.js   ← Biggest file — handles all device + feature operations
│   │   ├── room.service.js
│   │   └── notification.service.js
│   ├── matter/
│   │   └── matterController.js ← ⚡ YUVRAJ ONLY — Matter SDK wrapper (do not edit)
│   ├── websocket/
│   │   └── gateway.js          ← WebSocket server + sendToUser() function
│   └── utils/                  ← Small helper utilities
├── data/
│   └── electromation.db        ← SQLite database (auto-created on first run)
├── uploads/                    ← Profile picture files stored here
├── .env                        ← Your secrets (PORT, JWT_SECRET, etc.)
└── package.json
```

---

## How a Request Flows Through the Server

```
Browser / Dashboard
        │
        │  HTTP POST /api/v1/auth/login
        ▼
server.js  (Express app — receives all requests)
        │
        │  routes to → auth.routes.js
        │
        ▼
auth.routes.js  (defines: POST /login → AuthController.login)
        │
        ▼
controllers/auth.controller.js  (parses body, calls service, sends response)
        │
        ▼
services/auth.service.js  (does the actual work: checks password, makes JWT)
        │
        ▼
data/electromation.db  (reads/writes via better-sqlite3)
        │
        ▼
returns { accessToken, refreshToken } back up the chain → browser
```

---

## The Database Schema (5 tables)

```
users
  id, firstname, lastname, email, password_hash, role,
  language, birthdate, profile_picture, secondary_emails,
  created_at, updated_at

sessions
  id, user_id (FK→users), refresh_token_hash,
  scope, user_agent, expires_at, created_at, revoked

rooms
  id, name, icon, created_by (FK→users), created_at, updated_at

devices
  id, matter_node_id, name, nickname, type, brand,
  room_id (FK→rooms), vendor_name, product_id, is_online,
  icon, created_at, updated_at

device_features                  ← Most important table for device control
  id, device_id (FK→devices),
  name, category, type,          ← e.g. type='brightness'
  min_value, max_value, step, unit,
  read_only, current_value,
  matter_cluster,                ← e.g. 'LevelControl'
  endpoint_id,
  last_updated

notifications
  id, user_id (FK→users), title, message,
  category, icon, is_read, device_id, created_at
```

**Key rule:** Every device has multiple `device_features` rows — one per capability. The feature's `matter_cluster` field is read by `device.service.js` to decide which Matter command to call. You write the service logic — Yuvraj owns the actual Matter command execution.

---

## Authentication — How JWT Works Here

```
Login → server returns:
  accessToken  (valid 15 minutes) ← sent on every API request in Authorization header
  refreshToken (valid 365 days)   ← stored in the sessions table, used only to get a new accessToken

When accessToken expires:
  Dashboard calls POST /api/v1/auth/refresh with the refreshToken
  Server returns a new accessToken (transparent to the user)
```

All routes except `/auth/login` and `/auth/register` require:
```
Authorization: Bearer <accessToken>
```

The `auth.middleware.js` file verifies this on every protected route.

---

## The Matter Layer (Yuvraj's Domain)

> ⚡ **You do not need to touch `matter/matterController.js`.** Yuvraj owns it.
> See [`../yuvraj-matter-firmware/matter-controller.md`](../yuvraj-matter-firmware/matter-controller.md) for internals.

**What you need to know as the server owner:**

- `device.service.js` calls functions like `setPower()`, `setMatterBrightness()` etc. — these are imported from `matterController.js`. The calls are already wired. Do not remove them.
- The `readiness.middleware.js` checks a `matterReady` flag exported by `matterController.js`. While it is `false` (first ~8 seconds of boot), all `/devices` and `/matter` routes return `503`. This is correct behaviour — do not bypass it.
- If a device endpoint returns `503` during local testing, simply wait 10 seconds and retry.

---

## The WebSocket Gateway (`gateway.js`)

Every connected dashboard client gets its own WebSocket connection. Key functions:

```javascript
// Send an event to ALL sessions of a specific user
sendToUser(userId, eventType, data)

// Send to everyone (all users)
broadcast(eventType, data)
```

**Event types the server sends:**
| Event | When |
|:------|:-----|
| `DEVICE_STATE_CHANGED` | A device's full state changed (multiple features) |
| `DEVICE_FEATURE_UPDATED` | A single feature value changed |
| `NEW_NOTIFICATION` | A new notification was created |

WebSocket URL: `ws://localhost:5002/ws?token=<accessToken>`  
The token is verified at the initial connection handshake.

---

## How to Add a New API Endpoint

1. Add the route in the relevant `routes/*.routes.js` file
2. Create the handler function in the corresponding `controllers/*.controller.js`
3. Put the business logic in the relevant `services/*.service.js`
4. Test with `curl` or the dashboard

Example:
```javascript
// In device.routes.js
router.get('/:id', authMiddleware, DeviceController.getDevice);

// In device.controller.js
static async getDevice(req, res, next) {
  try {
    const device = DeviceService.getById(req.params.id, req.user.id);
    res.json(device);
  } catch (err) { next(err); }
}

// In device.service.js
static getById(deviceId, userId) {
  return db.prepare('SELECT * FROM devices WHERE id = ?').get(deviceId);
}
```
