# Frontend: Notification System

This document outlines the state management and real-time delivery patterns for user notifications in the Electromation dashboard.

## Overview

The notification system provides persistent alerts and real-time system feedback (e.g., hardware errors). It is backed by a SQLite table on the server and synchronized via WebSockets.

## State Management (`notificationSlice.ts`)

We use a dedicated Redux slice to manage notifications. To ensure a "Premium" feel, we implement **Optimistic UI** for all user actions.

### Data Model
```typescript
interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  category: 'security' | 'energy' | 'system' | 'device';
  icon: string;
  is_read: number;      // 0 or 1
  device_id?: string;   // Optional: links to a physical device
  endpoint_id?: number; // Optional: links to a specific Matter endpoint
  created_at: string;
}
```

### Optimistic UI Pattern
User interactions (marking read, deleting) are handled in the `pending` phase of Redux Thunks. This results in zero perceived latency.

```typescript
// Example from notificationSlice.ts
.addCase(markReadThunk.pending, (state, action) => {
  const item = state.items.find(n => n.id === action.meta.arg);
  if (item) item.is_read = 1; // Update instantly
})
```

## Real-time Delivery (WebSockets)

Notifications are pushed from the server using the `NEW_NOTIFICATION` event type.

### Listener Configuration
The main listener is registered in `App.tsx` and dispatches new alerts directly to the `notificationSlice`.

```typescript
useEffect(() => {
  const unsub = wsClient.addListener((event: WsEvent) => {
    if (event.type === 'NEW_NOTIFICATION' && event.notification) {
      dispatch(addNotification(event.notification));
    }
  });
  return unsub;
}, [dispatch]);
```

## UI Components

- **`Notifications.tsx`**: The primary list view. It groups alerts by "New" and "Earlier" and uses `framer-motion` for smooth entry/exit animations.
- **Categorization**: Styles (colors/icons) are derived from the `category` field to provide immediate visual context.

## Retention Policy & Persistence
To maintain hub performance and database efficiency, a strict **200-alert retention limit** is enforced per user.

- **Automated Purging**: The server executes a `purgeOldNotifications` method during each `NEW_NOTIFICATION` event if the user's alert count exceed 200.
- **Database Indexing**: The `notifications` table is indexed on `user_id` and `is_read` to ensure sub-millisecond query results even at maximum capacity.

## Performance Standards
- **Latency**: Sub-50ms perceived latency for all user interactions (Read/Delete) via Optimistic UI.
- **Real-time Sync**: 100% delivery guarantee via state-synced WebSocket events.

## Best Practices
- **Docs-First**: Always update this file when the storage schema or delivery logic changes.
- **Error Reporting**: Hardware failures MUST trigger a `system` or `security` notification to fulfill the project's Error Reporting Protocol.
