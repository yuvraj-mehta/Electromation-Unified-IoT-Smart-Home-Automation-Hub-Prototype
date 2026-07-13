/**
 * src/store/deviceApiSlice.ts
 *
 * Server-wired device state. Replaces the static mock devices in deviceSlice.
 * Handles: loading devices from REST API, real-time WS updates, feature control.
 *
 * FUTURE WORK (Phase 2):
 *   - Fan, TV, Lock, Curtains, CCTV, Router, Sprinkler device types
 *     (server currently only supports 'light'. Other types display as
 *      DevicePlaceholder with a Phase 3/5 Backlog status)
 */

import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { deviceApi } from '../api/device.api';
import type { Device, DeviceFeature } from '../api/types';

// ─── State ───────────────────────────────────────────────────────────────────

interface DeviceApiState {
  devices: Record<string, Device>;   // keyed by device.id
  rooms: string[];                    // room names derived from server rooms (see roomSlice)
  loading: boolean;
  error: string | null;
  wsConnected: boolean;
}

const initialState: DeviceApiState = {
  devices: {},
  rooms: [],
  loading: false,
  error: null,
  wsConnected: false,
};

// ─── Thunks ───────────────────────────────────────────────────────────────────

export const fetchDevices = createAsyncThunk(
  'deviceApi/fetchAll',
  async (roomId?: string) => deviceApi.getAll(roomId),
);

export const createDevice = createAsyncThunk(
  'deviceApi/create',
  async (
    data: {
      name: string;
      type?: string;           // optional — server infers from clusters when matter_node_id present
      brand?: string;
      room_id?: string;
      matter_node_id?: string;
      nickname?: string;
      icon?: string;
    },
    { rejectWithValue },
  ) => {
    try {
      return await deviceApi.create(data as any);
    } catch (e: any) {
      return rejectWithValue(e.message ?? 'Failed to create device');
    }
  },
);

export const setFeatureValue = createAsyncThunk(
  'deviceApi/setFeature',
  async (
    { deviceId, featureId, value }: { deviceId: string; featureId: string; value: string | number },
    { rejectWithValue },
  ) => {
    try {
      return await deviceApi.setFeature(deviceId, featureId, value);
    } catch (e: any) {
      return rejectWithValue(e.message ?? 'Failed to set feature value');
    }
  },
);

export const updateDeviceRecord = createAsyncThunk(
  'deviceApi/update',
  async (
    { id, data }: { id: string; data: Partial<Device> },
    { rejectWithValue },
  ) => {
    try {
      return await deviceApi.update(id, data);
    } catch (e: any) {
      return rejectWithValue(e.message ?? 'Failed to update device');
    }
  },
);

export const deleteDeviceRecord = createAsyncThunk(
  'deviceApi/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await deviceApi.delete(id);
      return id;
    } catch (e: any) {
      return rejectWithValue(e.message ?? 'Failed to delete device');
    }
  },
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const deviceApiSlice = createSlice({
  name: 'deviceApi',
  initialState,
  reducers: {
    /** Called by the WebSocket middleware when DEVICE_STATE_CHANGED arrives */
    wsUpdateDevice: (
      state,
      action: PayloadAction<{ deviceId: string; features: DeviceFeature[]; is_online?: number }>,
    ) => {
      const dev = state.devices[action.payload.deviceId];
      if (dev) {
        dev.features = action.payload.features;
        dev.is_online = action.payload.is_online ?? 1;
      }
    },
    setWsConnected: (state, a: PayloadAction<boolean>) => {
      state.wsConnected = a.payload;
    },
    upsertDevice: (state, a: PayloadAction<Device>) => {
      state.devices[a.payload.id] = a.payload;
    },
    removeDevice: (state, a: PayloadAction<string>) => {
      delete state.devices[a.payload];
    },
    /** Delta update for a single feature (Audit 2.0 optimization) */
    wsUpdateFeature: (
      state,
      action: PayloadAction<{ deviceId: string; featureId: string; value: string; last_updated: string }>,
    ) => {
      const dev = state.devices[action.payload.deviceId];
      if (dev && dev.features) {
        const feature = dev.features.find(f => f.id === action.payload.featureId);
        if (feature) {
          feature.current_value = action.payload.value;
          feature.last_updated = action.payload.last_updated;
        }
        // Implicitly mark online: if a device is sending feature telemetry,
        // it must by definition be online and reachable.
        dev.is_online = 1;
      }
    },
  },
  extraReducers: (b) => {
    // fetchDevices
    b.addCase(fetchDevices.pending,   (state) => { state.loading = true; state.error = null; });
    b.addCase(fetchDevices.fulfilled, (state, a) => {
      state.loading = false;
      state.devices = Object.fromEntries(a.payload.map(d => [d.id, d]));
    });
    b.addCase(fetchDevices.rejected,  (state, a) => {
      state.loading = false;
      state.error = a.error.message ?? 'Failed to load devices';
    });

    // createDevice
    b.addCase(createDevice.fulfilled, (state, a) => {
      state.devices[a.payload.id] = a.payload;
    });

    // setFeatureValue
    b.addCase(updateDeviceRecord.fulfilled, (state, a) => {
      state.devices[a.payload.id] = a.payload;
    });
    b.addCase(setFeatureValue.fulfilled, (state, a) => {
      state.devices[a.payload.id] = a.payload;
    });

    // deleteDeviceRecord
    b.addCase(deleteDeviceRecord.fulfilled, (state, a) => {
      delete state.devices[a.payload];
    });
  },
});

export const { wsUpdateDevice, wsUpdateFeature, setWsConnected, upsertDevice, removeDevice } = deviceApiSlice.actions;

export const selectDevicesMap = (state: { deviceApi: DeviceApiState }) => state.deviceApi.devices;
export const selectDevicesArray = createSelector(
  [selectDevicesMap],
  (devicesMap) => Object.values(devicesMap)
);

export default deviceApiSlice.reducer;
