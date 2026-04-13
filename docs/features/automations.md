# Feature: Time-Based Scheduled Automations (Phase 3)

This document describes the architecture of the Hub's time-based automation engine — a schedule-driven system that executes device commands at a configured time of day without any user interaction.

---

## Overview

Schedules are user-defined rules of the form:

> **"Every weekday at 07:30 → Set [Device] [Feature] to [Value]"**

They are stored server-side in the `schedules` SQLite table and executed by a `node-cron` scheduler running inside the Hub backend. No cloud, no external services.

---

## Data Model (`schedules` table)

| Column | Type | Description |
|:--|:--|:--|
| `id` | TEXT PK | UUID |
| `user_id` | TEXT FK | Owner (CASCADE delete) |
| `name` | TEXT | Human label ("Morning Routine") |
| `device_id` | TEXT FK | Target device (CASCADE delete) |
| `feature_id` | TEXT | Target `device_features.id` |
| `value` | TEXT | Value to set (`"ON"`, `"75"`, `"#ff5500"`) |
| `cron_expression` | TEXT | Standard cron e.g. `"30 7 * * 1,2,3,4,5"` |
| `days_of_week` | TEXT | JSON array for UI (`"[1,2,3,4,5]"`) |
| `time_of_day` | TEXT | `"HH:MM"` (for display) |
| `is_enabled` | INTEGER | `1` = active, `0` = paused |
| `last_fired_at` | TEXT | ISO timestamp of last execution |

---

## Cron Expression Format

Cron expressions are built from `time_of_day` + `days_of_week`:

```
"30 7 * * 1,2,3,4,5"
 │  │   │   └── Mon–Fri (0=Sun … 6=Sat)
 │  └───── Hour 7 (07:xx)
 └──────── Minute 30
```

- An empty `days_of_week` array means every day (`*`).
- All schedules are evaluated in the **Asia/Kolkata timezone** (matches the Hub's local clock).

---

## Scheduler Lifecycle

```
server.js boots
  │
  ├─ Phase A: Express + WebSocket start instantly
  ├─ Phase B: initMatter() background
  └─ initScheduler() — synchronous, safe (only reads from DB)
       └─ Fetches all is_enabled=1 schedules
       └─ Registers each as a node-cron task → Map<id, Task>

Schedule fires (cron tick)
  │
  ├─ setFeatureValue(device_id, feature_id, value, user_id)
  │    └─ Matter command → SQLite update → DEVICE_STATE_CHANGED broadcast
  ├─ stmtSetLastFired.run(now, id)
  ├─ broadcast({ type: 'SCHEDULE_FIRED', scheduleId, last_fired_at })
  └─ createNotification({ ... category: 'device' })

SIGINT / SIGTERM
  └─ stopScheduler() — stops all cron tasks, clears job Map
  └─ db.close()
```

---

## REST API

All routes require authentication (`Authorization: Bearer <token>`).

| Method | Path | Description |
|:--|:--|:--|
| `GET` | `/api/v1/automations` | List all schedules for user |
| `GET` | `/api/v1/automations/:id` | Get a specific schedule |
| `POST` | `/api/v1/automations` | Create a new schedule |
| `PATCH` | `/api/v1/automations/:id` | Update name/time/days/value |
| `PATCH` | `/api/v1/automations/:id/toggle` | Pause or resume |
| `DELETE` | `/api/v1/automations/:id` | Delete and stop cron job |

### POST body (create)
```json
{
  "name": "Morning Fan",
  "device_id": "uuid-of-fan",
  "feature_id": "uuid-of-power-feature",
  "value": "ON",
  "days_of_week": [1, 2, 3, 4, 5],
  "time_of_day": "07:30"
}
```

---

## WebSocket Events

| Event Type | Payload | Description |
|:--|:--|:--|
| `SCHEDULE_FIRED` | `{ scheduleId, last_fired_at }` | Broadcast when a cron job fires (all clients) |

The dashboard's `App.tsx` listens for `SCHEDULE_FIRED` and dispatches `scheduleFired()` into `automationSlice` to update `last_fired_at` in real-time.

---

## Frontend Architecture

| Layer | File | Responsibility |
|:--|:--|:--|
| API Client | `api/automation.api.ts` | HTTP calls to `/api/v1/automations` |
| Redux Slice | `store/automationSlice.ts` | Schedules state, optimistic toggle/delete |
| Page | `pages/Automations.tsx` | Schedule list + rule-builder drawer |
| Navigation | `components/Sidebar.tsx` | Clock icon → `/automations` |

### Optimistic UI
- **Toggle**: `is_enabled` flips immediately in the store; server call happens in background.
- **Delete**: Card is removed from the list immediately; server call happens in background.

---

## Design Standards
- **Timezone**: All cron evaluation is in `Asia/Kolkata` (Hub local time).
- **Error Notification**: If a schedule fires and the Matter command fails, a `system` category notification is sent to the user.
- **Device Deletion**: `ON DELETE CASCADE` on `schedules.device_id` ensures schedules are automatically purged when a device is removed.
- **Docs-First**: Update this file whenever the data model or scheduler contract changes.
