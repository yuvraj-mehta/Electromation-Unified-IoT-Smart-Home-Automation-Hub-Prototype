import db from '../config/db.js';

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

export const findAll = () => stmtAllRooms.all();
export const findById = (id) => stmtRoomById.get(id);
export const insert = (id, name, icon, userId, createdAt, updatedAt) =>
  stmtInsertRoom.run(id, name, icon, userId, createdAt, updatedAt);
export const update = (name, icon, updatedAt, id) =>
  stmtUpdateRoom.run(name, icon, updatedAt, id);
export const remove = (id) => stmtDeleteRoom.run(id);
export const findDevicesByRoomId = (roomId) => stmtDevicesByRoom.all(roomId);
export const findFeaturesByDeviceId = (deviceId) => stmtFeaturesByDevice.all(deviceId);
