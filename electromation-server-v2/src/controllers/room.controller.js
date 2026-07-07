import * as RoomService from '../services/room.service.js';
import { sendSuccess } from '../utils/api-response.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';

/**
 * Retrieves all registered rooms sorted by name.
 * @param {import('express').Request} req - The Express request object.
 * @param {import('express').Response} res - The Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when rooms are returned.
 */
export const getRooms = asyncHandler(async (req, res, next) => {
  sendSuccess(res, await RoomService.getAllRooms());
});

/**
 * Retrieves a single room details by ID.
 * @param {import('express').Request} req - The Express request object containing room ID in params.
 * @param {import('express').Response} res - The Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when room is returned.
 */
export const getRoom = asyncHandler(async (req, res, next) => {
  sendSuccess(res, await RoomService.getRoomById(req.params.id));
});

/**
 * Creates a new room.
 * @param {import('express').Request} req - The Express request object containing room properties.
 * @param {import('express').Response} res - The Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when room is created.
 */
export const createRoom = asyncHandler(async (req, res, next) => {
  const room = await RoomService.createRoom(req.body, req.user.userId);
  sendSuccess(res, room, 201, 'Created');
});

/**
 * Updates properties of a room.
 * @param {import('express').Request} req - Express request object containing room update fields in body and ID in params.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when room is updated.
 */
export const updateRoom = asyncHandler(async (req, res, next) => {
  const room = await RoomService.updateRoom(req.params.id, req.body);
  sendSuccess(res, room);
});

/**
 * Deletes a room by ID.
 * @param {import('express').Request} req - Express request object containing room ID in params.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when room is deleted.
 */
export const deleteRoom = asyncHandler(async (req, res, next) => {
  sendSuccess(res, await RoomService.deleteRoom(req.params.id));
});

/**
 * Retrieves all devices configured within a specific room.
 * @param {import('express').Request} req - Express request object containing room ID in params.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {Promise<void>} Resolves when devices are returned.
 */
export const getRoomDevices = asyncHandler(async (req, res, next) => {
  const devices = await RoomService.getDevicesInRoom(req.params.id);
  sendSuccess(res, devices);
});
