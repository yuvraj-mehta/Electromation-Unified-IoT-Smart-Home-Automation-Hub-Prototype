/**
 * src/store/roomSlice.ts — Room list from server
 * Verbatim from web dashboard — no changes needed.
 */
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { roomApi } from '../api/room.api';
import type { Room } from '../api/types';

interface RoomState {
  rooms: Room[];
  loading: boolean;
  error: string | null;
}

const initialState: RoomState = { rooms: [], loading: false, error: null };

export const fetchRooms = createAsyncThunk('rooms/fetchAll', () => roomApi.getAll());

export const createRoom = createAsyncThunk(
  'rooms/create',
  (data: { name: string; icon?: string }) => roomApi.create(data),
);

export const updateRoom = createAsyncThunk(
  'rooms/update',
  ({ id, data }: { id: string; data: { name?: string; icon?: string } }) =>
    roomApi.update(id, data),
);

export const deleteRoom = createAsyncThunk('rooms/delete', async (id: string) => {
  await roomApi.delete(id);
  return id;
});

const roomSlice = createSlice({
  name: 'rooms',
  initialState,
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchRooms.pending,   (s) => { s.loading = true; s.error = null; });
    b.addCase(fetchRooms.fulfilled, (s, a) => { s.loading = false; s.rooms = a.payload; });
    b.addCase(fetchRooms.rejected,  (s, a) => { s.loading = false; s.error = a.error.message ?? 'Failed'; });
    b.addCase(createRoom.fulfilled, (s, a) => { s.rooms.push(a.payload); });
    b.addCase(updateRoom.fulfilled, (s, a) => {
      const idx = s.rooms.findIndex(r => r.id === a.payload.id);
      if (idx !== -1) s.rooms[idx] = a.payload;
    });
    b.addCase(deleteRoom.fulfilled, (s, a) => {
      s.rooms = s.rooms.filter(r => r.id !== a.payload);
    });
  },
});

export default roomSlice.reducer;
