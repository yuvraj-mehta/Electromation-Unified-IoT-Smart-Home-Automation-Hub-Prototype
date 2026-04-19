/**
 * store/notificationSlice.ts
 *
 * Manages the state of user notifications, syncing with the backend API.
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

// ─── Async Thunks ─────────────────────────────────────────────────────────

export const fetchNotifications = createAsyncThunk(
  'notifications/fetchAll',
  async () => {
    return await notificationApi.getAll();
  }
);

export const markReadThunk = createAsyncThunk(
  'notifications/markRead',
  async (id: string) => {
    await notificationApi.markRead(id);
    return id;
  }
);

export const markAllReadThunk = createAsyncThunk(
  'notifications/markAllRead',
  async () => {
    await notificationApi.markAllRead();
  }
);

export const deleteNotificationThunk = createAsyncThunk(
  'notifications/delete',
  async (id: string) => {
    await notificationApi.delete(id);
    return id;
  }
);

export const clearAllNotificationsThunk = createAsyncThunk(
  'notifications/clearAll',
  async () => {
    await notificationApi.clearAll();
  }
);

// ─── Slice ───────────────────────────────────────────────────────────────

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    /**
     * Called when a NEW_NOTIFICATION arrives via WebSocket.
     */
    addNotification: (state, action: PayloadAction<Notification>) => {
      // 🛡️ Deduplication: Avoid adding the same notification ID twice
      const exists = state.items.some(n => n.id === action.payload.id);
      if (exists) return;

      // Add to front of list
      state.items.unshift(action.payload);
      // Keep only last 100 for performance
      if (state.items.length > 100) {
        state.items.pop();
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch All
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        // 🛡️ Guard: Ensure payload is an array to prevent "disappearing notifications" if API structure changes
        if (Array.isArray(action.payload)) {
          state.items = action.payload;
        } else {
          console.error('[NotificationSlice] Received non-array payload:', action.payload);
          state.error = 'Invalid data format received from server';
        }
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch notifications';
      })
      // Mark Read
      .addCase(markReadThunk.pending, (state, action) => {
        // Optimistic Update: Mark as read immediately
        const item = state.items.find(n => n.id === action.meta.arg);
        if (item) item.is_read = 1;
      })
      .addCase(markReadThunk.rejected, (state, action) => {
        state.error = action.error.message || 'Failed to mark read';
        // Potential Revert: In a robust app, we'd store the prev state. 
        // For now, we rely on the next fetch or the fact that most Hub actions succeed.
      })
      // Mark All Read
      .addCase(markAllReadThunk.pending, (state) => {
        // Optimistic All Read
        state.items.forEach(n => { n.is_read = 1; });
      })
      // Delete
      .addCase(deleteNotificationThunk.pending, (state, action) => {
        // Optimistic Delete: Remove immediately
        state.items = state.items.filter(n => n.id !== action.meta.arg);
      })
      .addCase(deleteNotificationThunk.rejected, (state, action) => {
        state.error = action.error.message || 'Failed to delete';
      })
      // Clear All
      .addCase(clearAllNotificationsThunk.pending, (state) => {
        state.items = [];
      });
  },
});

export const { addNotification } = notificationSlice.actions;
export default notificationSlice.reducer;
