/**
 * src/api/client.ts
 *
 * Central HTTP client for the Electromation backend API.
 * Handles: base URL, Bearer token injection, token refresh, typed errors.
 *
 * RN ADAPTATIONS from web dashboard:
 *   1. import.meta.env.VITE_* → process.env.EXPO_PUBLIC_*
 *   2. localStorage → AsyncStorage (async)
 *   3. window.location.href → throw error (authSlice handles navigation)
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

// In development, automatically extract the machine's local IP from the Expo manifest.
// This prevents having to manually update the IP every time you switch networks.
let devIp = '10.141.101.127'; // Fallback
if (__DEV__ && Constants.expoConfig?.hostUri) {
  devIp = Constants.expoConfig.hostUri.split(':')[0];
}

export const API_BASE = process.env.EXPO_PUBLIC_API_URL ?? `http://${devIp}:5002/api/v1`;
export const WS_URL   = process.env.EXPO_PUBLIC_WS_URL  ?? `ws://${devIp}:5002/ws`;

// ─── Token storage ─────────────────────────────────────────────────────────
const KEYS = {
  access:  'elec_access_token',
  refresh: 'elec_refresh_token',
};

export const tokenStore = {
  getAccess:    async () => (await AsyncStorage.getItem(KEYS.access))  ?? '',
  getRefresh:   async () => (await AsyncStorage.getItem(KEYS.refresh)) ?? '',
  setTokens:    async (a: string, r: string) => {
    await AsyncStorage.setItem(KEYS.access,  a);
    await AsyncStorage.setItem(KEYS.refresh, r);
  },
  clear: async () => {
    await AsyncStorage.multiRemove([KEYS.access, KEYS.refresh, 'elec_auth', 'elec_user']);
  },
};

// ─── Error class ───────────────────────────────────────────────────────────

export class ApiError extends Error {
  status: number;
  errorCode: string;
  constructor(message: string, status: number, errorCode = 'ApiError') {
    super(message);
    this.name    = 'ApiError';
    this.status  = status;
    this.errorCode = errorCode;
  }
}

// ─── Core fetch wrapper ────────────────────────────────────────────────────

let isRefreshing = false;
let refreshPromise: Promise<void> | null = null;

async function request<T>(
  path: string,
  options: RequestInit = {},
  retry = true,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> ?? {}),
  };

  const token = await tokenStore.getAccess();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  // ── 401 → attempt token refresh once ──────────────────────────────────
  if (res.status === 401 && retry) {
    if (isRefreshing && refreshPromise) {
      try {
        await refreshPromise;
        return request<T>(path, options, false);
      } catch {
        throw new ApiError('Session expired', 401, 'AuthError');
      }
    }

    isRefreshing = true;
    refreshPromise = (async () => {
      const refreshToken = await tokenStore.getRefresh();
      if (!refreshToken) throw new Error('No refresh token');

      const refreshRes = await fetch(`${API_BASE}/auth/token`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ refresh_token: refreshToken }),
      });

      if (!refreshRes.ok) throw new Error('Refresh failed');

      const { access_token, refresh_token } = await refreshRes.json();
      await tokenStore.setTokens(access_token, refresh_token);
    })();

    try {
      await refreshPromise;
      return request<T>(path, options, false);
    } catch {
      await tokenStore.clear();
      // Throw AuthError — authSlice logout thunk handles the navigation to /login
      throw new ApiError('Session expired', 401, 'AuthError');
    } finally {
      isRefreshing = false;
      refreshPromise = null;
    }
  }

  if (!res.ok) {
    let body: { message?: string; error?: string } = {};
    try { body = await res.json(); } catch { /**/ }
    throw new ApiError(body.message ?? 'Request failed', res.status, body.error ?? 'ApiError');
  }

  // 204 No Content
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// ─── Public helpers ────────────────────────────────────────────────────────

export const api = {
  get:    <T>(path: string)                 => request<T>(path, { method: 'GET' }),
  post:   <T>(path: string, body: unknown)  => request<T>(path, { method: 'POST',   body: JSON.stringify(body) }),
  patch:  <T>(path: string, body: unknown)  => request<T>(path, { method: 'PATCH',  body: JSON.stringify(body) }),
  delete: <T>(path: string)                 => request<T>(path, { method: 'DELETE' }),
};
