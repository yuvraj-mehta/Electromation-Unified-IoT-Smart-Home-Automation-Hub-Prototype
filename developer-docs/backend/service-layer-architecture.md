# Service Layer Architecture

## Purpose

The backend service layer in `electromation-server/src/services` is the system's business-logic boundary between HTTP controllers and infrastructure adapters (SQLite, Matter, WebSocket).

## Service Inventory

- `auth.service.js`: signup/login/token refresh/session revoke/list.
- `user.service.js`: profile fields, password updates, secondary email management.
- `room.service.js`: room CRUD and room-scoped device lookups.
- `device.service.js`: device registry, feature modeling, feature command dispatch.
- `automation.service.js`: schedule CRUD, scheduler, queue worker, routine execution DAG.
- `notification.service.js`: notification persistence, user-targeted WebSocket pushes.
- `eventBus.service.js`: process-local pub/sub channels for decoupled side effects.

## Layer Contract

Controllers should remain thin and delegate all rule logic to services.

Service responsibilities:

- Validate domain-level invariants.
- Execute SQL queries and transactions.
- Translate runtime failures to typed errors.
- Emit side effects using WebSocket or event bus.

Controller responsibilities:

- Parse request payload.
- Call service method.
- Return service result.
- Pass exceptions to error middleware.

## Transaction and Statement Strategy

The codebase uses prepared statements and transaction wrappers for performance and consistency.

Observed patterns:

- Module-level prepared statements in auth service reduce per-request prepare overhead.
- `db.transaction()` is used for multi-step schema/data transitions.
- Queue worker paths lock jobs using status transition SQL before execution.

## Event-Driven Composition

The service layer uses `eventBus.service.js` to avoid direct coupling between scheduler execution and external notifications.

Core events:

- `automation:fired`
- `automation:failed`

Consumers:

- WebSocket gateway broadcasts schedule status signals.
- Notification service stores and pushes user-facing alerts.

## Error Taxonomy Usage

Services should throw typed errors from `src/utils/errors.js`:

- `ValidationError` for malformed client input.
- `AuthError` for credential/token/session failures.
- `NotFoundError` for missing resources.
- `ConflictError` for uniqueness/flow conflicts.

Unhandled errors propagate to global error middleware, which maps custom errors and masks internal failures in production.

## Design Guidelines For New Services

- Keep one domain per service file.
- Keep SQL statements at module scope when reused heavily.
- Use explicit method names describing behavior, not transport.
- Emit domain events for cross-service side effects.
- Avoid controller-to-controller or route-to-route dependencies.

## Related References

- `electromation-server/src/server.js`
- `electromation-server/src/services/*`
- `electromation-server/src/utils/errors.js`
- `developer-docs/backend/server-internals.md`
- `developer-docs/backend/automation-scheduler.md`
