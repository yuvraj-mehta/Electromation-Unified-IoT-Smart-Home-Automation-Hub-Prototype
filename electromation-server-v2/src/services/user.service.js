import bcrypt from 'bcryptjs';
import crypto from 'crypto';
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
 * @returns {Promise<object>} Sanitized user profile data (without password hash).
 * @throws {NotFoundError} If the user is not found in database.
 */
export async function getMe(userId) {
  const user = await UserRepository.findById(userId);
  if (!user) throw new NotFoundError('User not found');
  return safeUser(user);
}

// ─── Update profile ────────────────────────────────────────────────────────

/**
 * Updates properties of the user's profile.
 * Only updates fields that are provided (coalesces with existing values).
 * @param {string} userId - The user ID.
 * @param {object} params - The profile fields to update.
 * @returns {Promise<object>} The updated sanitized user profile.
 * @throws {NotFoundError} If the user is not found in database.
 */
export async function updateProfile(userId, { firstname, lastname, language, birthdate }) {
  const user = await UserRepository.findById(userId);
  if (!user) throw new NotFoundError('User not found');

  await UserRepository.updateProfile(
    firstname !== undefined ? firstname : user.firstname,
    lastname !== undefined ? lastname : user.lastname,
    language !== undefined ? language : user.language,
    birthdate !== undefined ? birthdate : user.birthdate,
    new Date().toISOString(),
    userId,
  );

  return safeUser(await UserRepository.findById(userId));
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

  const user = await UserRepository.findById(userId);
  if (!user) throw new NotFoundError('User not found');

  const valid = await bcrypt.compare(current_password, user.password_hash);
  if (!valid) throw new AuthError('Current password is incorrect');

  if (await bcrypt.compare(new_password, user.password_hash)) {
    throw new AppError('New password must differ from current password', 400);
  }

  const hash = await bcrypt.hash(new_password, SALT_ROUNDS);
  await UserRepository.updatePassword(hash, new Date().toISOString(), userId);

  return { success: true };
}

// ─── Profile picture uploads ───────────────────────────────────────────────

/**
 * Replaces the profile picture file link on a user's profile.
 * Automatically deletes the old profile picture from disk.
 * @param {string} userId - The user ID.
 * @param {string} filename - The new uploaded filename (e.g. from multer).
 * @returns {Promise<object>} Sanitized user profile record.
 */
export async function uploadProfilePicture(userId, filename) {
  // Hardening: Delete previous file if present on disk
  const user = await UserRepository.findPictureById(userId);
  if (user && user.profile_picture) {
    removeUploadFileIfPresent(user.profile_picture);
  }

  await UserRepository.updatePicture(filename, new Date().toISOString(), userId);
  return await getMe(userId);
}

/**
 * Removes the profile picture file association from a user's profile.
 * Deletes the associated file from disk.
 * @param {string} userId - The user ID.
 * @returns {Promise<object>} Sanitized user profile record.
 */
export async function removeProfilePicture(userId) {
  const user = await UserRepository.findPictureById(userId);
  if (user && user.profile_picture) {
    removeUploadFileIfPresent(user.profile_picture);
  }

  await UserRepository.updatePicture(null, new Date().toISOString(), userId);
  return await getMe(userId);
}

// ─── Secondary email options ───────────────────────────────────────────────

/**
 * Adds a secondary email address to the user's registry.
 * Encodes registry inside a JSON string array column on the SQLite row.
 * @param {string} userId - The user ID.
 * @param {string} email - The email to add.
 * @returns {Promise<Array<string>>} The updated list of secondary emails.
 * @throws {ValidationError} If no email is provided.
 * @throws {NotFoundError} If the user is not found.
 * @throws {ConflictError} If the email is already in use.
 */
export async function addSecondaryEmail(userId, email) {
  if (!email) throw new ValidationError('email is required');

  const user = await UserRepository.findById(userId);
  if (!user) throw new NotFoundError('User not found');

  let emails;
  try {
    emails = JSON.parse(user.secondary_emails || '[]');
  } catch {
    emails = [];
  }

  let pendingEmails;
  try {
    pendingEmails = JSON.parse(user.pending_secondary_emails || '[]');
  } catch {
    pendingEmails = [];
  }

  const normalized = email.toLowerCase().trim();
  if (emails.length + pendingEmails.length >= 5) throw new ConflictError('Maximum of 5 secondary emails allowed');
  if (emails.includes(normalized)) throw new ConflictError('Email already added');
  if (pendingEmails.includes(normalized)) throw new ConflictError('Email already pending approval');
  if (user.email === normalized)   throw new ConflictError('This is already your primary email');

  pendingEmails.push(normalized);
  await UserRepository.updatePendingEmails(JSON.stringify(pendingEmails), new Date().toISOString(), userId);
  
  // Return the active emails, as the new one is pending
  return emails;
}

/**
 * Unlinks a secondary email address from the user profile.
 * @param {string} userId - The user ID.
 * @param {string} email - The secondary email address to remove.
 * @returns {Promise<Array<string>>} The updated list of secondary email addresses.
 * @throws {NotFoundError} If the user is not found, or if the email is not in the secondary email list.
 */
export async function removeSecondaryEmail(userId, email) {
  const user = await UserRepository.findById(userId);
  if (!user) throw new NotFoundError('User not found');

  let emails;
  try {
    emails = JSON.parse(user.secondary_emails || '[]');
  } catch {
    emails = [];
  }

  const filtered = emails.filter(e => e !== email.toLowerCase().trim());
  if (filtered.length === emails.length) throw new NotFoundError('Email not found in secondary list');

  await UserRepository.updateEmails(JSON.stringify(filtered), new Date().toISOString(), userId);
  return filtered;
}

export async function getProfilePicture(userId) {
  const user = await UserRepository.findPictureById(userId);
  if (!user) throw new NotFoundError('User not found');
  return user.profile_picture;
}

export async function getSecondaryEmails(userId) {
  const user = await UserRepository.findEmailsById(userId);
  if (!user) throw new NotFoundError('User not found');
  try {
    return JSON.parse(user.secondary_emails || '[]');
  } catch {
    return [];
  }
}

export const updateMe = updateProfile;
export const setProfilePicture = uploadProfilePicture;

export async function validateAndSetPicture(userId, file) {
  try {
    await validateUploadedImage(file);
    return await uploadProfilePicture(userId, file.filename);
  } catch (e) {
    removeUploadFileIfPresent(file.filename);
    throw e;
  }
}

export async function registerPushToken(userId, token, platform = 'expo') {
  return await UserRepository.upsertPushToken(
    crypto.randomUUID(),
    userId,
    token,
    platform,
    new Date().toISOString()
  );
}

export async function removePushToken(token) {
  try {
    await UserRepository.deletePushToken(token);
  } catch (e) {
    // Ignore if not found
  }
}
