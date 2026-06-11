# Environment Configuration Reference

## Scope

Environment variables consumed by backend runtime are defined across `server.js`, JWT helpers, DB config, path config, and Matter controller.

## Required Variables

- `JWT_SECRET`: signing secret for access and refresh tokens.

Without this value, auth token creation and verification fail.

## Common Runtime Variables

- `PORT`: HTTP port for API server, default `5002`.
- `NODE_ENV`: toggles production-safe error responses.
- `CORS_ORIGINS`: comma-separated allowed origins. Development accepts all origins only when unset; production rejects browser origins unless this is configured.
- `SQLITE_PATH`: override SQLite file location, default `./data/electromation.db`.
- `UPLOADS_DIR`: override uploads directory, default `./uploads`.

## JWT Expiry Tuning

- `JWT_ACCESS_EXPIRES_IN`: default `15m`.
- `JWT_REFRESH_EXPIRES_IN`: default `365d`.

## Matter Runtime Variables

- `WIFI_SSID`: used during commissioning payload.
- `WIFI_PASSWORD`: used during commissioning payload.
- `HUB_TIME_ZONE`: timezone used by time-based schedules, default runtime timezone.
- `HUB_LATITUDE`: latitude used for sunrise/sunset schedules, default Mumbai.
- `HUB_LONGITUDE`: longitude used for sunrise/sunset schedules, default Mumbai.

Matter fabric/controller state is stored in SQLite `matter_storage`; it is not configured by `MATTER_STORAGE_PATH` in the current embedded stack.

## Path Resolution Rules

`src/config/paths.js` resolves paths relative to project root and creates missing directories for:

- uploads directory
- data directory

## Recommended Local `.env` Baseline

```env
PORT=5002
NODE_ENV=development
JWT_SECRET=replace-with-strong-secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=365d
CORS_ORIGINS=http://localhost:5173,http://localhost:5174
SQLITE_PATH=./data/electromation.db
UPLOADS_DIR=./uploads
WIFI_SSID=
WIFI_PASSWORD=
HUB_TIME_ZONE=Asia/Kolkata
HUB_LATITUDE=19.076
HUB_LONGITUDE=72.8777
```

## Operational Notes

- Keep production secrets out of repository.
- Rotate JWT secret only with planned session invalidation impact.
- Validate writable permissions for `UPLOADS_DIR` and DB path.

## Related References

- `electromation-server/src/server.js`
- `electromation-server/src/utils/jwt.js`
- `electromation-server/src/config/db.js`
- `electromation-server/src/config/paths.js`
- `electromation-server/src/matter/modules/*`
