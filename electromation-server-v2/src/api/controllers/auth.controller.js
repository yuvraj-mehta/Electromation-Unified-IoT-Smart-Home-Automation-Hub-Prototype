/**
 * api/controllers/auth.controller.js
 *
 * DESIGN-3 FIX: Pass req.headers['user-agent'] through to login/signup
 * so the session record captures which browser/client created it.
 */

import * as AuthService from '../../services/auth.service.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';

/**
 * Checks whether initial hub registration setup is required.
 * @param {import('express').Request} req - The Express request object.
 * @param {import('express').Response} res - The Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when the response is sent.
 */
export const setupCheck = asyncHandler(async (req, res, next) => {
  try {
    res.json({ setup_required: AuthService.isSetupRequired() });
  } catch (e) { next(e); }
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
  try {
    const result = await AuthService.signup(req.body, req.headers['user-agent']);
    res.status(201).json(result);
  } catch (e) { next(e); }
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
  try {
    const result = await AuthService.login(req.body, req.headers['user-agent']);
    res.json(result);
  } catch (e) { next(e); }
});

/**
 * Handles JWT access token rotation using a valid refresh token.
 * @param {import('express').Request} req - The Express request object containing `refresh_token`.
 * @param {import('express').Response} res - The Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when token is rotated.
 */
export const refreshToken = asyncHandler(async (req, res, next) => {
  try {
    const { refresh_token } = req.body;
    const tokens = await AuthService.refreshToken(refresh_token);
    res.json(tokens);
  } catch (e) { next(e); }
});

/**
 * Revokes the current authenticated session.
 * @param {import('express').Request} req - The Express request object containing authenticated `req.user`.
 * @param {import('express').Response} res - The Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when user session is logged out.
 */
export const logout = asyncHandler(async (req, res, next) => {
  try {
    AuthService.revokeSession(req.user.sessionId, req.user.userId);
    res.json({ success: true });
  } catch (e) { next(e); }
});

/**
 * Lists all session records associated with the current user.
 * @param {import('express').Request} req - The Express request object containing authenticated `req.user`.
 * @param {import('express').Response} res - The Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when the list of sessions is returned.
 */
export const getSessions = asyncHandler(async (req, res, next) => {
  try {
    const sessions = AuthService.listSessions(req.user.userId);
    res.json(sessions);
  } catch (e) { next(e); }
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
  try {
    const ok = AuthService.revokeSession(req.params.id, req.user.userId);
    if (!ok) return res.status(404).json({ message: 'Session not found' });
    res.json({ success: true });
  } catch (e) { next(e); }
});
