/**
 * src/store/deviceSlice.ts — Legacy slice (notifications state shape, statistics)
 * Verbatim from web dashboard — no changes needed.
 */

import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export interface NotificationItem {
  id: string;
  title: string;
  desc: string;
  time: string;
  icon: 'camera' | 'lock' | 'download' | 'zap' | 'wifi' | 'fan' | 'light' | 'droplets';
  color: string;
  bg: string;
  isRead: boolean;
  category: 'security' | 'device' | 'system' | 'energy';
}

export interface AppState {
  notifications: NotificationItem[];
  statistics: number[];
}

const initialState: AppState = {
  notifications: [],
  statistics: [40, 60, 100, 45, 75, 30, 60, 40],
};

export const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    fluctuateStatistics: (state) => {
      state.statistics = state.statistics.map((val) => {
        const volatility = Math.floor(Math.random() * 5) - 2;
        return Math.max(10, Math.min(100, val + volatility));
      });
    },
    markNotificationRead: (state, action: PayloadAction<string>) => {
      const n = state.notifications.find((n) => n.id === action.payload);
      if (n) n.isRead = true;
    },
    markAllNotificationsRead: (state) => {
      state.notifications.forEach((n) => { n.isRead = true; });
    },
    deleteNotification: (state, action: PayloadAction<string>) => {
      state.notifications = state.notifications.filter((n) => n.id !== action.payload);
    },
    clearAllNotifications: (state) => {
      state.notifications = [];
    },
  },
});

export const {
  fluctuateStatistics,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
  clearAllNotifications,
} = appSlice.actions;
export default appSlice.reducer;
