# Frontend Integration Contracts

## Purpose

This page defines the concrete client-server integration contract for dashboard and any future frontend client.

## API Base

Default local base URL:

- `http://localhost:5002/api/v1`

## Authentication Contract

Login response should be treated as source for:

- `access_token`
- `refresh_token`
- safe user profile fields

Client request pattern:

- Add `Authorization: Bearer <access_token>` to protected routes.
- On 401 due to expired access token, call token refresh endpoint and retry once.
- If refresh fails, clear local auth state and redirect to login.

## WebSocket Contract

Connection URL format:

- `ws://localhost:5002/ws?token=<access_token>`

Observed event types:

- `CONNECTED`
- `PONG`
- `DEVICE_FEATURE_UPDATED`
- `NEW_NOTIFICATION`
- `SCHEDULE_FIRED`

Client handling guidance:

- Keep REST as authoritative for initial snapshot.
- Apply WebSocket events as incremental state updates.
- Reconnect with fresh access token after token refresh.

## Feature Value Encoding

The feature-set endpoint accepts body:

- `{ "value": <string | number | boolean> }`

Practical value encoding conventions from backend:

- Power: `ON` or `OFF`
- Brightness: 0-100
- Fan speed: 0-100
- Color: hex string like `#ff5500`
- Sensor-derived values are read-only and should not be posted.

## Error Surface

Custom backend errors return JSON shape:

- `error`: error type
- `message`: human-readable reason

Clients should preserve this message in UI feedback and logs.

## Notifications

Notification REST endpoints manage persistence and read-state.

Realtime `NEW_NOTIFICATION` payload is user-scoped and can be appended optimistically to client state.

## Integration Anti-Patterns

- Do not derive device capability from UI type names alone; use feature metadata.
- Do not assume WebSocket is always connected; fallback to REST refresh paths.
- Do not send stale access token in WebSocket reconnect loops.

## Related References

- `developer-docs/api/api-reference.md`
- `developer-docs/backend/websocket-real-time.md`
- `developer-docs/backend/authentication-and-sessions.md`
- `electromation-server/src/websocket/gateway.js`
