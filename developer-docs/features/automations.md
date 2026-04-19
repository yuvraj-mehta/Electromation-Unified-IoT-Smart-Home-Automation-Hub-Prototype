# Feature: Advanced Automation Engine (Phase 4)

This document describes the architecture of the Electromation Hub's Advanced Automation Engine — a flexible, localized system that supports multi-device routines, astronomical timing, and one-off execution.

---

## Overview

Automations (Routines) are rules that describe environmental shifts:

> **"Every weekday at Sunset → Turn OFF Patio Lights AND Set Indoor Lights to Warm White"**

The engine is built for **100% local execution**. It utilizes `node-cron` for scheduling and `SunCalc` for real-time astronomical event tracking.

---

## Data Model (`schedules` table)

| Column | Type | Description |
|:--|:--|:--|
| `id` | TEXT PK | UUID |
| `name` | TEXT | Human label ("Movie Night") |
| `type` | TEXT | Trigger category: `time`, `sunrise`, `sunset`, `timer` |
| `device_id` | TEXT FK | Primary target (NULL for routines) |
| `actions` | TEXT | JSON array of `{device_id, feature_id, value}` |
| `cron_expression` | TEXT | Cron string (used for `time` type) |
| `days_of_week` | TEXT | JSON array `[0,1..6]` (0=Sunday) |
| `time_of_day` | TEXT | Trigger marker (`HH:MM` or ISO timestamp for timers) |
| `is_enabled` | INTEGER | Active status (`1` or `0`) |
| `is_one_off` | INTEGER | `1` = Disable automatically after firing |
| `last_fired_at` | TEXT | ISO timestamp of last execution |

---

## Trigger Types

### 1. Standard Time (`time`)
Uses a standard cron tick. The UI builds the cron expression from `time_of_day` and `days_of_week`.

### 2. Astronomical Events (`sunrise` / `sunset`)
Dynamic triggers that adjust daily. 
- **Mechanism**: The Hub runs a "Sun Master" job at 00:05 daily.
- **Library**: `SunCalc` calculates events based on hardcoded Hub coordinates.
- **Execution**: A one-off timer is scheduled each morning for the specific event time.

### 3. Delays & One-Offs (`timer`)
Absolute triggers for a specific timestamp.
- **Status**: The `is_one_off` flag ensures these disappear from the active schedule after execution.

---

## Routines & Multi-Action Logic

Phase 4 introduced the **Routine** concept. A single schedule can now target multiple devices simultaneously by iterating through the `actions` JSON array.

```javascript
// Example Execution Loop
for (const action of schedule.actions) {
  await setFeatureValue(action.device_id, action.feature_id, action.value, user_id);
}
```

---

## REST API (`/api/v1/automations`)

| Method | Path | Description |
|:--|:--|:--|
| `GET` | `/api/v1/automations` | List all routines |
| `POST` | `/api/v1/automations` | Create a routine |
| `PATCH` | `/api/v1/automations/:id` | Update logic/actions |
| `DELETE` | `/api/v1/automations/:id` | Purge routine |

### Routine POST body
```json
{
  "name": "Evening Warmth",
  "type": "sunset",
  "days_of_week": [1, 2, 3, 4, 5],
  "is_one_off": false,
  "actions": [
    { "device_id": "dev-1", "feature_id": "power-1", "value": "ON" },
    { "device_id": "dev-2", "feature_id": "brighness-1", "value": "20" }
  ]
}
```

---

## WebSocket Lifecycle

1. **`SCHEDULE_FIRED`**: Broadcast when a routine executes.
   - **Payload**: `{ scheduleId, last_fired_at, is_enabled }`
   - **UI Impact**: Updates the "Last Run" indicator and toggles the switch if it was a one-off.

---

## Implementation Standards

- **Coordinate Fallback**: Hub defaults to Mumbai coordinates for Sun events if not configured.
- **Atomic Registration**: On service restart, all enabled schedules are re-parsed into the `node-cron` registry.
- **Cascade Pruning**: If a device is deleted, any routine action referencing that device ID is still stored, but the execution loop will log a graceful warning and skip that specific action.

