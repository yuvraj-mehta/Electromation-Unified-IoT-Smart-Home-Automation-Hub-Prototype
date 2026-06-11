/**
 * store/automationSlice.ts
 * Verbatim from web dashboard — no changes needed (pure Redux, no web APIs).
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { automationApi } from '../api/automation.api';
import type { Schedule } from '../api/types';

interface AutomationState {
  schedules: Schedule[];
  loading: boolean;
  error: string | null;
}

const initialState: AutomationState = {
  schedules: [],
  loading: false,
  error: null,
};

export const fetchSchedules = createAsyncThunk(
  'automation/fetchAll',
  async () => automationApi.getAll(),
);

export const createScheduleThunk = createAsyncThunk(
  'automation/create',
  async (payload: Parameters<typeof automationApi.create>[0]) =>
    automationApi.create(payload),
);

export const updateScheduleThunk = createAsyncThunk(
  'automation/update',
  async ({ id, payload }: { id: string; payload: Parameters<typeof automationApi.update>[1] }) =>
    automationApi.update(id, payload),
);

export const toggleScheduleThunk = createAsyncThunk(
  'automation/toggle',
  async ({ id, is_enabled }: { id: string; is_enabled: boolean }) =>
    automationApi.toggle(id, is_enabled),
);

export const deleteScheduleThunk = createAsyncThunk(
  'automation/delete',
  async (id: string) => {
    await automationApi.delete(id);
    return id;
  },
);

const automationSlice = createSlice({
  name: 'automation',
  initialState,
  reducers: {
    scheduleFired: (state, action: PayloadAction<{ scheduleId: string; last_fired_at: string; is_enabled?: number; deleted?: boolean }>) => {
      if (action.payload.deleted) {
        state.schedules = state.schedules.filter(x => x.id !== action.payload.scheduleId);
        return;
      }
      const s = state.schedules.find(x => x.id === action.payload.scheduleId);
      if (s) {
        s.last_fired_at = action.payload.last_fired_at;
        if (action.payload.is_enabled !== undefined) {
          s.is_enabled = action.payload.is_enabled;
        }
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSchedules.pending,   (state) => { state.loading = true; })
      .addCase(fetchSchedules.fulfilled, (state, action) => {
        state.loading = false;
        state.schedules = action.payload;
      })
      .addCase(fetchSchedules.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Failed to load schedules';
      })
      .addCase(createScheduleThunk.fulfilled, (state, action) => {
        state.schedules.push(action.payload);
      })
      .addCase(updateScheduleThunk.fulfilled, (state, action) => {
        const idx = state.schedules.findIndex(s => s.id === action.payload.id);
        if (idx !== -1) state.schedules[idx] = action.payload;
      })
      .addCase(toggleScheduleThunk.pending, (state, action) => {
        const s = state.schedules.find(x => x.id === action.meta.arg.id);
        if (s) s.is_enabled = action.meta.arg.is_enabled ? 1 : 0;
      })
      .addCase(toggleScheduleThunk.fulfilled, (state, action) => {
        const idx = state.schedules.findIndex(s => s.id === action.payload.id);
        if (idx !== -1) state.schedules[idx] = action.payload;
      })
      .addCase(toggleScheduleThunk.rejected, (state, action) => {
        state.error = action.error.message ?? 'Toggle failed';
      })
      .addCase(deleteScheduleThunk.pending, (state, action) => {
        state.schedules = state.schedules.filter(s => s.id !== action.meta.arg);
      })
      .addCase(deleteScheduleThunk.rejected, (state, action) => {
        state.error = action.error.message ?? 'Delete failed';
      });
  },
});

export const { scheduleFired } = automationSlice.actions;
export default automationSlice.reducer;
