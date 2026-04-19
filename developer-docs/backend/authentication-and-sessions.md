# Authentication And Sessions

## Auth Model

The platform uses JWT access tokens plus refresh-token-backed sessions persisted in SQLite.

Access token:

- Signed by `signAccessToken()` in `src/utils/jwt.js`.
- Contains `userId`, `role`, `sessionId`.
- Default expiry: `15m` via `JWT_ACCESS_EXPIRES_IN`.

Refresh token:

- Signed by `signRefreshToken()`.
- Contains `userId` only.
- Default expiry: `365d` via `JWT_REFRESH_EXPIRES_IN`.
- Raw value is never stored in DB; bcrypt hash is stored in `sessions.refresh_token_hash`.

## Setup Gate

`isSetupRequired()` checks whether any user exists.

- If no users exist, first signup is allowed.
- If at least one user exists, signup is blocked with conflict in current single-user phase.

## Login Flow

1. Normalize email and fetch user.
2. Compare password using bcrypt.
3. Create new session row with hashed refresh token and `user_agent`.
4. Return sanitized user object plus token pair.

## Refresh Flow

1. Verify refresh JWT signature and expiry.
2. Load active sessions for user.
3. Compare provided refresh token against stored hashes.
4. Revoke matched session and mint a new session/token pair.

This is rotation-based refresh and prevents long-lived token replay once revoked.

## Session Lifecycle

Session fields of interest:

- `id`
- `user_id`
- `refresh_token_hash`
- `user_agent`
- `expires_at`
- `revoked`

Operational behavior:

- Stale or revoked sessions are purged before creating a new one.
- Logout revokes only the targeted session.
- Session list endpoint returns active/recent session metadata.

## Request Authentication

`auth.middleware.js` requires `Authorization: Bearer <token>`.

Validation steps:

1. Header format check.
2. JWT verification.
3. User existence check in DB.
4. Attach payload to `req.user`.

Failure yields `AuthError` and maps to HTTP 401.

## Security Notes

- JWT secret is lazy-loaded to avoid startup-order races.
- Access token in WebSocket query should never be logged unredacted.
- Password and refresh token values are never returned from API responses.

## Related References

- `electromation-server/src/services/auth.service.js`
- `electromation-server/src/utils/jwt.js`
- `electromation-server/src/api/middlewares/auth.middleware.js`
- `electromation-server/src/db/schema.js`
