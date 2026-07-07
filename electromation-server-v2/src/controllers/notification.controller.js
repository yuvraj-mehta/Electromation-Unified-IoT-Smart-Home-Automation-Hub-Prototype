/**
 * api/controllers/notification.controller.js
 *
 * Handlers for notification-related REST endpoints.
 */

import * as notificationService from '../services/notification.service.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';
import { sendSuccess } from '../utils/api-response.js';
import { unauthorized } from '../utils/api-error.js';

/**
 * Retrieves the list of notifications for the authenticated user.
 * @param {import('express').Request} req - Express request object containing user ID in `req.user`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Resolves when notifications are sent.
 */
export const index = asyncHandler(async (req, res, next) => {
  const userId = req.user.userId || req.user.id;
  if (!userId) throw unauthorized('User ID missing from token');
  
  const list = await notificationService.getNotifications(userId);
  sendSuccess(res, list);
});

/**
 * Marks a specific notification as read.
 * @param {import('express').Request} req - Express request containing notification ID in `req.params.id`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Resolves when update is completed.
 */
export const markRead = asyncHandler(async (req, res, next) => {
  const userId = req.user.userId || req.user.id;
  const result = await notificationService.markRead(userId, req.params.id);
  sendSuccess(res, result);
});

/**
 * Marks all notifications as read for the authenticated user.
 * @param {import('express').Request} req - Express request object containing `req.user`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Resolves when update is completed.
 */
export const markAllRead = asyncHandler(async (req, res, next) => {
  const userId = req.user.userId || req.user.id;
  const result = await notificationService.markAllRead(userId);
  sendSuccess(res, result);
});

/**
 * Deletes a specific notification.
 * @param {import('express').Request} req - Express request containing notification ID in `req.params.id`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Resolves when deletion is completed.
 */
export const remove = asyncHandler(async (req, res, next) => {
  const userId = req.user.userId || req.user.id;
  const result = await notificationService.deleteNotification(userId, req.params.id);
  sendSuccess(res, result);
});

/**
 * Clears/deletes all notifications for the authenticated user.
 * @param {import('express').Request} req - Express request object containing `req.user`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Resolves when all notifications are deleted.
 */
export const clear = asyncHandler(async (req, res, next) => {
  const userId = req.user.userId || req.user.id;
  const result = await notificationService.deleteAllNotifications(userId);
  sendSuccess(res, result);
});
