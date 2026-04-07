/**
 * src/api/auth.api.ts — Auth endpoints
 */
import { api } from './client';
import type { AuthResponse, AuthUser, Session, AuthTokens } from './types';

export const authApi = {
  /** Check if first-time setup is required (no user exists yet) */
  checkSetup: () =>
    api.get<{ setup_required: boolean }>('/auth/setup'),

  /** Create the first admin account */
  signup: (data: { firstname: string; lastname?: string; email: string; password: string; language?: string }) =>
    api.post<AuthResponse>('/auth/signup', data),

  /** Login with email + password */
  login: (data: { email: string; password: string }) =>
    api.post<AuthResponse>('/auth/login', data),

  /** Exchange a refresh token for a new access token */
  refreshToken: (refresh_token: string) =>
    api.post<AuthTokens>('/auth/token', { refresh_token }),

  /** Logout (revoke current session) */
  logout: () =>
    api.post<{ success: boolean }>('/auth/logout', {}),

  /** List all sessions for current user */
  listSessions: () =>
    api.get<Session[]>('/auth/sessions'),

  /** Revoke a specific session by ID */
  revokeSession: (sessionId: string) =>
    api.delete<{ success: boolean }>(`/auth/sessions/${sessionId}`),
};
