# API Reference — All REST Endpoints
> **For: Everyone** — Priya uses these from the dashboard; Sachin implements them on the server.
> The `/matter` section is **Yuvraj’s domain** — Priya calls it from the dashboard, Sachin's routes proxy it, but Yuvraj owns the implementation.

Base URL: `http://localhost:5002/api/v1`

**Auth:** All endpoints marked 🔒 require `Authorization: Bearer <accessToken>` header.

---

## Authentication (`/auth`)

### POST `/auth/signup`
Create a new user account.
```json
// Request body
{
  "firstname": "Priya",
  "lastname": "Kumari",
  "email": "priya@example.com",
  "password": "mypassword123"
}

// Response 201
{
  "accessToken": "eyJ...",
  "refreshToken": "abc...",
  "user": { "id": "uuid", "firstname": "Priya", "email": "priya@example.com", "role": "admin" }
}
```

### POST `/auth/login`
Log in with email and password.
```json
// Request body
{ "email": "priya@example.com", "password": "mypassword123" }

// Response 200 — same as /register
```

### POST `/auth/token`
Get a new access token using a refresh token.
```json
// Request body
{ "refresh_token": "abc..." }
// Note: Code expects snake_case "refresh_token"

// Response 200
{ "accessToken": "eyJnew...", "refreshToken": "abc..." }
```

### POST `/auth/logout` 🔒
Invalidate the current refresh token.
```json
// Request body
{ "refreshToken": "abc..." }

// Response 200
{ "message": "Logged out" }
```

---

## User Profile (`/me`) 🔒

### GET `/me`
Get the current user's profile.
```json
// Response 200
{
  "id": "uuid", "firstname": "Priya", "lastname": "Kumari",
  "email": "priya@example.com", "role": "admin", "language": "en",
  "profile_picture": null, "secondary_emails": []
}
```

### PATCH `/me`
Update name, language, etc.
```json
// Request body (any subset of fields)
{ "firstname": "Priya", "language": "en" }
```

### POST `/me/password`
Change password.
```json
// Request body
{ "currentPassword": "old", "newPassword": "new" }
```

### POST `/me/avatar`
Upload a profile picture (multipart/form-data, field name: `avatar`).

---

## Rooms (`/rooms`) 🔒

### GET `/rooms`
List all rooms.
```json
// Response 200
[
  { "id": "uuid", "name": "Living Room", "icon": "Sofa" },
  { "id": "uuid", "name": "Bedroom",     "icon": "Bed"  }
]
```

### POST `/rooms`
Create a new room.
```json
// Request body
{ "name": "Kitchen", "icon": "ChefHat" }
```

### PATCH `/rooms/:id`
Rename or change icon of a room.
```json
// Request body
{ "name": "Master Bedroom", "icon": "Bed" }
```

### DELETE `/rooms/:id`
Delete a room (devices in that room become unassigned, not deleted).

---

## Devices (`/devices`) 🔒

> ⚠️ Returns `503 Matter not ready` for ~8 seconds after server starts.

### GET `/devices`
List all commissioned devices with their features.
```json
// Response 200
[
  {
    "id": "uuid",
    "name": "Living Room Light",
    "type": "light",
    "is_online": 1,
    "room_id": "room-uuid",
    "matter_node_id": "3",
    "features": [
      {
        "id": "f-uuid-1",
        "type": "power",
        "name": "Power",
        "current_value": "ON",
        "matter_cluster": "OnOff"
      },
      {
        "id": "f-uuid-2",
        "type": "brightness",
        "name": "Brightness",
        "current_value": "200",
        "min_value": 0,
        "max_value": 254,
        "matter_cluster": "LevelControl"
      }
    ]
  }
]
```

### PATCH `/devices/:id/features/:featureId/value`
Update a single device feature (this sends the Matter command to hardware).
```json
// Request body
{ "value": 200 }       // brightness (0–254)
// or
{ "value": "ON" }      // power
// or
{ "value": "#ff5500" } // color (hex for ColorControl)

// Response 200
{ "success": true, "feature": { "id": "...", "current_value": "200" } }
```

### PATCH `/devices/:id`
Update device metadata (name, room assignment, nickname).
```json
// Request body
{ "name": "Bedroom Fan", "room_id": "room-uuid", "nickname": "My Fan" }
```

### DELETE `/devices/:id`
Remove a device from the hub (decommissions it).

---

## Matter (`/matter`) 🔒 ⚡ Yuvraj's Domain

> The implementation of these endpoints lives in `matter.routes.js` → `src/matter/index.js` → `src/matter/modules/*`.
> Sachin: routes are already wired. Priya: call these from the dashboard's `AddDevice.tsx`.
> For deep implementation details see [`../yuvraj-matter-firmware/matter-controller.md`](../yuvraj-matter-firmware/matter-controller.md).

### POST `/matter/commission`
Commission a new Matter device using its pairing code.
```json
// Request body
{ "pairingCode": "20202021" }

// Response 200
{ "success": true, "device": { "id": "...", "type": "light", ... } }
```

### GET `/matter/status`
Check if the Matter SDK has finished initializing.
```json
// Response 200
{ "ready": true }
// or
{ "ready": false, "message": "Matter initializing..." }
```

---

## Notifications (`/notifications`) 🔒

### GET `/notifications`
Get notification history (up to 200, newest first).
```json
// Response 200
[
  {
    "id": "uuid",
    "title": "Device Online",
    "message": "Living Room Light is now online",
    "category": "device",
    "icon": "zap",
    "is_read": 0,
    "created_at": "2026-04-13T..."
  }
]
```

### PATCH `/notifications/mark-all-read`
Mark all notifications for the current user as read.

### PATCH `/notifications/:id/read`
Mark a specific notification as read.

### DELETE `/notifications`
Clear ALL notification history for the current user.

### DELETE `/notifications/:id`
Remove a single notification record.

---

## Health Check (No Auth)

### GET `/ping`
Check if the server is up.
```json
// Response 200
{ "status": "ok", "ts": 1713000000000 }
```

---

## WebSocket Events

Connect: `ws://localhost:5002/ws?token=<accessToken>`

| Event received | Payload | When sent |
|:---------------|:--------|:----------|
| `DEVICE_STATE_CHANGED` | `{ deviceId, features: [...] }` | Any feature on a device changed |
| `DEVICE_FEATURE_UPDATED` | `{ deviceId, featureId, value, last_updated }` | Single feature value changed |
| `NEW_NOTIFICATION` | `{ notification: { id, title, message, ... } }` | New notification created |

---

## Error Responses

All errors follow this format:
```json
{
  "error": "ErrorType",
  "message": "Human-readable description"
}
```

| Status Code | ErrorType | Meaning |
|:------------|:----------|:--------|
| 400 | `ValidationError` | Missing or invalid request fields |
| 401 | `Unauthorized` | Missing or expired JWT |
| 403 | `Forbidden` | Valid JWT but not allowed to access this resource |
| 404 | `NotFound` | Resource doesn't exist |
| 500 | `InternalError` | Unexpected server error |
| 503 | `ServiceUnavailable` | Matter SDK not ready yet — retry after 10s |
