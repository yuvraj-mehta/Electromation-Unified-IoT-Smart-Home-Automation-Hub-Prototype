/**
 * api/controllers/user.controller.js
 *
 * QUALITY-5 FIX: Uses shared UPLOADS_DIR from config/paths.js
 * instead of recomputing the path locally.
 */

import fs from 'fs';
import * as UserService from '../../services/user.service.js';
import * as AuthService from '../../services/auth.service.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';
import {
  resolveUploadFile,
  removeUploadFileIfPresent,
  validateUploadedImage,
} from '../../utils/uploadPaths.js';

/**
 * Retrieves the profile details of the current authenticated user.
 * @param {import('express').Request} req - Express request object containing user ID in authenticated session (`req.user.userId`).
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when the user profile is returned.
 */
export const getMe = asyncHandler(async (req, res, next) => {
  try {
    res.json(UserService.getMe(req.user.userId));
  } catch (e) { next(e); }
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
  try {
    if (req.body.firstname !== undefined && req.body.firstname.trim() === '') {
      return res.status(400).json({ message: 'firstname cannot be empty' });
    }
    if (req.body.lastname !== undefined && req.body.lastname.trim() === '') {
      return res.status(400).json({ message: 'lastname cannot be empty' });
    }

    res.json(UserService.updateMe(req.user.userId, req.body));
  } catch (e) { next(e); }
});

/**
 * Changes password of the authenticated user and terminates all other active sessions (logout elsewhere).
 * @param {import('express').Request} req - Express request object containing current and new passwords in body.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when password is changed.
 */
export const changePassword = asyncHandler(async (req, res, next) => {
  try {
    const result = await UserService.changePassword(req.user.userId, req.body);
    AuthService.revokeOtherSessions(req.user.userId, req.user.sessionId);
    res.json(result);
  } catch (e) { next(e); }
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
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    try {
      validateUploadedImage(req.file);
    } catch (e) {
      removeUploadFileIfPresent(req.file.filename);
      throw e;
    }
    const result = UserService.setProfilePicture(req.user.userId, req.file.filename);
    res.json(result);
  } catch (e) { next(e); }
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
  try {
    const filename = UserService.getProfilePicture(req.user.userId);
    if (!filename) {
      return res.status(404).json({ message: 'No profile picture set' });
    }
    const filePath = resolveUploadFile(filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'Picture file not found on disk' });
    }
    res.sendFile(filePath);
  } catch (e) { next(e); }
});

/**
 * Retrieves list of secondary email addresses linked to the user.
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when the list is returned.
 */
export const getSecondaryEmails = asyncHandler(async (req, res, next) => {
  try {
    res.json(UserService.getSecondaryEmails(req.user.userId));
  } catch (e) { next(e); }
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
  try {
    const { email } = req.body;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    const emails = UserService.addSecondaryEmail(req.user.userId, req.body.email);
    res.status(201).json(emails);
  } catch (e) { next(e); }
});

/**
 * Removes a secondary email address from the user profile.
 * @param {import('express').Request} req - Express request containing the email path parameter.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when the email is removed.
 */
export const removeSecondaryEmail = asyncHandler(async (req, res, next) => {
  try {
    const emails = UserService.removeSecondaryEmail(
      req.user.userId,
      decodeURIComponent(req.params.email),
    );
    res.json(emails);
  } catch (e) { next(e); }
});
