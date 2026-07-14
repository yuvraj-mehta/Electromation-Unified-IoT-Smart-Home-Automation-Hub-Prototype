/**
 * src/store/deviceApiSlice.ts
 * Verbatim from web dashboard — no changes needed (pure Redux, no web APIs).
 */

import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { deviceApi } from '../api/device.api';
import type { Device, DeviceFeature } from '../api/types';

interface DeviceApiState {
  devices: Record<string, Device>;
  rooms: string[];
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

export const fetchDevices = createAsyncThunk(
  'deviceApi/fetchAll',
  async (roomId?: string) => deviceApi.getAll(roomId),
);

export const createDevice = createAsyncThunk(
  'deviceApi/create',
  async (
    data: {
      name: string;
      type?: string;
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
    { id, data }: { id: string; data: { name?: string; nickname?: string; brand?: string; room_id?: string | null; icon?: string; } },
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

const deviceApiSlice = createSlice({
  name: 'deviceApi',
  initialState,
  reducers: {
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
        dev.is_online = 1;
      }
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchDevices.pending,   (state) => { state.loading = true; state.error = null; });
    b.addCase(fetchDevices.fulfilled, (state, a) => {
      state.loading = false;
      state.devices = Object.fromEntries(a.payload.map(d => [d.id, d]));
    });
    b.addCase(fetchDevices.rejected,  (state, a) => {
      state.loading = false;
      state.error = a.error.message ?? 'Failed to load devices';
    });
    b.addCase(createDevice.fulfilled, (state, a) => {
      state.devices[a.payload.id] = a.payload;
    });
    b.addCase(updateDeviceRecord.fulfilled, (state, a) => {
      state.devices[a.payload.id] = a.payload;
    });
    b.addCase(setFeatureValue.fulfilled, (state, a) => {
      state.devices[a.payload.id] = a.payload;
    });
    b.addCase(setFeatureValue.rejected, (state, a) => {
      state.error = (a.payload as string) || a.error.message || 'Failed to update device';
    });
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
