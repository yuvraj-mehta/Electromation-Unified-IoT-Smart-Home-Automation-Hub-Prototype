/**
 * src/store/authSlice.ts
 *
 * Handles login, signup, logout, and current user state.
 *
 * RN ADAPTATIONS from web dashboard:
 *   1. localStorage → AsyncStorage (async)
 *   2. Synchronous initial state hydration removed — replaced with hydrateAuth thunk
 *   3. wsClient.connect() is now awaited (connect() is async in RN)
 *   4. window.location redirect removed — route guard in _layout handles it
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi } from '../api/auth.api';
import { userApi } from '../api/user.api';
import { tokenStore } from '../api/client';
import { wsClient } from '../api/websocket';
import type { AuthUser } from '../api/types';

// ─── State ──────────────────────────────────────────────────────────────────

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  setupRequired: boolean | null;
  loading: boolean; // true while hydrateAuth is running on boot
  error: string | null;
}

// Start unauthenticated — hydrateAuth thunk restores session asynchronously
const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  setupRequired: null,
  loading: true, // loading=true until hydrateAuth completes
  error: null,
};

// ─── Thunks ─────────────────────────────────────────────────────────────────

/**
 * hydrateAuth — Run on app mount (in root _layout).
 * Restores auth state from AsyncStorage without requiring re-login.
 */
export const hydrateAuth = createAsyncThunk('auth/hydrate', async () => {
  const [userRaw, accessToken] = await Promise.all([
    AsyncStorage.getItem('elec_user'),
    tokenStore.getAccess(),
  ]);
  if (!userRaw || !accessToken) return null;
  try {
    return JSON.parse(userRaw) as AuthUser;
  } catch {
    return null;
  }
});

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
  await tokenStore.clear();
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
      // Fire-and-forget AsyncStorage write (safe for non-critical user cache)
      AsyncStorage.setItem('elec_user', JSON.stringify(action.payload)).catch(() => {});
    },
    clearAuth: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      tokenStore.clear().catch(() => {});
    },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (b) => {
    // ── hydrateAuth (app boot session restore)
    b.addCase(hydrateAuth.pending,   (state) => { state.loading = true; });
    b.addCase(hydrateAuth.fulfilled, (state, a) => {
      state.loading = false;
      if (a.payload) {
        state.user = a.payload;
        state.isAuthenticated = true;
        wsClient.connect(); // Re-establish WS on session restore
      } else {
        state.isAuthenticated = false;
      }
    });
    b.addCase(hydrateAuth.rejected, (state) => {
      state.loading = false;
      state.isAuthenticated = false;
    });

    // ── checkSetup
    b.addCase(checkSetup.fulfilled, (state, a) => { state.setupRequired = a.payload; });

    // ── login
    b.addCase(loginThunk.pending,   (state) => { state.loading = true;  state.error = null; });
    b.addCase(loginThunk.fulfilled, (state, a) => {
      state.loading = false;
      const { access_token, refresh_token, ...user } = a.payload;
      state.user = user;
      state.isAuthenticated = true;
      // Async storage writes — fire and forget
      tokenStore.setTokens(access_token, refresh_token).catch(() => {});
      AsyncStorage.setItem('elec_user', JSON.stringify(user)).catch(() => {});
      AsyncStorage.setItem('elec_auth', 'true').catch(() => {});
      wsClient.connect();
    });
    b.addCase(loginThunk.rejected, (state, a) => {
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
      tokenStore.setTokens(access_token, refresh_token).catch(() => {});
      AsyncStorage.setItem('elec_user', JSON.stringify(user)).catch(() => {});
      AsyncStorage.setItem('elec_auth', 'true').catch(() => {});
      wsClient.connect();
    });
    b.addCase(signupThunk.rejected, (state, a) => {
      state.loading = false;
      state.error = a.payload as string;
    });

    // ── logout
    b.addCase(logoutThunk.fulfilled, (state) => {
      state.user = null;
      state.isAuthenticated = false;
    });

    // ── updateProfile
    b.addCase(updateProfileThunk.pending,   (state) => { state.loading = true; state.error = null; });
    b.addCase(updateProfileThunk.fulfilled, (state, a: PayloadAction<AuthUser>) => {
      state.loading = false;
      state.user = a.payload;
      AsyncStorage.setItem('elec_user', JSON.stringify(a.payload)).catch(() => {});
    });
    b.addCase(updateProfileThunk.rejected, (state, a) => {
      state.loading = false;
      state.error = a.payload as string;
    });

    // ── updatePassword
    b.addCase(updatePasswordThunk.pending,   (state) => { state.loading = true; state.error = null; });
    b.addCase(updatePasswordThunk.fulfilled, (state) => { state.loading = false; });
    b.addCase(updatePasswordThunk.rejected,  (state, a) => {
      state.loading = false;
      state.error = a.payload as string;
    });
  },
});

export const { setUser, clearAuth, clearError } = authSlice.actions;
export default authSlice.reducer;
