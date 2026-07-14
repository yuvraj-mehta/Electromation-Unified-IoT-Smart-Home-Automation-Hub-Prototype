/**
 * api/controllers/user.controller.js
 *
 * QUALITY-5 FIX: Uses shared UPLOADS_DIR from config/paths.js
 * instead of recomputing the path locally.
 */

import fs from 'fs';
import * as UserService from '../services/user.service.js';
import * as AuthService from '../services/auth.service.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';
import { resolveUploadFile } from '../utils/uploadPaths.js';
import { sendSuccess } from '../utils/api-response.js';
import { notFound, badRequest } from '../utils/api-error.js';

/**
 * Retrieves the profile details of the current authenticated user.
 * @param {import('express').Request} req - Express request object containing user ID in authenticated session (`req.user.userId`).
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when the user profile is returned.
 */
export const getMe = asyncHandler(async (req, res, next) => {
  sendSuccess(res, await UserService.getMe(req.user.userId));
});

/**
 * Updates profile information for the authenticated user.
 * Validates that name fields are not empty if provided.
 * @param {import('express').Request} req - Express request object containing update fields in request body.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when the updated profile is returned.
 */
export const updateMe = asyncHandler(async (req, res, next) => {
  const updated = await UserService.updateMe(req.user.userId, req.body);
  sendSuccess(res, updated);
});

/**
 * Changes password of the authenticated user and terminates all other active sessions (logout elsewhere).
 * @param {import('express').Request} req - Express request object containing current and new passwords in body.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when password is changed.
 */
export const changePassword = asyncHandler(async (req, res, next) => {
  const result = await UserService.changePassword(req.user.userId, req.body);
  await AuthService.revokeOtherSessions(req.user.userId, req.user.sessionId);
  sendSuccess(res, result);
});

/**
 * Uploads and sets a new profile picture.
 * Validates the file signature/magic numbers before saving.
 * @param {import('express').Request} req - Express request containing the multipart file upload in `req.file`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when profile picture is updated.
 */
export const uploadPicture = asyncHandler(async (req, res, next) => {
  if (!req.file) {
    throw badRequest('No file uploaded');
  }
  const result = await UserService.validateAndSetPicture(req.user.userId, req.file);
  sendSuccess(res, result);
});

/**
 * Serves the profile picture image file of the authenticated user.
 * Returns 404 if no image is configured or missing on disk.
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when the file is sent.
 */
export const getPicture = asyncHandler(async (req, res, next) => {
  const filename = await UserService.getProfilePicture(req.user.userId);
  if (!filename) {
    throw notFound('No profile picture set');
  }
  const filePath = resolveUploadFile(filename);
  if (!fs.existsSync(filePath)) {
    throw notFound('Picture file not found on disk');
  }
  res.sendFile(filePath);
});

/**
 * Retrieves list of secondary email addresses linked to the user.
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when the list is returned.
 */
export const getSecondaryEmails = asyncHandler(async (req, res, next) => {
  sendSuccess(res, await UserService.getSecondaryEmails(req.user.userId));
});

/**
 * Adds a new secondary email address to the user profile.
 * Validates the email format.
 * @param {import('express').Request} req - Express request containing secondary email string in body.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when the email is added.
 */
export const addSecondaryEmail = asyncHandler(async (req, res, next) => {
  const emails = await UserService.addSecondaryEmail(req.user.userId, req.body.email);
  sendSuccess(res, emails, 201, 'Created');
});

/**
 * Removes a secondary email address from the user profile.
 * @param {import('express').Request} req - Express request containing the email path parameter.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when the email is removed.
 */
export const removeSecondaryEmail = asyncHandler(async (req, res, next) => {
  const emails = await UserService.removeSecondaryEmail(
    req.user.userId,
    decodeURIComponent(req.params.email),
  );
  sendSuccess(res, emails);
});

export const registerPushToken = asyncHandler(async (req, res, next) => {
  const { token, platform } = req.body;
  if (!token) throw badRequest('Push token is required');
  const result = await UserService.registerPushToken(req.user.userId, token, platform);
  sendSuccess(res, result, 201, 'Registered');
});

export const removePushToken = asyncHandler(async (req, res, next) => {
  await UserService.removePushToken(decodeURIComponent(req.params.token));
  sendSuccess(res, { success: true });
});
