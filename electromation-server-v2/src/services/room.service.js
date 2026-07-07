import { v4 as uuidv4 } from 'uuid';
import { NotFoundError, ValidationError } from '../utils/errors.js';
import * as RoomRepository from '../repositories/room.repository.js';

// ─── Internal helpers ──────────────────────────────────────────────────────

/**
 * Attaches features to a device record.
 * @param {object} device - The device object.
 * @returns {Promise<object>} The device object enriched with its features.
 */
async function attachFeatures(device) {
  return { ...device, features: await RoomRepository.findFeaturesByDeviceId(device.id) };
}

// ─── List all rooms ────────────────────────────────────────────────────────

/**
 * Retrieves all rooms sorted alphabetically by name.
 * @returns {Promise<Array<object>>} List of rooms.
 */
export async function getAllRooms() {
  return await RoomRepository.findAll();
}

// ─── Get one room ──────────────────────────────────────────────────────────

/**
 * Retrieves a single room by its ID.
 * @param {string} id - The room ID.
 * @returns {Promise<object>} The room record.
 */
export async function getRoomById(id) {
  const room = await RoomRepository.findById(id);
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
 * @returns {Promise<object>} The newly created room record.
 */
export async function createRoom({ name, icon = 'Home' }, userId) {
  if (!name || !name.trim()) throw new ValidationError('Room name is required');

  const now = new Date().toISOString();
  const id  = uuidv4();

  await RoomRepository.insert(id, name.trim(), icon, userId, now, now);
  return await RoomRepository.findById(id);
}

// ─── Update room ───────────────────────────────────────────────────────────

/**
 * Updates an existing room.
 * @param {string} id - The room ID.
 * @param {object} params - The update fields.
 * @param {string} [params.name] - The new room name.
 * @param {string} [params.icon] - The new icon identifier.
 * @returns {Promise<object>} The updated room record.
 */
export async function updateRoom(id, { name, icon }) {
  const room = await RoomRepository.findById(id);
  if (!room) throw new NotFoundError('Room not found');

  await RoomRepository.update(name ?? room.name, icon ?? room.icon, new Date().toISOString(), id);
  return await RoomRepository.findById(id);
}

// ─── Delete room ───────────────────────────────────────────────────────────

/**
 * Deletes a room by its ID.
 * @param {string} id - The room ID.
 * @returns {Promise<object>} An object indicating success.
 */
export async function deleteRoom(id) {
  if (!(await RoomRepository.findById(id))) throw new NotFoundError('Room not found');
  await RoomRepository.remove(id);
  return { success: true };
}

// ─── Get devices in room ───────────────────────────────────────────────────

/**
 * Retrieves all devices associated with a given room.
 * @param {string} roomId - The room ID.
 * @returns {Promise<Array<object>>} List of devices in the room, enriched with features.
 */
export async function getDevicesInRoom(roomId) {
  if (!(await RoomRepository.findById(roomId))) throw new NotFoundError('Room not found');
  const devices = await RoomRepository.findDevicesByRoomId(roomId);
  return await Promise.all(devices.map(attachFeatures));
}
