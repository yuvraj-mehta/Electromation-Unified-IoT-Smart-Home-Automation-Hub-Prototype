/**
 * src/api/client.ts
 *
 * Central HTTP client for the Electromation backend API.
 * Handles: base URL, Bearer token injection, token refresh, typed errors.
*/

export const API_BASE = import.meta.env.VITE_API_URL ?? `http://${window.location.hostname}:5003/api/v1`;
export const WS_URL   = import.meta.env.VITE_WS_URL  ?? `ws://${window.location.hostname}:5003/ws`;

// ─── Token storage ─────────────────────────────────────────────────────────
const KEYS = {
  access:  'elec_access_token',
  refresh: 'elec_refresh_token',
};

export const tokenStore = {
  getAccess:    ()  => localStorage.getItem(KEYS.access)  ?? '',
  getRefresh:   ()  => localStorage.getItem(KEYS.refresh) ?? '',
  setTokens:    (a: string, r: string) => {
    localStorage.setItem(KEYS.access,  a);
    localStorage.setItem(KEYS.refresh, r);
  },
  clear:        ()  => {
    localStorage.removeItem(KEYS.access);
    localStorage.removeItem(KEYS.refresh);
    localStorage.removeItem('elec_auth');
    localStorage.removeItem('elec_user');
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

  const token = tokenStore.getAccess();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  // ── 401 → attempt token refresh once ──────────────────────────────────
  if (res.status === 401 && retry) {
    if (isRefreshing && refreshPromise) {
      // Join the existing refresh loop
      try {
        await refreshPromise;
        return request<T>(path, options, false);
      } catch {
        throw new ApiError('Session expired', 401, 'AuthError');
      }
    }

    isRefreshing = true;
    refreshPromise = (async () => {
      const refreshToken = tokenStore.getRefresh();
      if (!refreshToken) throw new Error('No refresh token');

      const refreshRes = await fetch(`${API_BASE}/auth/token`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ refresh_token: refreshToken }),
      });

      if (!refreshRes.ok) throw new Error('Refresh failed');

      const body = await refreshRes.json();
      const { access_token, refresh_token } = body.data ?? body;
      tokenStore.setTokens(access_token, refresh_token);
    })();

    try {
      await refreshPromise;
      // Retry original request with new token
      return request<T>(path, options, false);
    } catch {
      tokenStore.clear();
      window.location.href = '/login';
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
  const body = await res.json();
  return (body?.data !== undefined ? body.data : body) as T;
}

// ─── Public helpers ────────────────────────────────────────────────────────

export const api = {
  get:    <T>(path: string)                 => request<T>(path, { method: 'GET' }),
  post:   <T>(path: string, body: unknown)  => request<T>(path, { method: 'POST',   body: JSON.stringify(body) }),
  patch:  <T>(path: string, body: unknown)  => request<T>(path, { method: 'PATCH',  body: JSON.stringify(body) }),
  delete: <T>(path: string)                 => request<T>(path, { method: 'DELETE' }),
};
