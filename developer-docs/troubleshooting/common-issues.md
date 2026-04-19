# Troubleshooting Guide

## Server Fails on Startup

Checks:

1. Ensure `PORT`, `JWT_SECRET`, and DB paths are set.
2. Confirm `electromation-server/data/` is writable.
3. Validate no process already binds port `5002`.
4. Confirm SQLite path is accessible if `SQLITE_PATH` is overridden.

## Matter Not Ready

Symptoms:

- Device/matter routes return readiness errors.

Checks:

1. Verify Matter dependencies are installed.
2. Inspect startup logs from `initMatter()`.
3. Confirm commissioning credentials are valid.
4. Confirm readiness middleware behavior on `/devices` and `/matter` routes.

## Feature Command Does Not Apply

Checks:

1. Verify device is online (`devices.is_online = 1`).
2. Confirm feature exists in `device_features` for the given `featureId`.
3. Confirm cluster/endpoint mapping is valid for that device.
4. Check WebSocket and service logs for command or timeout errors.
5. Validate write target is not a read-only feature.

## Automation Not Triggering

Checks:

1. Verify schedule is enabled.
2. Validate cron expression or sunrise/sunset mode values.
3. Inspect `job_queue` status and `error_log`.
4. Check scheduler startup log for initialization failures.
5. Check for debounce suppression due to recent `last_fired_at`.

## Portal Document Not Loading

Checks:

1. Ensure mapped document exists in `developer-docs/`.
2. Verify portal docs loader has a matching import key.
3. Confirm portal build succeeds after docs map updates.
4. Confirm docs map is canonical-only and does not reference `docs/` technical pages.

## Profile Picture Upload Problems

Checks:

1. Confirm uploads directory exists and is writable.
2. Verify static route `/uploads` resolves files.
3. Ensure upload middleware is executed before controller handling.

## Auth Fails Or Tokens Expire Unexpectedly

Checks:

1. Verify `JWT_SECRET` is set and stable across restarts.
2. Confirm access/refresh expiry env vars are valid.
3. Inspect session table for revoked/expired entries.
4. Validate refresh token rotation path is functioning.

## More Detailed Diagnostics

For deep investigations, use:

- `developer-docs/troubleshooting/debugging-guide.md`
