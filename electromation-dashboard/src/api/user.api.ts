/**
 * src/api/user.api.ts — User/profile endpoints
 */
import { API_BASE, tokenStore } from './client';
import { api } from './client';
import type { AuthUser } from './types';

export const userApi = {
  /** Get own profile */
  getMe: () =>
    api.get<AuthUser>('/me'),

  /** Update own profile (firstname, lastname, language, birthdate) */
  updateMe: (data: Partial<Pick<AuthUser, 'firstname' | 'lastname' | 'language' | 'birthdate'>>) =>
    api.patch<AuthUser>('/me', data),

  /** Change password */
  changePassword: (data: { current_password: string; new_password: string }) =>
    api.patch<{ success: boolean }>('/me/password', data),

  /** Get profile picture URL (direct static URL, uses Bearer token) */
  getPictureUrl: () => {
    const token = tokenStore.getAccess();
    return token ? `${API_BASE}/me/picture?token=${token}` : null;
  },

  /** Upload a new profile picture (multipart/form-data, field: "picture") */
  uploadPicture: async (file: File): Promise<{ profile_picture: string }> => {
    const form = new FormData();
    form.append('picture', file);
    const res = await fetch(`${API_BASE}/me/picture`, {
      method:  'PATCH',
      headers: { Authorization: `Bearer ${tokenStore.getAccess()}` },
      body:    form,
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.message ?? 'Upload failed');
    }
    return res.json();
  },

  /** List secondary emails */
  getSecondaryEmails: () =>
    api.get<string[]>('/me/emails'),

  /** Add a secondary email */
  addSecondaryEmail: (email: string) =>
    api.post<string[]>('/me/emails', { email }),

  /** Remove a secondary email */
  removeSecondaryEmail: (email: string) =>
    api.delete<string[]>(`/me/emails/${encodeURIComponent(email)}`),
};
