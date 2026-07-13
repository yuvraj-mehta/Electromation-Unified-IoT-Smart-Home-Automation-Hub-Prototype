/**
 * src/store/authSlice.ts
 *
 * Handles login, signup, logout, and current user state.
 * Replaces the old isAuthenticated + hardcoded-user logic in deviceSlice.
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../api/auth.api';
import { userApi } from '../api/user.api';
import { tokenStore } from '../api/client';
import { wsClient } from '../api/websocket';
import type { AuthUser } from '../api/types';

// ─── State ──────────────────────────────────────────────────────────────────

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  setupRequired: boolean | null; // null = not yet checked
  loading: boolean;
  error: string | null;
}

const storedUserRaw = localStorage.getItem('elec_user');
let storedUser: AuthUser | null = null;
try { if (storedUserRaw) storedUser = JSON.parse(storedUserRaw); } catch { /**/ }

const initialState: AuthState = {
  user: storedUser,
  isAuthenticated: !!tokenStore.getAccess() && !!storedUser,
  setupRequired: null,
  loading: false,
  error: null,
};

// ─── Thunks ─────────────────────────────────────────────────────────────────

export const checkSetup = createAsyncThunk('auth/checkSetup', async () => {
  const { setup_required } = await authApi.checkSetup();
  return setup_required;
});

export const loginThunk = createAsyncThunk(
  'auth/login',
  async (creds: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const data = await authApi.login(creds);
      return data;
    } catch (e: any) {
      return rejectWithValue(e.message ?? 'Login failed');
    }
  },
);

export const signupThunk = createAsyncThunk(
  'auth/signup',
  async (
    data: { firstname: string; lastname?: string; email: string; password: string },
    { rejectWithValue },
  ) => {
    try {
      const res = await authApi.signup(data);
      return res;
    } catch (e: any) {
      return rejectWithValue(e.message ?? 'Signup failed');
    }
  },
);

export const logoutThunk = createAsyncThunk('auth/logout', async () => {
  try { await authApi.logout(); } catch { /**/ }
  tokenStore.clear();
  wsClient.disconnect();
});

export const updateProfileThunk = createAsyncThunk(
  'auth/updateProfile',
  async (data: Partial<AuthUser>, { rejectWithValue }) => {
    try {
      const res = await userApi.updateMe(data);
      return res;
    } catch (e: any) {
      return rejectWithValue(e.message ?? 'Update failed');
    }
  },
);

export const updatePasswordThunk = createAsyncThunk(
  'auth/updatePassword',
  async (data: { current_password: string; new_password: string }, { rejectWithValue }) => {
    try {
      const res = await userApi.changePassword(data);
      return res;
    } catch (e: any) {
      return rejectWithValue(e.message ?? 'Password update failed');
    }
  },
);

// ─── Slice ───────────────────────────────────────────────────────────────────

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<AuthUser>) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      localStorage.setItem('elec_user', JSON.stringify(action.payload));
    },
    clearAuth: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      tokenStore.clear();
    },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (b) => {
    // ── checkSetup
    b.addCase(checkSetup.fulfilled, (state, a) => { state.setupRequired = a.payload; });

    // ── login
    b.addCase(loginThunk.pending,   (state) => { state.loading = true;  state.error = null; });
    b.addCase(loginThunk.fulfilled, (state, a) => {
      state.loading = false;
      const { access_token, refresh_token, ...user } = a.payload;
      state.user = user;
      state.isAuthenticated = true;
      console.log("LOGIN PAYLOAD:", a.payload); tokenStore.setTokens(access_token, refresh_token); console.log("STORED TOKEN:", tokenStore.getAccess());
      localStorage.setItem('elec_user', JSON.stringify(user));
      localStorage.setItem('elec_auth', 'true');
      wsClient.connect();
    });
    b.addCase(loginThunk.rejected,  (state, a) => {
      state.loading = false;
      state.error = a.payload as string;
    });

    // ── signup
    b.addCase(signupThunk.pending,   (state) => { state.loading = true;  state.error = null; });
    b.addCase(signupThunk.fulfilled, (state, a) => {
      state.loading = false;
      const { access_token, refresh_token, ...user } = a.payload;
      state.user = user;
      state.isAuthenticated = true;
      console.log("LOGIN PAYLOAD:", a.payload); tokenStore.setTokens(access_token, refresh_token); console.log("STORED TOKEN:", tokenStore.getAccess());
      localStorage.setItem('elec_user', JSON.stringify(user));
      localStorage.setItem('elec_auth', 'true');
      wsClient.connect();
    });
    b.addCase(signupThunk.rejected,  (state, a) => {
      state.loading = false;
      state.error = a.payload as string;
    });

    // ── logout
    b.addCase(logoutThunk.fulfilled, (state) => {
      state.user = null;
      state.isAuthenticated = false;
    });

    // ── updateProfile
    b.addCase(updateProfileThunk.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    b.addCase(updateProfileThunk.fulfilled, (state, a: PayloadAction<AuthUser>) => {
      state.loading = false;
      state.user = a.payload;
      localStorage.setItem('elec_user', JSON.stringify(a.payload));
    });
    b.addCase(updateProfileThunk.rejected, (state, a) => {
      state.loading = false;
      state.error = a.payload as string;
    });

    // ── updatePassword
    b.addCase(updatePasswordThunk.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    b.addCase(updatePasswordThunk.fulfilled, (state) => {
      state.loading = false;
    });
    b.addCase(updatePasswordThunk.rejected, (state, a) => {
      state.loading = false;
      state.error = a.payload as string;
    });
  },
});

export const { setUser, clearAuth, clearError } = authSlice.actions;
export default authSlice.reducer;
