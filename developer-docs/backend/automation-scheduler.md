# Automation Scheduler Internals

## Overview

Scheduler logic lives in `electromation-server/src/services/automation.service.js`.

Architecture uses two loops:

- Publisher loop: cron sweep each minute to enqueue due schedules.
- Worker loop: poll queue every second and execute pending jobs.

## Supported Schedule Types

- `time`: match `time_of_day` in HH:MM.
- `sunrise`: evaluate sun event using `suncalc`.
- `sunset`: evaluate sun event using `suncalc`.
- `timer`: execute when ISO target time is reached.

## Queue Model

Table: `job_queue`

Lifecycle:

1. Due schedule found in sweep.
2. Insert pending job with `execute_after`.
3. Worker attempts atomic lock (`pending` -> `processing`).
4. Execute actions.
5. Mark `completed` or `failed` and write `error_log`.

Debounce:

- `last_fired_at` prevents duplicate fire within 60 seconds.

## Action Validation and Ordering

Validation requires each action to include:

- `device_id`
- `feature_id`
- `value`

Additional behavior:

- Read-only features are rejected.
- Duplicate action keys collapse to one action.
- Power-on injection is auto-added when brightness/color/speed actions require powered device state.

Execution ordering:

- Power ON actions first.
- Mid-level feature actions next.
- Power OFF actions last.

## DAG Execution Pattern

Actions are grouped by `device_id`.

- Different devices execute in pseudo-parallel (`Promise.allSettled`).
- Actions inside one device execute sequentially.

This balances throughput while preserving per-device command order.

## Event Emission

After each job, service emits:

- `automation:fired`
- `automation:failed`

Consumers convert this into WebSocket events and stored notifications.

## Boot and Shutdown

From `server.js`:

- `initScheduler()` starts cron + queue worker.
- `stopScheduler()` stops cron task and interval.

If scheduler init fails, REST API continues but automations are inactive.

## Related References

- `electromation-server/src/services/automation.service.js`
- `electromation-server/src/services/eventBus.service.js`
- `electromation-server/src/services/notification.service.js`
- `electromation-server/src/db/schema.js`
