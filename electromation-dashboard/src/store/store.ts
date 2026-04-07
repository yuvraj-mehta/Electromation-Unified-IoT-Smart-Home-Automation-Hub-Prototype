/**
 * src/store/store.ts
 *
 * Redux store — adds new server-wired slices while keeping
 * the legacy deviceSlice for notifications/statistics until Phase 2.
 */

import { configureStore } from '@reduxjs/toolkit';
import appReducer      from './deviceSlice';        // legacy: notifications, statistics, mock devices
import authReducer     from './authSlice';           // NEW: server auth
import deviceApiReducer from './deviceApiSlice';    // NEW: server devices + WS
import roomReducer      from './roomSlice';           // NEW: server rooms
import notificationReducer from './notificationSlice'; // NEW: server notifications

export const store = configureStore({
  reducer: {
    app:       appReducer,
    auth:      authReducer,
    deviceApi:     deviceApiReducer,
    rooms:         roomReducer,
    notifications: notificationReducer,
  },
});

export type RootState   = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
