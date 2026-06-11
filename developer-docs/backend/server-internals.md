# Backend Internals

## Runtime Overview

The backend service entrypoint is `electromation-server/src/server.js`.

Startup sequence:

1. Load environment variables (`dotenv/config`).
2. Initialize SQLite connectors for operational data and sensor logs.
3. Register middleware (`cors`, `express.json`, `morgan`, static uploads).
4. Mount REST routes under `/api/v1/*`.
5. Attach error middleware.
6. Initialize WebSocket gateway.
7. Reset all device online flags on boot.
8. Start HTTP server (default port `5002`).
9. Initialize Matter stack asynchronously.
10. Start automation scheduler.

### Startup Decoupling

Server listen and Matter init are intentionally decoupled.

- Express starts first and responds immediately.
- Matter stack initializes asynchronously.
- `readinessMiddleware` returns fast-fail responses for Matter-dependent routes until ready.

This keeps non-Matter APIs available during slow or failed Matter bootstrap.

## Middleware Chain

Global middleware order is critical:

1. CORS
2. JSON parser (`100kb` limit)
3. Request logging (token redaction in URL)
4. Static uploads handler
5. Route handlers
6. API 404 handler
7. JSON parse error handler
8. Global error handler

## Route Mounting

Mounted route prefixes in `server.js`:

- `/api/v1/auth`
- `/api/v1/me`
- `/api/v1/rooms`
- `/api/v1/devices`
- `/api/v1/matter`
- `/api/v1/notifications`
- `/api/v1/automations`

`readinessMiddleware` guards `/devices` and `/matter` so requests fail fast until Matter initialization is ready.

Health endpoint:

- `GET /api/v1/ping` returns service heartbeat with timestamp.

Unknown API paths under `/api` return a JSON 404 payload.

## WebSocket Lifecycle

The gateway is initialized with `setupWebSocket(server)` and listeners via `setupGatewayListeners()`.

Expected behavior:

- Auth token is provided in WebSocket query.
- Heartbeat ping/pong cleans stale clients.
- Broadcast pipeline pushes device and notification updates to connected clients.

Current event bridge paths:

- Automation events -> gateway listener -> realtime payload broadcast.
- Notification creation -> `sendToUser` targeted delivery.

See `developer-docs/backend/websocket-real-time.md` for full contract.

## Service Layer Responsibilities

Major services in `electromation-server/src/services`:

- `auth.service.js`: credential verification, session lifecycle, token rotation.
- `device.service.js`: feature reads/writes, Matter command dispatch, value normalization.
- `automation.service.js`: schedule management, queue processing, event emission.
- `notification.service.js`: persistent notifications and realtime pushes.
- `eventBus.service.js`: low-coupling pub/sub between scheduler and push channels.

See `developer-docs/backend/service-layer-architecture.md`.

## Error Handling Model

Global handler behavior:

- Custom `AppError` subclasses are mapped to specific HTTP status codes.
- Unexpected errors return `InternalServerError` and redact internals in production.
- JSON parse failures are trapped before global handler and returned as 400 validation errors.

Typed errors live in `electromation-server/src/utils/errors.js`.

## Matter Runtime Notes

From `src/matter/modules/*`:

- Matter modules are lazy-loaded via `moduleLoadPromise`.
- Commissioning controller restores existing nodes on boot.
- Endpoint probing retries up to 5 seconds to detect application clusters.
- Cluster listeners update device feature state, notification triggers, and sensor log streams.

## Scheduler Runtime Notes

From `automation.service.js`:

- Cron publisher enqueues due jobs each minute.
- Worker executes pending jobs every second.
- Job locking prevents duplicate concurrent processing.
- Completion emits event-bus messages consumed by WebSocket and notifications.

See `developer-docs/backend/automation-scheduler.md`.

## Shutdown Guarantees

On `SIGINT`/`SIGTERM`, the server performs graceful shutdown:

1. Stop Matter stack.
2. Stop scheduler.
3. Close WebSocket heartbeat and client set.
4. Close SQLite and sensor DB connections.
5. Close HTTP server.

## Key Operational Risks

- Matter initialization failure reduces capability but API server still starts.
- Scheduler errors at startup are logged and leave automations inactive.
- Upload storage path mismatch can break profile picture operations.
- Missing or unstable `JWT_SECRET` invalidates auth and websocket token verification.
- Broken event-bus wiring silently reduces realtime UX even when REST endpoints remain healthy.
