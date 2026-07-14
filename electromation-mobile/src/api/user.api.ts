/**
 * src/api/user.api.ts — User/profile endpoints
 *
 * RN ADAPTATION: getPictureObjectUrl uses URL.createObjectURL which is NOT available in React Native.
 * Replaced with a simpler helper that returns the picture URL for use with <Image source={{ uri }} />.
 * uploadPicture uses FormData with a RN-compatible blob format.
 */
import { API_BASE, tokenStore } from './client';
import { api } from './client';
import type { AuthUser } from './types';

export const userApi = {
  getMe: () =>
    api.get<AuthUser>('/me'),

  updateMe: (data: Partial<Pick<AuthUser, 'firstname' | 'lastname' | 'language' | 'birthdate'>>) =>
    api.patch<AuthUser>('/me', data),

  changePassword: (data: { current_password: string; new_password: string }) =>
    api.patch<{ success: boolean }>('/me/password', data),

  /**
   * Returns the authenticated picture URL for use with <Image source={{ uri }} />.
   * RN does not support URL.createObjectURL — we return a direct URL with auth header instead.
   */
  getPictureUrl: async (): Promise<string | null> => {
    const token = await tokenStore.getAccess();
    if (!token) return null;
    // Return the URL directly — RN Image component doesn't support blob URLs
    // but we can pass auth headers via a custom fetch if needed
    return `${API_BASE}/me/picture`;
  },

  /**
   * Get profile picture as blob for RN Image rendering.
   * Returns an object with uri for use with <Image source={source} />.
   */
  getPictureSource: async (): Promise<{ uri: string; headers: Record<string, string> } | null> => {
    const token = await tokenStore.getAccess();
    if (!token) return null;
    return {
      uri: `${API_BASE}/me/picture`,
      headers: { Authorization: `Bearer ${token}` },
    };
  },

  /** Upload a new profile picture — RN-compatible FormData */
  uploadPicture: async (uri: string, type = 'image/jpeg', name = 'profile.jpg'): Promise<{ profile_picture: string }> => {
    const token = await tokenStore.getAccess();
    const form = new FormData();
    // RN FormData file format
    form.append('picture', { uri, type, name } as any);
    const res = await fetch(`${API_BASE}/me/picture`, {
      method:  'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body:    form,
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.message ?? 'Upload failed');
    }
    return res.json();
  },

  getSecondaryEmails: () =>
    api.get<string[]>('/me/emails'),

  addSecondaryEmail: (email: string) =>
    api.post<string[]>('/me/emails', { email }),

  removeSecondaryEmail: (email: string) =>
    api.delete<{ secondary_emails: string; pending_secondary_emails: string }>(`/me/emails/${encodeURIComponent(email)}`),

  registerPushToken: (token: string, platform: string = 'expo') =>
    api.post<{ success: boolean }>('/me/push-token', { token, platform }),

  removePushToken: (token: string) =>
    api.delete<{ success: boolean }>(`/me/push-token/${encodeURIComponent(token)}`),
};
