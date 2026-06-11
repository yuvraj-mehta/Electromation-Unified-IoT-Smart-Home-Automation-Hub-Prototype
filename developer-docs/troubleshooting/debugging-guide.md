# Debugging Guide

## Objective

This page documents high-value diagnostics for backend runtime, WebSocket, scheduler, Matter connectivity, and portal documentation loading.

## Backend Boot Diagnostics

Files:

- `electromation-server/src/server.js`
- `electromation-server/src/config/db.js`
- `electromation-server/src/matter/modules/*`

Checklist:

1. Confirm API process starts and binds expected port.
2. Confirm DB connection banner and schema init logs appear.
3. Confirm scheduler init line appears.
4. Confirm Matter controller startup line appears.

If Matter fails, API still runs with readiness guards for Matter/device routes.

## Auth and Session Debugging

Symptoms:

- frequent 401 responses
- token refresh loops

Checks:

1. Verify `JWT_SECRET` exists and is stable.
2. Validate access token expiry configuration.
3. Inspect `sessions` rows for `revoked` and `expires_at`.
4. Confirm refresh token rotation path revokes old session.

## WebSocket Debugging

Symptoms:

- no live device updates
- notifications not appearing in real time

Checks:

1. Confirm client connects to `/ws` path.
2. Confirm query token is valid access token.
3. Watch for `CONNECTED` handshake payload.
4. Verify heartbeat ping/pong and no zombie termination loop.
5. Validate automation events emit and gateway listeners are registered.

## Scheduler and Queue Debugging

Symptoms:

- schedule exists but does not run
- queue stalls

Checks:

1. Confirm schedule `is_enabled = 1`.
2. Verify trigger fields (`type`, `time_of_day`, `days_of_week`).
3. Inspect `job_queue.status` transitions.
4. Inspect `error_log` for failed jobs.
5. Confirm worker interval is running.

## Matter Debugging

Symptoms:

- commissioning fails
- device appears but no cluster updates

Checks:

1. Confirm `matter_storage` rows exist in SQLite and commissioning credentials are valid.
2. Inspect node connect retries and endpoint probe logs.
3. Verify endpoint `> 0` has supported clusters.
4. Validate cluster-to-feature mapping in DB.
5. Check listeners are attached for expected clusters.

## Portal Debugging

Symptoms:

- selected doc shows loader error

Checks:

1. Confirm `docsMap.json` item exists.
2. Confirm matching id exists in `DOC_LOADERS` map.
3. Confirm source markdown path exists.
4. Rebuild portal and inspect import errors.

## SQL Quick Checks

```sql
SELECT id, name, type, is_enabled, last_fired_at FROM schedules ORDER BY updated_at DESC;
SELECT id, schedule_id, status, error_log, updated_at FROM job_queue ORDER BY updated_at DESC LIMIT 20;
SELECT id, user_id, expires_at, revoked FROM sessions ORDER BY created_at DESC LIMIT 20;
SELECT id, user_id, title, is_read, created_at FROM notifications ORDER BY created_at DESC LIMIT 20;
```

## Related References

- `developer-docs/troubleshooting/common-issues.md`
- `developer-docs/backend/websocket-real-time.md`
- `developer-docs/backend/automation-scheduler.md`
- `developer-docs/operations/environment-configuration.md`
