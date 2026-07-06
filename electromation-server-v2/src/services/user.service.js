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
import db from '../config/db.js';
import { safeUser } from '../utils/safeUser.js';
import { removeUploadFileIfPresent, resolveUploadFile } from '../utils/uploadPaths.js';
import {
  AppError, AuthError, NotFoundError, ValidationError, ConflictError,
} from '../utils/errors.js';

const SALT_ROUNDS = 10;

// ─── Cached prepared statements (BUG-4) ───────────────────────────────────

const stmtUserById         = db.prepare('SELECT * FROM users WHERE id = ?');
const stmtUserPictureById  = db.prepare('SELECT profile_picture FROM users WHERE id = ?');
const stmtUserEmailsById   = db.prepare('SELECT secondary_emails FROM users WHERE id = ?');
const stmtUpdateProfile    = db.prepare(`
  UPDATE users SET firstname = ?, lastname = ?, language = ?, birthdate = ?, updated_at = ? WHERE id = ?
`);
const stmtUpdatePassword   = db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?');
const stmtUpdatePicture    = db.prepare('UPDATE users SET profile_picture = ?, updated_at = ? WHERE id = ?');
const stmtUpdateEmails     = db.prepare('UPDATE users SET secondary_emails = ?, updated_at = ? WHERE id = ?');

// ─── Get own profile ───────────────────────────────────────────────────────

/**
 * Retrieves the current user's profile based on their user ID.
 * @param {string} userId - The user ID.
 * @returns {object} Sanitized user profile data (without password hash).
 * @throws {NotFoundError} If the user is not found in database.
 */
export function getMe(userId) {
  const user = stmtUserById.get(userId);
  if (!user) throw new NotFoundError('User not found');
  return safeUser(user);
}

// ─── Update profile ────────────────────────────────────────────────────────

/**
 * Updates properties of the user's profile.
 * Only updates fields that are provided (coalesces with existing values).
 * @param {string} userId - The user ID.
 * @param {object} params - Profile fields to update.
 * @param {string} [params.firstname] - User's first name.
 * @param {string} [params.lastname] - User's last name.
 * @param {string} [params.language] - Preferred UI interface language.
 * @param {string} [params.birthdate] - User's date of birth.
 * @returns {object} Updated, sanitized user profile data.
 * @throws {NotFoundError} If the user is not found.
 */
export function updateMe(userId, { firstname, lastname, language, birthdate }) {
  const user = stmtUserById.get(userId);
  if (!user) throw new NotFoundError('User not found');

  const now = new Date().toISOString();
  stmtUpdateProfile.run(
    firstname  ?? user.firstname,
    lastname   ?? user.lastname,
    language   ?? user.language,
    birthdate  ?? user.birthdate,
    now,
    userId,
  );

  return safeUser(stmtUserById.get(userId));
}

// ─── Change password ───────────────────────────────────────────────────────

/**
 * Changes the user's password.
 * Validates the current password and ensures the new password meets security policies.
 * @param {string} userId - The user ID.
 * @param {object} params - Password update payload.
 * @param {string} params.current_password - The current password.
 * @param {string} params.new_password - The new password (must be at least 6 characters and differ from current).
 * @returns {Promise<object>} An object indicating success (`{ success: true }`).
 * @throws {ValidationError} If required inputs are missing or length is too short.
 * @throws {NotFoundError} If the user is not found.
 * @throws {AuthError} If the current password is incorrect.
 * @throws {AppError} If the new password is identical to the current password.
 */
export async function changePassword(userId, { current_password, new_password }) {
  if (!current_password || !new_password) {
    throw new ValidationError('current_password and new_password are required');
  }
  if (new_password.length < 6) {
    throw new ValidationError('new_password must be at least 6 characters');
  }

  const user = stmtUserById.get(userId);
  if (!user) throw new NotFoundError('User not found');

  const valid = await bcrypt.compare(current_password, user.password_hash);
  if (!valid) throw new AuthError('Current password is incorrect');
  if (await bcrypt.compare(new_password, user.password_hash)) throw new AppError('New password must differ from current password', 400);

  const hash = await bcrypt.hash(new_password, SALT_ROUNDS);
  stmtUpdatePassword.run(hash, new Date().toISOString(), userId);

  return { success: true };
}

// ─── Profile picture ───────────────────────────────────────────────────────

/**
 * Updates the filename of the user's profile picture.
 * BUG-3 FIX: Deletes the old picture file from disk before saving the new one.
 * @param {string} userId - The user ID.
 * @param {string} filename - The new profile picture file name.
 * @returns {object} Object containing the saved file name.
 * @throws {NotFoundError} If the user is not found.
 */
export function setProfilePicture(userId, filename) {
  const user = stmtUserPictureById.get(userId);
  if (!user) throw new NotFoundError('User not found');

  resolveUploadFile(filename);

  // Delete old file if it exists
  if (user.profile_picture) {
    try {
      removeUploadFileIfPresent(user.profile_picture);
    } catch (e) {
      // Non-fatal: log and continue
      console.warn(`[User] Could not delete old profile picture: ${user.profile_picture}`, e.message);
    }
  }

  stmtUpdatePicture.run(filename, new Date().toISOString(), userId);
  return { profile_picture: filename };
}

/**
 * Retrieves the profile picture filename for a user.
 * @param {string} userId - The user ID.
 * @returns {string|null} The profile picture file name, or null if none is configured.
 * @throws {NotFoundError} If the user is not found.
 */
export function getProfilePicture(userId) {
  const user = stmtUserPictureById.get(userId);
  if (!user) throw new NotFoundError('User not found');
  return user.profile_picture; // caller handles null case
}

// ─── Secondary emails ──────────────────────────────────────────────────────

/**
 * Retrieves the list of secondary email addresses linked to the user.
 * @param {string} userId - The user ID.
 * @returns {Array<string>} List of secondary emails.
 * @throws {NotFoundError} If the user is not found.
 */
export function getSecondaryEmails(userId) {
  const user = stmtUserEmailsById.get(userId);
  if (!user) throw new NotFoundError('User not found');
  try {
    return JSON.parse(user.secondary_emails || '[]');
  } catch {
    return [];
  }
}

/**
 * Links a secondary email address to the user profile.
 * @param {string} userId - The user ID.
 * @param {string} email - The email to add.
 * @returns {Array<string>} The updated list of secondary email addresses.
 * @throws {ValidationError} If no email address is provided.
 * @throws {NotFoundError} If the user is not found.
 * @throws {ConflictError} If the email is already linked or matches the primary email.
 */
export function addSecondaryEmail(userId, email) {
  if (!email) throw new ValidationError('email is required');

  const user = stmtUserById.get(userId);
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
  stmtUpdateEmails.run(JSON.stringify(emails), new Date().toISOString(), userId);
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
  const user = stmtUserById.get(userId);
  if (!user) throw new NotFoundError('User not found');

  let emails;
  try {
    emails = JSON.parse(user.secondary_emails || '[]');
  } catch {
    emails = [];
  }

  const filtered = emails.filter(e => e !== email.toLowerCase().trim());
  if (filtered.length === emails.length) throw new NotFoundError('Email not found in secondary list');

  stmtUpdateEmails.run(JSON.stringify(filtered), new Date().toISOString(), userId);
  return filtered;
}
