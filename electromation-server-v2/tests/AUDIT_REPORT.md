# Electromation Server Audit Report

## Executive Summary

The `electromation-server` backend has a clear Express route structure, service-layer separation, centralized HTTP error middleware, and a now-testable app bootstrap that can expose the unwrapped Express `app` without starting network services. Automated verification covered the user service, authenticated API routes, and the custom Matter SQLite storage adapter. Those tests confirmed several healthy boundaries: protected `/api/v1/me` routes reject missing, malformed, and expired JWTs; valid JWTs can access the current-user endpoint without leaking `password_hash`; and the Matter storage adapter correctly stores, retrieves, lists, deletes, and context-clears persisted JSON values against an isolated SQLite database.

The main risks are concentrated in request validation, process/background error handling, synchronous database pressure, and Matter lifecycle edge cases. This audit did not attempt hardware verification or execute real Matter commissioning. The findings below should guide the next milestone toward hardening input contracts, bounding asynchronous Matter operations, and making background failures observable and recoverable.

## Security & Validation Flaws

1. `PATCH /api/v1/me` accepts empty strings for profile fields such as `firstname`.
   - `user.service.updateMe()` preserves existing values only when incoming fields are `null` or `undefined`.
   - Empty strings are forwarded by the HTTP layer and persisted, which can leave required profile/display fields blank.

2. `POST /api/v1/me/emails` accepts invalid secondary email formats.
   - `user.service.addSecondaryEmail()` lowercases and trims values, rejects duplicates, and rejects the primary email, but it does not validate email shape.
   - API route tests confirmed that a value such as `not-an-email` is accepted and stored.

3. Password changes do not reject reuse of the current password.
   - `user.service.changePassword()` checks the current password and enforces a minimum new-password length.
   - It does not prevent the user from setting the new password to the same value as the current password.

4. Controller safety relies on manual `try/catch` discipline.
   - Existing controllers generally forward errors with `next(e)`.
   - New async endpoints can easily regress if a handler omits that pattern.

5. Verified positive boundary: authentication middleware correctly rejects unauthenticated, malformed-token, and expired-token requests to protected user routes with `401`.

## Stability & Architecture Flaws

1. Process-level error handlers are incomplete.
   - Graceful shutdown exists for `SIGINT` and `SIGTERM`.
   - There are no explicit `process.on('unhandledRejection')` or `process.on('uncaughtException')` handlers, so failures in callbacks outside Express can terminate the process or become difficult to diagnose depending on Node runtime behavior.

2. `server.listen(...)` lacks an `error` listener.
   - Port conflicts or bind failures currently surface as process-level errors rather than a controlled startup failure path.

3. Background callbacks need consistent error isolation.
   - Scheduler, notification, WebSocket, and Matter callbacks run outside Express error middleware.
   - Some local `try/catch` blocks exist, but the pattern is not uniformly enforced across all background work.

4. Synchronous SQLite queries can block the event loop.
   - The server uses `better-sqlite3`, so database reads and writes are synchronous.
   - This is reasonable for a local hub with modest traffic, but large `.all()` reads, long transactions, or heavy automation polling could delay HTTP and WebSocket responsiveness.

5. The testability refactor fixed an important architecture issue.
   - `server.js` previously started HTTP, WebSocket, Matter, and scheduler side effects immediately on import.
   - Exporting the unwrapped Express `app` and isolating runtime startup behind `startServer()` makes API tests possible without port conflicts.

## Matter Subsystem Flaws

1. Commissioning follow-up work can hang after the SDK-level commissioning timeout.
   - `commissionDevice()` configures a 90-second commissioning timeout and four commissioning attempts.
   - After commissioning, `handleNode()` awaits `connectNode()` and `syncInitialState()` without its own timeout. If the device drops offline or the SDK call stalls, that promise can remain pending beyond the explicit commissioning timeout.

2. Cluster discovery has a bounded polling loop but not a bounded connection step.
   - `getNodeSupportedClusters()` polls application endpoints 10 times with 500ms delays, limiting the cluster-population wait to roughly five seconds.
   - If the initial `commissioningController.connectNode(nodeId)` hangs, the helper has no separate timeout or abort path.

3. Listener cleanup does not unsubscribe original Matter callbacks.
   - `removeAllListeners()` deletes the `stateChangeListeners` set for a node.
   - The original callback references are not retained, so the code cannot remove those callbacks directly. If the Matter stack does not fully clean them up when the node/fabric closes, stale callbacks may continue firing or duplicate listeners may accumulate after re-adds.

4. Occupancy listener handling is internally inconsistent.
   - `listenToStateChange()` contains two OccupancySensing listener blocks.
   - The first treats the attribute value as a bitmap where `1` means occupied; the later branch expects an object with an `occupied` property.
   - Because both branches key the Set by the same cluster client, the first registration prevents the second branch from registering. Object-shaped occupancy updates would not be handled by that second branch.

5. Missing or unmapped clusters fail silently.
   - Listener setup and initial sync defensively check each cluster client before use.
   - `processStateUpdate()` returns if no device or feature row exists.
   - This avoids crashes, but unsupported endpoint/cluster combinations do not produce durable diagnostics beyond discovery logs.

6. `syncInitialState()` is fail-fast per endpoint.
   - All cluster reads for an endpoint are wrapped in one `try/catch`.
   - If one optional cluster read throws, later supported clusters on the same endpoint are skipped and remain unsynchronized.

7. Verified positive boundary: `SqliteStorage.js` satisfies the tested Matter storage contract for JSON round-tripping, direct key listing, exact key deletion, and context-scoped `clearAll()` behavior without wiping sibling or similarly-prefixed contexts.

## Actionable Recommendations

1. Add explicit request validation at the HTTP boundary.
   - Reject empty required profile strings.
   - Validate secondary email format before calling `user.service.addSecondaryEmail()`.
   - Decide whether password reuse should be blocked and enforce it in `changePassword()`.

2. Standardize async route error handling.
   - Introduce an `asyncHandler(fn)` wrapper or equivalent route helper.
   - Apply it to all async controllers so future routes cannot accidentally bypass `errorMiddleware`.

3. Harden process and startup failure handling.
   - Add explicit logging and policy for `unhandledRejection` and `uncaughtException`.
   - Add a `server.on('error', ...)` handler near startup to report bind failures cleanly.

4. Make background work observable and bounded.
   - Wrap scheduler, notification, WebSocket, and Matter callbacks with consistent error logging.
   - Add timeouts or abort wrappers around Matter calls that can hang, especially `connectNode()`, `handleNode()`, and post-commissioning sync.

5. Improve Matter listener lifecycle management.
   - Retain callback references returned or registered for each cluster client, if the SDK supports explicit removal.
   - Update `removeAllListeners()` to unsubscribe callbacks rather than only clearing the local Set.
   - Add diagnostics when listener cleanup relies on Matter stack teardown.

6. Fix Matter occupancy and sync robustness.
   - Consolidate the duplicate OccupancySensing listener logic into one branch that handles the SDK's actual value shape.
   - Refactor `syncInitialState()` so each cluster read has its own guarded block, allowing one failed cluster read to leave other cluster syncs intact.

7. Keep SQLite access small and measured.
   - Avoid unbounded `.all()` calls on hot paths.
   - Add limits or pagination where result sets can grow.
   - Monitor automation and WebSocket responsiveness under heavier local-hub workloads before expanding polling or scheduled work.

8. Preserve non-destructive test isolation.
   - Continue using isolated SQLite databases or module mocks for service and Matter tests.
   - Keep API tests importing the unwrapped Express `app` rather than starting the production server stack.
