# Phase 3: Time-Based Scheduled Automations

This document summarizes the technical outcomes of Phase 3, introducing a full schedule-driven automation engine to the Electromation Hub.

---

## ⏰ Schedule-Driven Automation Engine

The Hub can now execute device commands automatically at a configured time of day, without any user interaction and without requiring sensors.

### Backend

- **`schedules` SQLite Table**: Persists user-defined rules. Key columns: `device_id`, `feature_id`, `value`, `cron_expression`, `days_of_week`, `time_of_day`, `is_enabled`, `last_fired_at`. Cascade-deletes with their parent device and user.
- **`node-cron` Scheduler** (`automation.service.js`):
  - `initScheduler()` — runs on server boot, loads all `is_enabled=1` rows, registers live cron jobs into an in-memory `Map<id, Task>`.
  - `stopScheduler()` — called in `SIGINT/SIGTERM` handler, cleanly stops all tasks before `db.close()`.
  - On each CRUD operation (create/update/toggle/delete), the relevant cron job is immediately re-registered or destroyed — no restart required.
- **Zero New Hardware Code**: Schedule execution calls the existing `setFeatureValue()` path, which dispatches to `matterController.js`, updates SQLite, and broadcasts `DEVICE_STATE_CHANGED`. Automations use the full existing pipeline for free.
- **`SCHEDULE_FIRED` WebSocket Event**: Broadcast when a schedule fires, carries `scheduleId` and `last_fired_at` — keeps the dashboard live without polling.
- **Error Notification Protocol**: If a Matter command fails during schedule execution, a `system` notification is automatically sent to the device owner.
- **REST API** (`/api/v1/automations`): Full CRUD — create, list, update, toggle (pause/resume), delete. All routes require authentication.

### Frontend

- **`automationSlice.ts`**: Redux slice with **optimistic toggle** (flips `is_enabled` instantly, reverts on failure) and **optimistic delete** (removes card immediately).
- **`Automations.tsx`**: Premium schedule page featuring:
  - Schedule cards with large time display, day-of-week pill row, action badge, `last_fired_at` label, live toggle, and delete button.
  - Empty state with illustrated CTA.
  - Slide-up rule-builder drawer with context-aware value inputs (ON/OFF for power, speed presets for fans, slider for brightness, color picker for color).
- **Sidebar**: Clock icon navigation link to `/automations`.
- **`App.tsx`**: `fetchSchedules()` on auth, `SCHEDULE_FIRED` WS handler dispatching `scheduleFired()` to update `last_fired_at` in real-time.

---

## ✅ Current Milestone Status

- **Automation Engine**: 100% Functional (create, schedule, fire, notify, toggle, delete).
- **Dashboard Parity**: 100% Wired (`automationSlice` ↔ REST API ↔ WebSocket).
- **Documentation**: 100% Synchronized (Gold Master Status).

---

**Previous Milestone**: **[Phase 2: Hardware Depth & Hardening](file:///Users/yuvrajmehta/Desktop/electromation/docs/roadmap/phase-2-summary.md)**.
**Next Milestone**: **[Phase 4: Energy Insights & Hub Intelligence](file:///Users/yuvrajmehta/Desktop/electromation/docs/roadmap/detailed-roadmap.md#phase-4-energy-insights--hub-intelligence)**.
