# Database Schema Reference

Primary datastore: SQLite (`electromation.db`)

Time-series sensor store: separate SQLite file (`sensors.sqlite`) managed by `src/config/sensorDb.js`.

## Pragmas

Set on startup:

- `journal_mode = WAL`
- `foreign_keys = ON`

Connection behavior:

- Busy timeout is configured to reduce contention failures.
- Schema initialization runs at startup.

## Tables

### users

Core identity and profile records.

Key columns:

- `id` (PK)
- `firstname`, `lastname`
- `email` (UNIQUE)
- `password_hash`
- `profile_picture`
- `secondary_emails` (JSON string)

### sessions

Refresh-token-backed session records.

Key columns:

- `id` (PK)
- `user_id` (FK -> users.id)
- `refresh_token_hash`
- `expires_at`
- `revoked`

Notes:

- Refresh tokens are stored as bcrypt hashes.
- Session revoke state drives logout and refresh validity.

### rooms

Logical room containers for devices.

### devices

Physical/logical devices, including Matter node mapping.

Key columns:

- `matter_node_id`
- `type`
- `room_id` (FK -> rooms.id)
- `is_online`

### device_features

Feature-level capabilities by device, cluster, and endpoint.

Key columns:

- `device_id` (FK -> devices.id)
- `type` (power, brightness, color, speed, etc.)
- `matter_cluster`
- `endpoint_id`
- `current_value`

Behavior:

- Read-only features represent sensor-style values.
- Mutable features are command targets for `/devices/:id/features/:featureId/value`.

Constraint:

- `UNIQUE(device_id, matter_cluster, endpoint_id)`

### notifications

Persistent user notification records.

### schedules

Automation definitions.

Key columns:

- `type` (`time`, `sunrise`, `sunset`, `timer`)
- `actions` (JSON array)
- `cron_expression`
- `days_of_week` (JSON array)
- `is_enabled`, `is_one_off`

Execution semantics:

- Scheduler sweeps enabled schedules.
- Due runs are pushed to `job_queue`.
- One-off schedules are disabled after firing.

### job_queue

Scheduler execution queue.

Key columns:

- `schedule_id` (FK -> schedules.id)
- `execute_after`
- `status` (`pending`, `processing`, `completed`, `failed`)
- `error_log`, `locked_at`

Queue is persistence-backed and survives process restarts.

## Indexes

Important indexes include:

- `idx_sessions_user_id`
- `idx_devices_room_id`
- `idx_features_device_id`
- `idx_notifications_user_id`
- `idx_notifications_is_read`
- `idx_schedules_user_id`
- `idx_schedules_device_id`
- `idx_job_queue_fetch`

## Migration Notes

Current migration approach is runtime DDL guards in `src/db/schema.js`, including Phase 4 changes to `schedules` semantics.

Implemented migration pattern includes:

- Safe `ALTER TABLE` attempts wrapped in try/fallback behavior.
- Table rebuild for structural changes SQLite cannot apply in-place.
- Data transformation while moving from legacy schedule action shape to routine action arrays.

## Sensor Data Store

File: `sensors.sqlite`

Table:

- `sensor_logs(node_id, cluster_name, value, endpoint_id, timestamp)`

Retention:

- Records older than 30 days are purged at startup.

## Related References

- `electromation-server/src/db/schema.js`
- `electromation-server/src/config/db.js`
- `electromation-server/src/config/sensorDb.js`
- `developer-docs/database/data-flow.md`
