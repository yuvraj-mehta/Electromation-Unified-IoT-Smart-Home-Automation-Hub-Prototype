# API Reference (v1)

Base URL: `http://localhost:5002/api/v1`

## Conventions

Protected endpoints require:

- `Authorization: Bearer <access_token>`

Error shape:

- `{ "error": "<ErrorType>", "message": "<human-readable>" }`

Custom error mapping is driven by `AppError` subclasses in backend middleware.

## Authentication

`POST /auth/signup`

- Purpose: Create initial or subsequent user account.

`POST /auth/login`

- Purpose: Authenticate user and issue session tokens.
- Returns access + refresh tokens and safe user payload.

`POST /auth/token`

- Purpose: Refresh access token from refresh token.
- Uses session-backed refresh rotation.

`POST /auth/logout`

- Auth required: Yes
- Purpose: Revoke current session.

`GET /auth/sessions`

- Auth required: Yes
- Purpose: List active sessions for current user.

`DELETE /auth/sessions/:id`

- Auth required: Yes
- Purpose: Revoke a specific session.

`GET /auth/setup`

- Purpose: Check setup readiness state.

Token defaults from server runtime:

- Access token expiry: 15 minutes (configurable).
- Refresh token expiry: 365 days (configurable).

## User Profile

All `/me/*` routes require authentication.

`GET /me/`

- Get current user profile.

`PATCH /me/`

- Update profile fields.

`PATCH /me/password`

- Change account password.

`GET /me/picture`

- Get profile picture metadata/path.

`PATCH /me/picture`

- Upload new profile picture.

`GET /me/emails`

- Get secondary emails.

`POST /me/emails`

- Add secondary email.

`DELETE /me/emails/:email`

- Remove secondary email.

## Rooms

All routes require authentication.

`GET /rooms/`

- List rooms.

`POST /rooms/`

- Create room.

`GET /rooms/:id`

- Get room detail.

`PATCH /rooms/:id`

- Update room metadata.

`DELETE /rooms/:id`

- Delete room.

`GET /rooms/:id/devices`

- List devices in room.

## Devices

All routes require authentication.

`GET /devices/`

- List devices and metadata.

`POST /devices/`

- Register/create device entry.

`GET /devices/:id`

- Get device detail.

`PATCH /devices/:id`

- Update device metadata.

`DELETE /devices/:id`

- Remove device.

`POST /devices/:id/features/:featureId/value`

- Set feature value (power, brightness, color, speed, and other modeled capabilities).
- Body: `{ "value": <string|number|boolean> }`

Typical value encoding:

- power: `ON` or `OFF`
- brightness: `0-100`
- speed: `0-100`
- color: `#RRGGBB`

## Matter

All routes require authentication.

`POST /matter/commission`

- Commission a Matter node using pairing code.
- Body: `{ "pairingCode": "..." }`

`DELETE /matter/devices/:nodeId`

- Decommission a Matter node.

Notes:

- Matter routes are readiness-guarded until stack initialization completes.
- Commissioning payloads consume Matter and Wi-Fi env settings from server runtime.

## Notifications

All routes require authentication.

`GET /notifications/`

- List notifications.

`PATCH /notifications/mark-all-read`

- Mark all as read.

`PATCH /notifications/:id/read`

- Mark single notification as read.

`DELETE /notifications/`

- Clear all notifications for current user.

`DELETE /notifications/:id`

- Delete single notification.

Realtime side channel:

- WebSocket `NEW_NOTIFICATION` events are delivered to user-scoped connections.

## Automations

All routes require authentication.

`GET /automations/`

- List schedules.

`GET /automations/:id`

- Get schedule detail.

`POST /automations/`

- Create schedule or routine.

`PATCH /automations/:id`

- Update schedule.

`PATCH /automations/:id/toggle`

- Enable/disable schedule.

`DELETE /automations/:id`

- Delete schedule.

Supported schedule types in current backend:

- `time`
- `sunrise`
- `sunset`
- `timer`

Actions are validated against mutable device features and executed via queue worker.

## Realtime Contract

WebSocket endpoint:

- `ws://localhost:5002/ws?token=<access_token>`

Observed event types:

- `CONNECTED`
- `PONG`
- `DEVICE_FEATURE_UPDATED`
- `NEW_NOTIFICATION`
- `SCHEDULE_FIRED`

## Related References

- `developer-docs/backend/authentication-and-sessions.md`
- `developer-docs/backend/websocket-real-time.md`
- `developer-docs/backend/automation-scheduler.md`
- `developer-docs/api/frontend-integration.md`
