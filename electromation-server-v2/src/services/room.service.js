/**
 * services/room.service.js
 *
 * CRUD for rooms. Each room is linked to devices via devices.room_id.
 *
 * Fixes applied:
 *   BUG-4 — prepared statements cached at module level
 */

import { v4 as uuidv4 } from 'uuid';
import { NotFoundError, ValidationError } from '../utils/errors.js';
import * as RoomRepository from '../repositories/room.repository.js';

// ─── Internal helpers ──────────────────────────────────────────────────────

/**
 * Attaches features to a device record.
 * @param {object} device - The device object.
 * @returns {object} The device object enriched with its features.
 */
function attachFeatures(device) {
  return { ...device, features: RoomRepository.findFeaturesByDeviceId(device.id) };
}

// ─── List all rooms ────────────────────────────────────────────────────────

/**
 * Retrieves all rooms sorted alphabetically by name.
 * @returns {Array<object>} List of rooms.
 */
export function getAllRooms() {
  return RoomRepository.findAll();
}

// ─── Get one room ──────────────────────────────────────────────────────────

/**
 * Retrieves a single room by its ID.
 * @param {string} id - The room ID.
 * @returns {object} The room record.
 */
export function getRoomById(id) {
  const room = RoomRepository.findById(id);
  if (!room) throw new NotFoundError('Room not found');
  return room;
}

// ─── Create room ───────────────────────────────────────────────────────────

/**
 * Creates a new room.
 * @param {object} params - The room parameters.
 * @param {string} params.name - The name of the room.
 * @param {string} [params.icon='Home'] - The icon identifier for the room.
 * @param {string} userId - The ID of the user creating the room.
 * @returns {object} The newly created room record.
 */
export function createRoom({ name, icon = 'Home' }, userId) {
  if (!name || !name.trim()) throw new ValidationError('Room name is required');

  const now = new Date().toISOString();
  const id  = uuidv4();

  RoomRepository.insert(id, name.trim(), icon, userId, now, now);
  return RoomRepository.findById(id);
}

// ─── Update room ───────────────────────────────────────────────────────────

/**
 * Updates an existing room.
 * @param {string} id - The room ID.
 * @param {object} params - The update fields.
 * @param {string} [params.name] - The new room name.
 * @param {string} [params.icon] - The new icon identifier.
 * @returns {object} The updated room record.
 */
export function updateRoom(id, { name, icon }) {
  const room = RoomRepository.findById(id);
  if (!room) throw new NotFoundError('Room not found');

  RoomRepository.update(name ?? room.name, icon ?? room.icon, new Date().toISOString(), id);
  return RoomRepository.findById(id);
}

// ─── Delete room ───────────────────────────────────────────────────────────

/**
 * Deletes a room by its ID.
 * @param {string} id - The room ID.
 * @returns {object} An object indicating success.
 */
export function deleteRoom(id) {
  if (!RoomRepository.findById(id)) throw new NotFoundError('Room not found');
  RoomRepository.remove(id);
  return { success: true };
}

// ─── Get devices in room ───────────────────────────────────────────────────

/**
 * Retrieves all devices associated with a given room.
 * @param {string} roomId - The room ID.
 * @returns {Array<object>} List of devices in the room, enriched with features.
 */
export function getDevicesInRoom(roomId) {
  if (!RoomRepository.findById(roomId)) throw new NotFoundError('Room not found');
  return RoomRepository.findDevicesByRoomId(roomId).map(attachFeatures);
}
