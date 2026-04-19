# Data Flow Reference

## Device Command Flow

1. User action in dashboard triggers feature update request.
2. Dashboard calls `POST /api/v1/devices/:id/features/:featureId/value`.
3. Route resolves to device controller and service layer.
4. Service dispatches Matter command where applicable.
5. Device feature state is persisted in `device_features.current_value`.
6. Event bus / WebSocket broadcasts updated state.

## Commissioning Flow

1. Portal/dashboard submits pairing code to `POST /api/v1/matter/commission`.
2. Matter controller commissions node and returns node id.
3. Device and feature records are synchronized into SQLite.
4. Runtime subscriptions keep state synchronized.

## Automation Execution Flow

1. User creates schedule via `/api/v1/automations`.
2. Schedule metadata is persisted in `schedules`.
3. Executor creates/consumes queue entries in `job_queue`.
4. On execution, actions invoke device feature updates.
5. Completion updates status and emits notifications/events.

## Notification Flow

1. Domain event occurs (device/security/system/automation).
2. Notification service writes notification row.
3. WebSocket broadcast pushes event to active clients.
4. User marks read or clears via notification endpoints.
