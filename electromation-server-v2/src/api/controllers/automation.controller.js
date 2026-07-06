/**
 * api/controllers/automation.controller.js
 *
 * Thin controller — delegates all logic to automation.service.js.
 */

import * as AutomationService from '../../services/automation.service.js';
import { sendSuccess } from '../../utils/api-response.js';
import { badRequest } from '../../utils/api-error.js';

/**
 * Retrieves all automation schedules created by or assigned to the current user.
 * @param {import('express').Request} req - Express request object containing `req.user.userId`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {void}
 */
export function getSchedules(req, res, next) {
  sendSuccess(res, AutomationService.getSchedules(req.user.userId));
}

/**
 * Retrieves details of a specific automation schedule by its unique ID.
 * @param {import('express').Request} req - Express request object containing schedule ID in `req.params.id`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {void}
 */
export function getSchedule(req, res, next) {
  sendSuccess(res, AutomationService.getScheduleById(req.params.id));
}

/**
 * Creates a new automation schedule (e.g. cron triggers, device action rules).
 * @param {import('express').Request} req - Express request containing schedule fields in `req.body` and user ID in `req.user.userId`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {void}
 */
export function createSchedule(req, res, next) {
  const schedule = AutomationService.createSchedule({
    user_id: req.user.userId,
    ...req.body,
  });
  sendSuccess(res, schedule, 201, 'Created');
}

/**
 * Updates the fields of an existing automation schedule.
 * @param {import('express').Request} req - Express request containing schedule ID in `req.params.id` and field values to change in `req.body`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {void}
 */
export function updateSchedule(req, res, next) {
  sendSuccess(res, AutomationService.updateSchedule(req.params.id, req.body));
}

/**
 * Toggles the status of a schedule (enabled/disabled).
 * Validates that `is_enabled` is provided and is a boolean value.
 * @param {import('express').Request} req - Express request containing schedule ID in `req.params.id` and status flag `is_enabled` in `req.body`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {void}
 */
export function toggleSchedule(req, res, next) {
  const { is_enabled } = req.body;
  if (typeof is_enabled !== 'boolean' && is_enabled !== 0 && is_enabled !== 1) {
    throw badRequest('"is_enabled" must be a boolean');
  }
  sendSuccess(res, AutomationService.toggleSchedule(req.params.id, Boolean(is_enabled)));
}

/**
 * Deletes an automation schedule and unregisters its cron triggers or intervals.
 * @param {import('express').Request} req - Express request containing schedule ID in `req.params.id`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {void}
 */
export function deleteSchedule(req, res, next) {
  sendSuccess(res, AutomationService.deleteSchedule(req.params.id));
}
