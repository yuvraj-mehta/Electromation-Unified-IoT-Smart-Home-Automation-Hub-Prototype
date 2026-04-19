# Testing Strategy

## Current Baseline

Current repository includes manual validation scripts:

- `electromation-server/test-api.js`
- `electromation-server/test-purge.js`

Current reality: automated coverage is limited and most verification is still script/manual driven.

## Target Test Pyramid

1. Unit tests (services and utilities)

- Device service value transformations
- Auth/session token handling
- Automation schedule validation

2. Integration tests (REST + DB)

- Auth flow
- Room/device CRUD
- Feature control endpoint behavior
- Notification read/clear behavior

3. System tests

- Matter commissioning flow smoke checks
- WebSocket event broadcast checks

4. Documentation integrity checks

- Markdown path linting for canonical docs
- Portal docs map to loader/source consistency checks

## Priority Order

1. Auth and session lifecycle
2. Device feature command pipeline
3. Automation create/execute/toggle/delete flow
4. Notification lifecycle
5. WebSocket realtime correctness under token refresh/reconnect
6. Scheduler queue transitions (`pending -> processing -> completed/failed`)

## Manual Validation Checklist

- Login and token refresh
- Add room and add device
- Toggle power and verify response state
- Create automation and verify scheduled execution
- Check notification generation and read state

Extended checks:

- Validate readiness behavior before Matter stack is ready.
- Validate one-off schedule disables after execution.
- Validate websocket receives `DEVICE_FEATURE_UPDATED` and `NEW_NOTIFICATION` where expected.

## CI Expectations

When CI is added, minimum required stages:

- Lint
- Unit tests
- Integration tests
- Build verification (dashboard + portal + server)

Recommended additions:

- Docs consistency step (portal map + canonical path checks).
- Basic API smoke suite with auth and one device feature write.

## Verification Evidence Standard

- Do not mark tasks complete based on static code review only.
- Capture command output, response payload, or build output for every critical change.
- Keep reproducible validation commands in PR notes or implementation logs.
