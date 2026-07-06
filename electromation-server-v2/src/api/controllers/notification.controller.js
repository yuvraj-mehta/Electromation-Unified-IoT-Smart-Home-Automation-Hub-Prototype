/**
 * api/controllers/notification.controller.js
 *
 * Handlers for notification-related REST endpoints.
 */

import * as notificationService from '../../services/notification.service.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';

/**
 * Retrieves the list of notifications for the authenticated user.
 * @param {import('express').Request} req - Express request object containing user ID in `req.user`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Resolves when notifications are sent.
 */
export const index = asyncHandler(async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    if (!userId) return res.status(401).json({ message: 'User ID missing from token' });
    
    const list = notificationService.getNotifications(userId);
    res.json(list);
  } catch (err) {
    next(err);
  }
});

/**
 * Marks a specific notification as read.
 * @param {import('express').Request} req - Express request containing notification ID in `req.params.id`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Resolves when update is completed.
 */
export const markRead = asyncHandler(async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    const result = notificationService.markRead(userId, req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * Marks all notifications as read for the authenticated user.
 * @param {import('express').Request} req - Express request object containing `req.user`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Resolves when update is completed.
 */
export const markAllRead = asyncHandler(async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    const result = notificationService.markAllRead(userId);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * Deletes a specific notification.
 * @param {import('express').Request} req - Express request containing notification ID in `req.params.id`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Resolves when deletion is completed.
 */
export const remove = asyncHandler(async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    const result = notificationService.deleteNotification(userId, req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * Clears/deletes all notifications for the authenticated user.
 * @param {import('express').Request} req - Express request object containing `req.user`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Resolves when all notifications are deleted.
 */
export const clear = asyncHandler(async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    const result = notificationService.deleteAllNotifications(userId);
    res.json(result);
  } catch (err) {
    next(err);
  }
});
