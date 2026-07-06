/**
 * api/controllers/device.controller.js
 */

import * as DeviceService from '../../services/device.service.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';

/**
 * Retrieves all registered devices, optionally filtered by room.
 * @param {import('express').Request} req - Express request object containing optional `room_id` in `req.query`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {void}
 */
export function getDevices(req, res, next) {
  try {
    const { room_id } = req.query;
    res.json(DeviceService.getAllDevices({ room_id }));
  } catch (e) { next(e); }
}

/**
 * Retrieves details of a specific device by its unique ID.
 * @param {import('express').Request} req - Express request object containing device ID in `req.params.id`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {void}
 */
export function getDevice(req, res, next) {
  try {
    res.json(DeviceService.getDeviceById(req.params.id));
  } catch (e) { next(e); }
}

/**
 * Creates a new device (e.g. a Matter device placeholder or virtual device).
 * @param {import('express').Request} req - Express request containing device fields in `req.body`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Resolves when response is sent.
 */
export const createDevice = asyncHandler(async (req, res, next) => {
  try {
    const device = await DeviceService.createDevice(req.body);
    res.status(201).json(device);
  } catch (e) { next(e); }
});

/**
 * Updates an existing device's details (such as name or settings).
 * @param {import('express').Request} req - Express request containing device ID in `req.params.id` and updated fields in `req.body`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {void}
 */
export function updateDevice(req, res, next) {
  try {
    const device = DeviceService.updateDevice(req.params.id, req.body);
    res.json(device);
  } catch (e) { next(e); }
}

/**
 * Deletes a device from the database and terminates active integrations if necessary.
 * @param {import('express').Request} req - Express request containing device ID in `req.params.id`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Resolves when response is sent.
 */
export const deleteDevice = asyncHandler(async (req, res, next) => {
  try {
    res.json(await DeviceService.deleteDevice(req.params.id));
  } catch (e) { next(e); }
});

const lastCommandTime = new Map();

/**
 * Sets the value of a specific feature of a device (e.g., toggles power, modifies brightness).
 * Implements client rate-limiting per device (max 1 command per 250ms) to safeguard the Matter mesh network.
 * @param {import('express').Request} req - Express request containing device ID in `req.params.id`, feature ID in `req.params.featureId`, and new value in `req.body.value`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Resolves when value change is executed and responded.
 */
export const setFeatureValue = asyncHandler(async (req, res, next) => {
  try {
    const { id: deviceId, featureId } = req.params;
    const { value } = req.body;

    if (value === undefined || value === null) {
      return res.status(400).json({ error: 'ValidationError', message: '"value" is required in request body' });
    }

    const now = Date.now();
    const last = lastCommandTime.get(deviceId) || 0;
    if (now - last < 250) {
      return res.status(429).json({ 
        error: 'TooManyRequests', 
        message: 'Commands are being sent too quickly. Please wait 250ms to protect the Matter network.' 
      });
    }
    lastCommandTime.set(deviceId, now);

    const updated = await DeviceService.setFeatureValue(deviceId, featureId, value, req.user?.userId);
    res.json(updated);
  } catch (e) { next(e); }
});
