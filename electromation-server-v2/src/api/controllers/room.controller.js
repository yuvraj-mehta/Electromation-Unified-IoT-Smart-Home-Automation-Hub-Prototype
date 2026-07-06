/**
 * api/controllers/room.controller.js
 */

import * as RoomService from '../../services/room.service.js';
import { sendSuccess } from '../../utils/api-response.js';

/**
 * Retrieves all registered rooms sorted by name.
 * @param {import('express').Request} req - The Express request object.
 * @param {import('express').Response} res - The Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {void}
 */
export function getRooms(req, res, next) {
  sendSuccess(res, RoomService.getAllRooms());
}

/**
 * Retrieves a single room details by ID.
 * @param {import('express').Request} req - The Express request object containing room ID in params.
 * @param {import('express').Response} res - The Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {void}
 */
export function getRoom(req, res, next) {
  sendSuccess(res, RoomService.getRoomById(req.params.id));
}

/**
 * Creates a new room.
 * @param {import('express').Request} req - The Express request object containing room properties.
 * @param {import('express').Response} res - The Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {void}
 */
export function createRoom(req, res, next) {
  const room = RoomService.createRoom(req.body, req.user.userId);
  sendSuccess(res, room, 201, 'Created');
}

/**
 * Updates properties of a room.
 * @param {import('express').Request} req - Express request object containing room update fields in body and ID in params.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {void}
 */
export function updateRoom(req, res, next) {
  const room = RoomService.updateRoom(req.params.id, req.body);
  sendSuccess(res, room);
}

/**
 * Deletes a room by ID.
 * @param {import('express').Request} req - Express request object containing room ID in params.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {void}
 */
export function deleteRoom(req, res, next) {
  sendSuccess(res, RoomService.deleteRoom(req.params.id));
}

/**
 * Retrieves all devices configured within a specific room.
 * @param {import('express').Request} req - Express request object containing room ID in params.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {void}
 */
export function getRoomDevices(req, res, next) {
  const devices = RoomService.getDevicesInRoom(req.params.id);
  sendSuccess(res, devices);
}
