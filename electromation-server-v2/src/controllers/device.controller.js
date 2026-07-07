import * as DeviceService from '../services/device.service.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';
import { sendSuccess } from '../utils/api-response.js';

/**
 * Retrieves all registered devices, optionally filtered by room.
 * @param {import('express').Request} req - Express request object containing optional `room_id` in `req.query`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Resolves when response is sent.
 */
export const getDevices = asyncHandler(async (req, res, next) => {
  const { room_id } = req.query;
  sendSuccess(res, await DeviceService.getAllDevices({ room_id }));
});

/**
 * Retrieves details of a specific device by its unique ID.
 * @param {import('express').Request} req - Express request object containing device ID in `req.params.id`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Resolves when response is sent.
 */
export const getDevice = asyncHandler(async (req, res, next) => {
  sendSuccess(res, await DeviceService.getDeviceById(req.params.id));
});

/**
 * Creates a new device (e.g. a Matter device placeholder or virtual device).
 * @param {import('express').Request} req - Express request containing device fields in `req.body`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Resolves when response is sent.
 */
export const createDevice = asyncHandler(async (req, res, next) => {
  const device = await DeviceService.createDevice(req.body);
  sendSuccess(res, device, 201, 'Created');
});

/**
 * Updates an existing device's details (such as name or settings).
 * @param {import('express').Request} req - Express request containing device ID in `req.params.id` and updated fields in `req.body`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Resolves when response is sent.
 */
export const updateDevice = asyncHandler(async (req, res, next) => {
  const device = await DeviceService.updateDevice(req.params.id, req.body);
  sendSuccess(res, device);
});

/**
 * Deletes a device from the database and terminates active integrations if necessary.
 * @param {import('express').Request} req - Express request containing device ID in `req.params.id`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Resolves when response is sent.
 */
export const deleteDevice = asyncHandler(async (req, res, next) => {
  const result = await DeviceService.deleteDevice(req.params.id);
  sendSuccess(res, result);
});

/**
 * Sets the value of a specific feature of a device (e.g., toggles power, modifies brightness).
 * @param {import('express').Request} req - Express request containing device ID in `req.params.id`, feature ID in `req.params.featureId`, and new value in `req.body.value`.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next middleware function.
 * @returns {Promise<void>} Resolves when value change is executed and responded.
 */
export const setFeatureValue = asyncHandler(async (req, res, next) => {
  const { id: deviceId, featureId } = req.params;
  const { value } = req.body;
  const updated = await DeviceService.setFeatureValue(deviceId, featureId, value, req.user?.userId);
  sendSuccess(res, updated);
});
