/**
 * src/api/auth.api.ts — Auth endpoints
 * Verbatim from web dashboard — no changes needed.
 */
import { api } from './client';
import type { AuthResponse, Session, AuthTokens } from './types';

export const authApi = {
  checkSetup: () =>
    api.get<{ setup_required: boolean }>('/auth/setup'),

  signup: (data: { firstname: string; lastname?: string; email: string; password: string; language?: string }) =>
    api.post<AuthResponse>('/auth/signup', data),

  login: (data: { email: string; password: string }) =>
    api.post<AuthResponse>('/auth/login', data),

  refreshToken: (refresh_token: string) =>
    api.post<AuthTokens>('/auth/token', { refresh_token }),

  logout: () =>
    api.post<{ success: boolean }>('/auth/logout', {}),

  listSessions: () =>
    api.get<Session[]>('/auth/sessions'),

  revokeSession: (sessionId: string) =>
    api.delete<{ success: boolean }>(`/auth/sessions/${sessionId}`),
};
