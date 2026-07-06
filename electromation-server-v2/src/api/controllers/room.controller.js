/**
 * api/controllers/room.controller.js
 */

import * as RoomService from '../../services/room.service.js';

/**
 * Retrieves all registered rooms sorted by name.
 * @param {import('express').Request} req - The Express request object.
 * @param {import('express').Response} res - The Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {void}
 */
export function getRooms(req, res, next) {
  try {
    res.json(RoomService.getAllRooms());
  } catch (e) { next(e); }
}

/**
 * Retrieves a single room details by ID.
 * @param {import('express').Request} req - The Express request object containing room ID in params.
 * @param {import('express').Response} res - The Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {void}
 */
export function getRoom(req, res, next) {
  try {
    res.json(RoomService.getRoomById(req.params.id));
  } catch (e) { next(e); }
}

/**
 * Creates a new room.
 * @param {import('express').Request} req - The Express request object containing room properties.
 * @param {import('express').Response} res - The Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {void}
 */
export function createRoom(req, res, next) {
  try {
    const room = RoomService.createRoom(req.body, req.user.userId);
    res.status(201).json(room);
  } catch (e) { next(e); }
}

/**
 * Updates properties of a room.
 * @param {import('express').Request} req - Express request object containing room update fields in body and ID in params.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {void}
 */
export function updateRoom(req, res, next) {
  try {
    const room = RoomService.updateRoom(req.params.id, req.body);
    res.json(room);
  } catch (e) { next(e); }
}

/**
 * Deletes a room by ID.
 * @param {import('express').Request} req - Express request object containing room ID in params.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {void}
 */
export function deleteRoom(req, res, next) {
  try {
    res.json(RoomService.deleteRoom(req.params.id));
  } catch (e) { next(e); }
}

/**
 * Retrieves all devices configured within a specific room.
 * @param {import('express').Request} req - Express request object containing room ID in params.
 * @param {import('express').Response} res - Express response object.
 * @param {import('express').NextFunction} next - Express next function.
 * @returns {void}
 */
export function getRoomDevices(req, res, next) {
  try {
    const devices = RoomService.getDevicesInRoom(req.params.id);
    res.json(devices);
  } catch (e) { next(e); }
}
