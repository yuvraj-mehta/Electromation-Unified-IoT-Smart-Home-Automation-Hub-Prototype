import db from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

const stmtDeviceById = db.prepare('SELECT * FROM devices WHERE id = ?');
const stmtDeviceByNodeId = db.prepare('SELECT * FROM devices WHERE matter_node_id = ?');
const stmtAllDevices = db.prepare('SELECT * FROM devices ORDER BY name');
const stmtDevicesByRoom = db.prepare('SELECT * FROM devices WHERE room_id = ? ORDER BY name');
const stmtFeaturesByDevice = db.prepare('SELECT * FROM device_features WHERE device_id = ? ORDER BY type');
const stmtFeatureById = db.prepare('SELECT * FROM device_features WHERE id = ? AND device_id = ?');
const stmtFeatureByCluster = db.prepare(
  'SELECT * FROM device_features WHERE device_id = ? AND matter_cluster = ?'
);
const stmtFeatureByClusterAndEndpoint = db.prepare(
  'SELECT * FROM device_features WHERE device_id = ? AND matter_cluster = ? AND endpoint_id = ?'
);
const stmtInsertDevice = db.prepare(`
  INSERT INTO devices (id, matter_node_id, name, nickname, type, brand, room_id, icon, is_online, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
`);
const stmtInsertFeature = db.prepare(`
  INSERT INTO device_features
    (id, device_id, name, category, type, min_value, max_value, step, unit, read_only, current_value, matter_cluster, endpoint_id, last_updated)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);
const stmtUpdateDevice = db.prepare(`
  UPDATE devices SET name = ?, nickname = ?, brand = ?, room_id = ?, icon = ?, updated_at = ? WHERE id = ?
`);
const stmtDeleteDevice = db.prepare('DELETE FROM devices WHERE id = ?');
const stmtUpdateFeature = db.prepare(
  'UPDATE device_features SET current_value = ?, last_updated = ? WHERE id = ?'
);
const stmtMarkOnline = db.prepare('UPDATE devices SET is_online = 1, updated_at = ? WHERE id = ?');
const stmtMarkAllOffline = db.prepare('UPDATE devices SET is_online = 0');
const stmtRoomExists = db.prepare('SELECT id FROM rooms WHERE id = ?');
const stmtRoomByName = db.prepare('SELECT id FROM rooms WHERE name = ?');
const stmtInsertRoom = db.prepare('INSERT INTO rooms (id, name, created_at, updated_at) VALUES (?, ?, ?, ?)');

export const findById = (id) => stmtDeviceById.get(id);
export const findByNodeId = (nodeId) => stmtDeviceByNodeId.get(nodeId);
export const findAll = () => stmtAllDevices.all();
export const findByRoomId = (roomId) => stmtDevicesByRoom.all(roomId);
export const findFeatures = (deviceId) => stmtFeaturesByDevice.all(deviceId);
export const findFeatureById = (featureId, deviceId) => stmtFeatureById.get(featureId, deviceId);
export const findFeatureByCluster = (deviceId, cluster) => stmtFeatureByCluster.get(deviceId, cluster);
export const findFeatureByClusterAndEndpoint = (deviceId, cluster, endpointId) =>
  stmtFeatureByClusterAndEndpoint.get(deviceId, cluster, endpointId);
export const insertDevice = (...params) => stmtInsertDevice.run(...params);
export const insertFeature = (...params) => stmtInsertFeature.run(...params);
export const updateDevice = (...params) => stmtUpdateDevice.run(...params);
export const deleteDevice = (id) => stmtDeleteDevice.run(id);
export const updateFeature = (value, lastUpdated, id) => stmtUpdateFeature.run(value, lastUpdated, id);
export const markOnline = (updatedAt, id) => stmtMarkOnline.run(updatedAt, id);
export const markAllOffline = () => stmtMarkAllOffline.run();
export const findRoomExists = (roomId) => stmtRoomExists.get(roomId);
export const findRoomByName = (name) => stmtRoomByName.get(name);
export const insertRoom = (id, name, createdAt, updatedAt) => stmtInsertRoom.run(id, name, createdAt, updatedAt);

export const createDeviceTx = db.transaction((deviceParams, featureTemplates, deviceId) => {
  const [id, matter_node_id, name, nickname, type, brand, room_id, icon, now] = deviceParams;
  stmtInsertDevice.run(id, matter_node_id, name, nickname, type, brand, room_id, icon, now, now);

  for (const tpl of featureTemplates) {
    stmtInsertFeature.run(
      uuidv4(), deviceId, tpl.name, tpl.category, tpl.type,
      tpl.min_value, tpl.max_value, tpl.step, tpl.unit ?? null,
      tpl.read_only, tpl.current_value, tpl.matter_cluster ?? null, tpl.endpoint_id ?? 1, now
    );
  }
});
