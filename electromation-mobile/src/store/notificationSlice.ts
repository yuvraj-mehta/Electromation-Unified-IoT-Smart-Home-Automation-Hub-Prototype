/**
 * store/notificationSlice.ts
 * Verbatim from web dashboard — no changes needed (pure Redux, no web APIs).
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { notificationApi } from '../api/notification.api';
import type { Notification } from '../api/types';

interface NotificationState {
  items: Notification[];
  loading: boolean;
  error: string | null;
}

const initialState: NotificationState = {
  items: [],
  loading: false,
  error: null,
};

export const fetchNotifications = createAsyncThunk(
  'notifications/fetchAll',
  async () => notificationApi.getAll(),
);

export const markReadThunk = createAsyncThunk(
  'notifications/markRead',
  async (id: string) => {
    await notificationApi.markRead(id);
    return id;
  },
);

export const markAllReadThunk = createAsyncThunk(
  'notifications/markAllRead',
  async () => { await notificationApi.markAllRead(); },
);

export const deleteNotificationThunk = createAsyncThunk(
  'notifications/delete',
  async (id: string) => {
    await notificationApi.delete(id);
    return id;
  },
);

export const clearAllNotificationsThunk = createAsyncThunk(
  'notifications/clearAll',
  async () => { await notificationApi.clearAll(); },
);

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    addNotification: (state, action: PayloadAction<Notification>) => {
      const exists = state.items.some(n => n.id === action.payload.id);
      if (exists) return;
      state.items.unshift(action.payload);
      if (state.items.length > 100) state.items.pop();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending,   (state) => { state.loading = true; })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        if (Array.isArray(action.payload)) {
          state.items = action.payload;
        } else {
          state.error = 'Invalid data format received from server';
        }
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch notifications';
      })
      .addCase(markReadThunk.pending, (state, action) => {
        const item = state.items.find(n => n.id === action.meta.arg);
        if (item) item.is_read = 1;
      })
      .addCase(markAllReadThunk.pending, (state) => {
        state.items.forEach(n => { n.is_read = 1; });
      })
      .addCase(deleteNotificationThunk.pending, (state, action) => {
        state.items = state.items.filter(n => n.id !== action.meta.arg);
      })
      .addCase(clearAllNotificationsThunk.pending, (state) => {
        state.items = [];
      });
  },
});

export const { addNotification } = notificationSlice.actions;
export default notificationSlice.reducer;
