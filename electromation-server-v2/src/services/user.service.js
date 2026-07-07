/**
 * services/user.service.js
 *
 * Profile read/update, password change, profile picture, secondary emails.
 *
 * Fixes applied:
 *   BUG-3    — old profile picture deleted from disk when replaced
 *   BUG-4    — prepared statements cached at module level
 *   LOGIC-2  — removed unused uuidv4 import
 *   LOGIC-4  — JSON.parse guarded (moved to shared safeUser)
 *   QUALITY-4 — uses shared safeUser() from utils/safeUser.js
 *   QUALITY-5 — uses shared UPLOADS_DIR from config/paths.js
 */

import bcrypt from 'bcryptjs';
import { safeUser } from '../utils/safeUser.js';
import { removeUploadFileIfPresent, resolveUploadFile, validateUploadedImage } from '../utils/uploadPaths.js';
import {
  AppError, AuthError, NotFoundError, ValidationError, ConflictError,
} from '../utils/errors.js';
import * as UserRepository from '../repositories/user.repository.js';

const SALT_ROUNDS = 10;

// ─── Get own profile ───────────────────────────────────────────────────────

/**
 * Retrieves the current user's profile based on their user ID.
 * @param {string} userId - The user ID.
 * @returns {object} Sanitized user profile data (without password hash).
 * @throws {NotFoundError} If the user is not found in database.
 */
export function getMe(userId) {
  const user = UserRepository.findById(userId);
  if (!user) throw new NotFoundError('User not found');
  return safeUser(user);
}

// ─── Update profile ────────────────────────────────────────────────────────

/**
 * Updates properties of the user's profile.
 * Only updates fields that are provided (coalesces with existing values).
 * @param {string} userId - The user ID.
 * @param {object} params - The profile fields to update.
 * @returns {object} The updated sanitized user profile.
 * @throws {NotFoundError} If the user is not found in database.
 */
export function updateProfile(userId, { firstname, lastname, language, birthdate }) {
  const user = UserRepository.findById(userId);
  if (!user) throw new NotFoundError('User not found');

  UserRepository.updateProfile(
    firstname ?? user.firstname,
    lastname ?? user.lastname,
    language ?? user.language,
    birthdate ?? user.birthdate,
    new Date().toISOString(),
    userId
  );

  return safeUser(UserRepository.findById(userId));
}

// ─── Change password ───────────────────────────────────────────────────────

/**
 * Updates the user's password.
 * Confirms that the current password matches before applying the update.
 * @param {string} userId - The user ID.
 * @param {object} params - The password parameters.
 * @param {string} params.current_password - User's current password.
 * @param {string} params.new_password - Target new password.
 * @returns {Promise<object>} Success confirmation.
 * @throws {ValidationError} If inputs are missing.
 * @throws {NotFoundError} If the user is not found in database.
 * @throws {AuthError} If current password validation fails.
 */
export async function changePassword(userId, { current_password, new_password }) {
  if (!current_password || !new_password) {
    throw new ValidationError('current_password and new_password are required');
  }

  const user = UserRepository.findById(userId);
  if (!user) throw new NotFoundError('User not found');

  const valid = await bcrypt.compare(current_password, user.password_hash);
  if (!valid) throw new AuthError('Current password is incorrect');

  if (await bcrypt.compare(new_password, user.password_hash)) {
    throw new AppError('New password must differ from current password', 400);
  }

  const hash = await bcrypt.hash(new_password, SALT_ROUNDS);
  UserRepository.updatePassword(hash, new Date().toISOString(), userId);

  return { success: true };
}

// ─── Profile picture uploads ───────────────────────────────────────────────

/**
 * Replaces the profile picture file link on a user's profile.
 * Automatically deletes the old profile picture from disk.
 * @param {string} userId - The user ID.
 * @param {string} filename - The new uploaded filename (e.g. from multer).
 * @returns {object} Sanitized user profile record.
 */
export function uploadProfilePicture(userId, filename) {
  // Hardening: Delete previous file if present on disk
  const user = UserRepository.findPictureById(userId);
  if (user && user.profile_picture) {
    removeUploadFileIfPresent(user.profile_picture);
  }

  UserRepository.updatePicture(filename, new Date().toISOString(), userId);
  return getMe(userId);
}

/**
 * Removes the profile picture file association from a user's profile.
 * Deletes the associated file from disk.
 * @param {string} userId - The user ID.
 * @returns {object} Sanitized user profile record.
 */
export function removeProfilePicture(userId) {
  const user = UserRepository.findPictureById(userId);
  if (user && user.profile_picture) {
    removeUploadFileIfPresent(user.profile_picture);
  }

  UserRepository.updatePicture(null, new Date().toISOString(), userId);
  return getMe(userId);
}

// ─── Secondary email options ───────────────────────────────────────────────

/**
 * Adds a secondary email address to the user's registry.
 * Encodes registry inside a JSON string array column on the SQLite row.
 * @param {string} userId - The user ID.
 * @param {string} email - The email to add.
 * @returns {object} Sanitized user profile record.
 * @throws {ValidationError} If no email is provided.
 * @throws {NotFoundError} If the user is not found.
 * @throws {ConflictError} If the email is already in use.
 */
export function addSecondaryEmail(userId, email) {
  if (!email) throw new ValidationError('email is required');

  const user = UserRepository.findById(userId);
  if (!user) throw new NotFoundError('User not found');

  let emails;
  try {
    emails = JSON.parse(user.secondary_emails || '[]');
  } catch {
    emails = [];
  }

  const normalized = email.toLowerCase().trim();
  if (emails.includes(normalized)) throw new ConflictError('Email already added');
  if (user.email === normalized)   throw new ConflictError('This is already your primary email');

  emails.push(normalized);
  UserRepository.updateEmails(JSON.stringify(emails), new Date().toISOString(), userId);
  return emails;
}

/**
 * Unlinks a secondary email address from the user profile.
 * @param {string} userId - The user ID.
 * @param {string} email - The secondary email address to remove.
 * @returns {Array<string>} The updated list of secondary email addresses.
 * @throws {NotFoundError} If the user is not found, or if the email is not in the secondary email list.
 */
export function removeSecondaryEmail(userId, email) {
  const user = UserRepository.findById(userId);
  if (!user) throw new NotFoundError('User not found');

  let emails;
  try {
    emails = JSON.parse(user.secondary_emails || '[]');
  } catch {
    emails = [];
  }

  const filtered = emails.filter(e => e !== email.toLowerCase().trim());
  if (filtered.length === emails.length) throw new NotFoundError('Email not found in secondary list');

  UserRepository.updateEmails(JSON.stringify(filtered), new Date().toISOString(), userId);
  return filtered;
}

export function getProfilePicture(userId) {
  const user = UserRepository.findPictureById(userId);
  if (!user) throw new NotFoundError('User not found');
  return user.profile_picture;
}

export function getSecondaryEmails(userId) {
  const user = UserRepository.findEmailsById(userId);
  if (!user) throw new NotFoundError('User not found');
  try {
    return JSON.parse(user.secondary_emails || '[]');
  } catch {
    return [];
  }
}

export const updateMe = updateProfile;
export const setProfilePicture = uploadProfilePicture;

export function validateAndSetPicture(userId, file) {
  try {
    validateUploadedImage(file);
  } catch (e) {
    removeUploadFileIfPresent(file.filename);
    throw e;
  }
  return uploadProfilePicture(userId, file.filename);
}
