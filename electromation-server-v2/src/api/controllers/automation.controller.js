/**
 * api/controllers/automation.controller.js
 *
 * Thin controller — delegates all logic to automation.service.js.
 */

import * as AutomationService from '../../services/automation.service.js';

/**
 * Retrieves all automation schedules created by or assigned to the current user.
 * @param {import('express').Request} req - Express request object containing `req.user.userId`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {void}
 */
export function getSchedules(req, res, next) {
  try {
    res.json(AutomationService.getSchedules(req.user.userId));
  } catch (e) { next(e); }
}

/**
 * Retrieves details of a specific automation schedule by its unique ID.
 * @param {import('express').Request} req - Express request object containing schedule ID in `req.params.id`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {void}
 */
export function getSchedule(req, res, next) {
  try {
    res.json(AutomationService.getScheduleById(req.params.id));
  } catch (e) { next(e); }
}

/**
 * Creates a new automation schedule (e.g. cron triggers, device action rules).
 * @param {import('express').Request} req - Express request containing schedule fields in `req.body` and user ID in `req.user.userId`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {void}
 */
export function createSchedule(req, res, next) {
  try {
    const schedule = AutomationService.createSchedule({
      user_id: req.user.userId,
      ...req.body,
    });
    res.status(201).json(schedule);
  } catch (e) { next(e); }
}

/**
 * Updates the fields of an existing automation schedule.
 * @param {import('express').Request} req - Express request containing schedule ID in `req.params.id` and field values to change in `req.body`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {void}
 */
export function updateSchedule(req, res, next) {
  try {
    res.json(AutomationService.updateSchedule(req.params.id, req.body));
  } catch (e) { next(e); }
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
  try {
    const { is_enabled } = req.body;
    if (typeof is_enabled !== 'boolean' && is_enabled !== 0 && is_enabled !== 1) {
      return res.status(400).json({ error: 'ValidationError', message: '"is_enabled" must be a boolean' });
    }
    res.json(AutomationService.toggleSchedule(req.params.id, Boolean(is_enabled)));
  } catch (e) { next(e); }
}

/**
 * Deletes an automation schedule and unregisters its cron triggers or intervals.
 * @param {import('express').Request} req - Express request containing schedule ID in `req.params.id`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {void}
 */
export function deleteSchedule(req, res, next) {
  try {
    res.json(AutomationService.deleteSchedule(req.params.id));
  } catch (e) { next(e); }
}
