# Local Development Setup

## Prerequisites

- Node.js 20+
- npm 10+
- SQLite runtime support (bundled via server dependencies)
- ESP-IDF and esp-matter toolchain for firmware work

## Repository Bootstrapping

1. Install server dependencies:
   - `cd electromation-server && npm install`
2. Install dashboard dependencies:
   - `cd ../electromation-dashboard && npm install`
3. Install portal dependencies:
   - `cd ../electromation-portal && npm install`

## Environment Configuration

In `electromation-server`, configure `.env` from `.env.example`.

Critical variables:

- `PORT`
- `JWT_SECRET`
- `CORS_ORIGINS`
- `JWT_ACCESS_EXPIRES_IN`
- `JWT_REFRESH_EXPIRES_IN`
- `SQLITE_PATH`
- `UPLOADS_DIR`
- `MATTER_STORAGE_PATH`
- `WIFI_SSID`
- `WIFI_PASSWORD`

Suggested local baseline:

```env
PORT=5002
NODE_ENV=development
JWT_SECRET=replace-with-strong-secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=365d
CORS_ORIGINS=http://localhost:5173,http://localhost:5174
SQLITE_PATH=./data/electromation.db
UPLOADS_DIR=./uploads
MATTER_STORAGE_PATH=./data/matter
WIFI_SSID=
WIFI_PASSWORD=
```

## Running the Stack

1. Start API server:
   - `cd electromation-server && npm run dev`
2. Start dashboard:
   - `cd ../electromation-dashboard && npm run dev`
3. Start portal:
   - `cd ../electromation-portal && npm run dev`

Default local ports:

- API: `5002`
- Dashboard: `5173`
- Portal: `5174`

Startup expectation:

- API and REST routes come up first.
- Matter initialization continues asynchronously.
- Device/matter routes are readiness-guarded until Matter is ready.

## Verification

- API health: `GET /api/v1/ping`
- Dashboard loads and authenticates
- Portal sidebar loads documentation sections and renders markdown

Optional smoke checks:

- `POST /api/v1/auth/login` returns token payload for valid credentials.
- `ws://localhost:5002/ws?token=<access_token>` establishes `CONNECTED` event.
- Automation schedule create and toggle endpoints return successful responses.

## Related References

- `developer-docs/operations/environment-configuration.md`
- `developer-docs/backend/server-internals.md`
