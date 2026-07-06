/**
 * services/room.service.js
 *
 * CRUD for rooms. Each room is linked to devices via devices.room_id.
 *
 * Fixes applied:
 *   BUG-4 — prepared statements cached at module level
 */

import { v4 as uuidv4 } from 'uuid';
import db from '../config/db.js';
import { NotFoundError, ValidationError } from '../utils/errors.js';

// ─── Cached prepared statements (BUG-4) ───────────────────────────────────

const stmtAllRooms        = db.prepare('SELECT * FROM rooms ORDER BY name ASC');
const stmtRoomById        = db.prepare('SELECT * FROM rooms WHERE id = ?');
const stmtInsertRoom      = db.prepare(`
  INSERT INTO rooms (id, name, icon, created_by, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?)
`);
const stmtUpdateRoom      = db.prepare(`
  UPDATE rooms SET name = ?, icon = ?, updated_at = ? WHERE id = ?
`);
const stmtDeleteRoom      = db.prepare('DELETE FROM rooms WHERE id = ?');
const stmtDevicesByRoom   = db.prepare('SELECT * FROM devices WHERE room_id = ?');
const stmtFeaturesByDevice = db.prepare(
  'SELECT * FROM device_features WHERE device_id = ? ORDER BY type'
);

// ─── Internal helpers ──────────────────────────────────────────────────────

/**
 * Attaches features to a device record.
 * @param {object} device - The device object.
 * @returns {object} The device object enriched with its features.
 */
function attachFeatures(device) {
  return { ...device, features: stmtFeaturesByDevice.all(device.id) };
}

// ─── List all rooms ────────────────────────────────────────────────────────

/**
 * Retrieves all rooms sorted alphabetically by name.
 * @returns {Array<object>} List of rooms.
 */
export function getAllRooms() {
  return stmtAllRooms.all();
}

// ─── Get one room ──────────────────────────────────────────────────────────

/**
 * Retrieves a single room by its ID.
 * @param {string} id - The room ID.
 * @returns {object} The room record.
 */
export function getRoomById(id) {
  const room = stmtRoomById.get(id);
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

  stmtInsertRoom.run(id, name.trim(), icon, userId, now, now);
  return stmtRoomById.get(id);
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
  const room = stmtRoomById.get(id);
  if (!room) throw new NotFoundError('Room not found');

  stmtUpdateRoom.run(name ?? room.name, icon ?? room.icon, new Date().toISOString(), id);
  return stmtRoomById.get(id);
}

// ─── Delete room ───────────────────────────────────────────────────────────

/**
 * Deletes a room by its ID.
 * @param {string} id - The room ID.
 * @returns {object} An object indicating success.
 */
export function deleteRoom(id) {
  if (!stmtRoomById.get(id)) throw new NotFoundError('Room not found');
  stmtDeleteRoom.run(id);
  return { success: true };
}

// ─── Get devices in room ───────────────────────────────────────────────────

/**
 * Retrieves all devices associated with a given room.
 * @param {string} roomId - The room ID.
 * @returns {Array<object>} List of devices in the room, enriched with features.
 */
export function getDevicesInRoom(roomId) {
  if (!stmtRoomById.get(roomId)) throw new NotFoundError('Room not found');
  return stmtDevicesByRoom.all(roomId).map(attachFeatures);
}
