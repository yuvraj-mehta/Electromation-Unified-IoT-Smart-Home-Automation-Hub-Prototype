/**
 * api/controllers/auth.controller.js
 *
 * DESIGN-3 FIX: Pass req.headers['user-agent'] through to login/signup
 * so the session record captures which browser/client created it.
 */

import * as AuthService from '../services/auth.service.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';
import { sendSuccess } from '../utils/api-response.js';
import { notFound } from '../utils/api-error.js';

/**
 * Checks whether initial hub registration setup is required.
 * @param {import('express').Request} req - The Express request object.
 * @param {import('express').Response} res - The Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when the response is sent.
 */
export const setupCheck = asyncHandler(async (req, res, next) => {
  sendSuccess(res, { setup_required: await AuthService.isSetupRequired() });
});

/**
 * Handles the registration of the initial admin user profile.
 * Passes client user agent header to session logs.
 * @param {import('express').Request} req - The Express request object containing registration body.
 * @param {import('express').Response} res - The Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when profile is created.
 */
export const signup = asyncHandler(async (req, res, next) => {
  const result = await AuthService.signup(req.body, req.headers['user-agent']);
  sendSuccess(res, result, 201, 'Created');
});

/**
 * Handles user login and credentials verification.
 * Creates an active user session.
 * @param {import('express').Request} req - The Express request object containing login credentials.
 * @param {import('express').Response} res - The Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when user is logged in.
 */
export const login = asyncHandler(async (req, res, next) => {
  const result = await AuthService.login(req.body, req.headers['user-agent']);
  sendSuccess(res, result);
});

/**
 * Handles JWT access token rotation using a valid refresh token.
 * @param {import('express').Request} req - The Express request object containing `refresh_token`.
 * @param {import('express').Response} res - The Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when token is rotated.
 */
export const refreshToken = asyncHandler(async (req, res, next) => {
  const { refresh_token } = req.body;
  const tokens = await AuthService.refreshToken(refresh_token);
  sendSuccess(res, tokens);
});

/**
 * Revokes the current authenticated session.
 * @param {import('express').Request} req - The Express request object containing authenticated `req.user`.
 * @param {import('express').Response} res - The Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when user session is logged out.
 */
export const logout = asyncHandler(async (req, res, next) => {
  await AuthService.revokeSession(req.user.sessionId, req.user.userId);
  sendSuccess(res, { success: true });
});

/**
 * Lists all session records associated with the current user.
 * @param {import('express').Request} req - The Express request object containing authenticated `req.user`.
 * @param {import('express').Response} res - The Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when the list of sessions is returned.
 */
export const getSessions = asyncHandler(async (req, res, next) => {
  const sessions = await AuthService.listSessions(req.user.userId);
  sendSuccess(res, sessions);
});

/**
 * Revokes a specific active session.
 * Returns 404 if the session ID is invalid or belongs to another user.
 * @param {import('express').Request} req - The Express request object containing session ID in params.
 * @param {import('express').Response} res - The Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when session is revoked.
 */
export const revokeSession = asyncHandler(async (req, res, next) => {
  const ok = await AuthService.revokeSession(req.params.id, req.user.userId);
  if (!ok) throw notFound('Session not found');
  sendSuccess(res, { success: true });
});
