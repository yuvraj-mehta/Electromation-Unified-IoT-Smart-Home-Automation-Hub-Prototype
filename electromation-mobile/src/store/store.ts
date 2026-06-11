/**
 * src/store/store.ts — Redux store
 * Verbatim from web dashboard — no changes needed.
 */

import { configureStore } from '@reduxjs/toolkit';
import appReducer          from './deviceSlice';
import authReducer         from './authSlice';
import deviceApiReducer    from './deviceApiSlice';
import roomReducer         from './roomSlice';
import notificationReducer from './notificationSlice';
import automationReducer   from './automationSlice';

export const store = configureStore({
  reducer: {
    app:           appReducer,
    auth:          authReducer,
    deviceApi:     deviceApiReducer,
    rooms:         roomReducer,
    notifications: notificationReducer,
    automation:    automationReducer,
  },
});

export type RootState   = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
