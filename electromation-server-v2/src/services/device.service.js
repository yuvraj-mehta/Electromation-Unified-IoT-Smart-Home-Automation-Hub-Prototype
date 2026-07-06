/**
 * services/device.service.js
 *
 * CRUD for devices and their features.
 * Cluster-Driven UI: device type and features are inferred from the Matter
 * cluster manifest (via getNodeSupportedClusters) rather than user selection.
 *
 * The device_features table is the single source of truth for state.
 * When a command is sent, we:
 *   1. Dispatch the command to the embedded Matter stack (if device has matter_node_id)
 *   2. Update device_features.current_value in our DB
 *   3. Broadcast DEVICE_STATE_CHANGED over WebSocket
 *
 * Fixes applied:
 *   BUG-4    — prepared statements cached at module level
 *   DESIGN-1 — device + features creation wrapped in a DB transaction
 *   LOGIC-1  — removed dead callMatterServer() function
 *   LOGIC-3  — native Matter command paths verified against actionRoutes.js
 *   LOGIC-5  — power command: skip if value already matches current_value
 *              (avoids accidentally toggling a light that's already in desired state)
 */

import { v4 as uuidv4 } from 'uuid';
import db from '../config/db.js';
import { broadcast } from '../websocket/gateway.js';
import { ConflictError, NotFoundError, ValidationError } from '../utils/errors.js';
import * as notificationService from './notification.service.js';
import { setMatterPower, setMatterBrightness, setMatterColor, setMatterFanSpeed, setMatterLock, setMatterWindowPosition, decommissionDevice, getNodeSupportedClusters } from '../matter/index.js';

// ─── Cluster-Driven Feature Engine ────────────────────────────────────────

/**
 * CLUSTER_FEATURE_MAP
 * Maps a Matter cluster name to the feature descriptor it produces.
 * This is the single authoritative definition — no static FEATURE_TEMPLATES.
 */
const CLUSTER_FEATURE_MAP = {
  OnOff: (category, ep) => ({
    name: 'Power',
    category,
    type: 'power',
    min_value: 0,
    max_value: 1,
    step: 1,
    unit: null,
    read_only: 0,
    current_value: 'OFF',
    matter_cluster: 'OnOff',
    endpoint_id: ep,
  }),
  LevelControl: (category, ep) => ({
    name: 'Brightness',
    category,
    type: 'brightness',
    min_value: 0,
    max_value: 100,
    step: 1,
    unit: '%',
    read_only: 0,
    current_value: 100,
    matter_cluster: 'LevelControl',
    endpoint_id: ep,
  }),
  ColorControl: (category, ep) => ({
    name: 'Color',
    category,
    type: 'color',
    min_value: 0,
    max_value: 360,
    step: 1,
    unit: null,
    read_only: 0,
    current_value: '#ffffff',
    matter_cluster: 'ColorControl',
    endpoint_id: ep,
  }),
  FanControl: (_category, ep) => ({
    name: 'Speed',
    category: 'fan',
    type: 'speed',
    min_value: 0,
    max_value: 100,
    step: 1,
    unit: '%',
    read_only: 0,
    current_value: 50,
    matter_cluster: 'FanControl',
    endpoint_id: ep,
  }),
  TemperatureMeasurement: (_category, ep) => ({
    name: 'Temperature',
    category: 'sensor',
    type: 'temperature',
    min_value: -40,
    max_value: 125,
    step: 0.1,
    unit: '°C',
    read_only: 1,
    current_value: '0',
    matter_cluster: 'TemperatureMeasurement',
    endpoint_id: ep,
  }),
  RelativeHumidityMeasurement: (_category, ep) => ({
    name: 'Humidity',
    category: 'sensor',
    type: 'humidity',
    min_value: 0,
    max_value: 100,
    step: 0.1,
    unit: '%',
    read_only: 1,
    current_value: '0',
    matter_cluster: 'RelativeHumidityMeasurement',
    endpoint_id: ep,
  }),
  OccupancySensing: (_category, ep) => ({
    name: 'Motion',
    category: 'sensor',
    type: 'motion',
    min_value: 0,
    max_value: 1,
    step: 1,
    unit: null,
    read_only: 1,
    current_value: 'OFF',
    matter_cluster: 'OccupancySensing',
    endpoint_id: ep,
  }),
  DoorLock: (_category, ep) => ({
    name: 'Lock',
    category: 'lock',
    type: 'lock',
    min_value: 0,
    max_value: 1,
    step: 1,
    unit: null,
    read_only: 0,
    current_value: 'LOCKED',
    matter_cluster: 'DoorLock',
    endpoint_id: ep,
  }),
  WindowCovering: (_category, ep) => ({
    name: 'Position',
    category: 'cover',
    type: 'position',
    min_value: 0,
    max_value: 100,
    step: 1,
    unit: '%',
    read_only: 0,
    current_value: 0,
    matter_cluster: 'WindowCovering',
    endpoint_id: ep,
  }),
  BooleanState: (_category, ep) => ({
    name: 'Contact',
    category: 'sensor',
    type: 'contact',
    min_value: 0,
    max_value: 1,
    step: 1,
    unit: null,
    read_only: 1,
    current_value: 'CLOSED',
    matter_cluster: 'BooleanState',
    endpoint_id: ep,
  }),
};

/**
 * Determines the device type from the cluster manifest using a priority table.
 * Priority order (highest wins): FanControl -> fan, Color/Level -> light, OnOff only -> switches, sensor -> sensor.
 * @param {object} endpointsMap - Map of endpoints to their supported clusters.
 * @returns {string} Inferred category type (e.g. 'fan', 'light', 'switches', 'sensor', 'lock', 'cover').
 */
export function inferDeviceType(endpointsMap) {
  // Flatten all clusters across all endpoints into a Set
  const allClusters = new Set();
  for (const clusters of Object.values(endpointsMap)) {
    for (const [name, present] of Object.entries(clusters)) {
      if (present) allClusters.add(name);
    }
  }

  const hasFan     = allClusters.has('FanControl');
  const hasColor   = allClusters.has('ColorControl');
  const hasLevel   = allClusters.has('LevelControl');
  const hasOnOff   = allClusters.has('OnOff');
  const hasSensors = allClusters.has('TemperatureMeasurement')
                  || allClusters.has('RelativeHumidityMeasurement')
                  || allClusters.has('OccupancySensing')
                  || allClusters.has('BooleanState');
  const hasControl = hasFan || hasColor || hasLevel || hasOnOff;

  const hasDoorLock    = allClusters.has('DoorLock');
  const hasWindowCover = allClusters.has('WindowCovering');

  // Priority order: lock > cover > fan > light > switch > sensor
  if (hasDoorLock)                      return 'lock';
  if (hasWindowCover)                   return 'cover';
  if (hasFan)                           return 'fan';
  if ((hasColor || hasLevel) && !hasSensors) return 'light';
  if (hasColor || hasLevel)             return 'light';   // mixed: light wins over sensor
  if (hasOnOff && !hasSensors)          return 'switches';
  if (hasOnOff)                         return 'switches'; // mixed: switch wins over sensor
  if (hasSensors && !hasControl)        return 'sensor';
  return 'sensor'; // safe fallback
}

/**
 * Returns a default Lucide/Expo icon identifier string based on the device type.
 * @param {string} type - Inferred device type.
 * @returns {string} Icon identifier (e.g. 'Lightbulb', 'Fan', 'Activity').
 */
export function iconFromType(type) {
  const icons = {
    light: 'Lightbulb',
    fan: 'Fan',
    switches: 'PowerSquare',
    sensor: 'Activity',
    lock: 'Lock',
    cover: 'Blinds',
  };
  return icons[type] || 'Plug';
}

/**
 * Parses a cluster manifest to build feature templates to be inserted for a device on pairing.
 * Dedupes duplicate features and appends endpoint labels if duplicates exist across endpoints.
 * @param {string} inferredType - Inferred category type of the device.
 * @param {object} endpointsMap - Cluster availability map grouped by endpoint.
 * @returns {Array<object>} Evaluated feature templates to persist.
 */
export function buildFeaturesFromClusters(inferredType, endpointsMap) {
  const features = [];
  const seenClusters = new Set(); // deduplicate per endpoint, not globally

  for (const [epStr, clusters] of Object.entries(endpointsMap)) {
    const ep = Number(epStr);
    for (const [clusterName, present] of Object.entries(clusters)) {
      if (!present) continue;
      const dedupeKey = `${clusterName}:${ep}`;
      if (seenClusters.has(dedupeKey)) continue;
      const builder = CLUSTER_FEATURE_MAP[clusterName];
      if (!builder) continue;
      features.push(builder(inferredType, ep));
      seenClusters.add(dedupeKey);
    }
  }

  // Distinct naming if multiple endpoints produce the same feature type
  const typeCounts = {};
  for (const f of features) typeCounts[f.type] = (typeCounts[f.type] || 0) + 1;
  return features.map(f =>
    typeCounts[f.type] > 1
      ? { ...f, name: `${f.name} (EP ${f.endpoint_id})` }
      : f
  );
}

// ─── Cached prepared statements (BUG-4) ───────────────────────────────────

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

// ─── Startup ───────────────────────────────────────────────────────────────

/**
 * Resets all paired devices to offline status on system startup.
 * @returns {void}
 */
export function resetAllDevicesOffline() {
  const result = stmtMarkAllOffline.run();
  console.log(`[Device] Reset ${result.changes} device(s) to offline on startup`);
}

// ─── Internal helpers ──────────────────────────────────────────────────────

const stmtRoomExists = db.prepare('SELECT id FROM rooms WHERE id = ?');

/**
 * Internal helper to retrieve a device record or throw if not found.
 * @private
 * @param {string} id - The device ID.
 * @returns {object} The device database record.
 * @throws {NotFoundError} If the device does not exist.
 */
function getDeviceOrThrow(id) {
  const device = stmtDeviceById.get(id);
  if (!device) throw new NotFoundError('Device not found');
  return device;
}

/**
 * Internal helper to retrieve a device feature record or throw if not found.
 * @private
 * @param {string} featureId - The feature ID.
 * @param {string} deviceId - The device ID.
 * @returns {object} The feature database record.
 * @throws {NotFoundError} If the feature does not exist on this device.
 */
function getFeatureOrThrow(featureId, deviceId) {
  const feature = stmtFeatureById.get(featureId, deviceId);
  if (!feature) throw new NotFoundError('Feature not found on this device');
  return feature;
}

/**
 * Enriches a device record with its collection of features.
 * @private
 * @param {object} device - The device object.
 * @returns {object} The enriched device object.
 */
function attachFeatures(device) {
  return { ...device, features: stmtFeaturesByDevice.all(device.id) };
}

/**
 * Validates that a numeric value follows the feature's defined step constraint.
 * @private
 * @param {number} value - The input value to check.
 * @param {number} minValue - The minimum value bounds.
 * @param {number} step - The numeric step boundary.
 * @returns {void}
 * @throws {ValidationError} If the value offset does not align with the step.
 */
function validateStep(value, minValue, step) {
  const numericStep = Number(step);
  if (!Number.isFinite(numericStep) || numericStep <= 0) return;
  const offset = (value - Number(minValue || 0)) / numericStep;
  if (Math.abs(offset - Math.round(offset)) > 1e-9) {
    throw new ValidationError(`Value ${value} must follow step ${numericStep}`);
  }
}

// ─── DESIGN-1 FIX: Transaction wrapping device + features creation ─────────

const createDeviceTx = db.transaction((deviceParams, featureTemplates, deviceId) => {
  const [id, matter_node_id, name, nickname, type, brand, room_id, icon, now] = deviceParams;
  stmtInsertDevice.run(id, matter_node_id, name, nickname, type, brand, room_id, icon, now, now);

  for (const tpl of featureTemplates) {
    stmtInsertFeature.run(
      uuidv4(), deviceId, tpl.name, tpl.category, tpl.type,
      tpl.min_value, tpl.max_value, tpl.step, tpl.unit ?? null,
      tpl.read_only, tpl.current_value, tpl.matter_cluster ?? null, tpl.endpoint_id ?? 1, now,
    );
  }
});

// ─── CRUD ─────────────────────────────────────────────────────────────────

/**
 * Retrieves all registered devices (optionally filtered by room).
 * @param {object} [params] - Filtering options.
 * @param {string} [params.room_id] - Room ID to filter by.
 * @returns {Array<object>} List of devices enriched with features.
 */
export function getAllDevices({ room_id } = {}) {
  const rows = room_id
    ? stmtDevicesByRoom.all(room_id)
    : stmtAllDevices.all();
  return rows.map(attachFeatures);
}

/**
 * Retrieves a single device record by ID.
 * @param {string} id - The device ID.
 * @returns {object} The device object enriched with features.
 * @throws {NotFoundError} If the device does not exist.
 */
export function getDeviceById(id) {
  return attachFeatures(getDeviceOrThrow(id));
}

/**
 * Pairs/registers a new device and initializes its features.
 * For Matter devices, queries clusters dynamically to infer category and features.
 * Runs inside a database transaction (DESIGN-1).
 * @param {object} params - Device registration properties.
 * @param {string} params.name - The device name.
 * @param {string} [params.type] - The device type (required for manual devices, ignored/inferred for Matter).
 * @param {string} [params.brand] - Manufacturer brand description.
 * @param {string} [params.room_id] - Room ID connection.
 * @param {string} [params.matter_node_id] - Matter node ID.
 * @param {string} [params.nickname] - Optional nickname.
 * @param {string} [params.icon] - Icon identifier.
 * @returns {Promise<object>} The newly paired device.
 * @throws {ValidationError} If name is missing or cluster discovery probe fails.
 * @throws {ConflictError} If the Matter node is already paired.
 */
export async function createDevice({ name, type, brand, room_id, matter_node_id, nickname, icon }) {
  if (!name) throw new ValidationError('name is required');

  const now = new Date().toISOString();
  const id = uuidv4();

  // ── Cluster-driven path (Matter devices) ──────────────────────────────────
  let resolvedType = type;   // may be overridden by cluster inference
  let resolvedIcon = icon;
  let templates    = [];

  if (matter_node_id) {
    const normalizedNodeId = String(matter_node_id);
    if (stmtDeviceByNodeId.get(normalizedNodeId)) {
      throw new ConflictError(`Matter node ${normalizedNodeId} is already registered`);
    }

    const supportedClusters = await getNodeSupportedClusters(matter_node_id);

    if (supportedClusters && supportedClusters.endpoints) {
      // ① Infer device type from cluster manifest (ignores client-supplied type)
      resolvedType = inferDeviceType(supportedClusters.endpoints);
      console.log(`[Device] Inferred type: ${resolvedType} for node ${matter_node_id}`);

      // ② Auto-assign icon if not provided by client
      if (!resolvedIcon) resolvedIcon = iconFromType(resolvedType);

      // ③ Build features purely from the cluster manifest
      templates = buildFeaturesFromClusters(resolvedType, supportedClusters.endpoints);
      console.log(
        `[Device] Detected features: ${templates.map(f => f.type).join(', ')} | node ${matter_node_id}`
      );
    } else {
      console.warn(
        `[Device] Could not verify controllable clusters on node ${matter_node_id}. ` +
        `Falling back to default 'light' type to prevent orphaning the commissioned device.`
      );
      resolvedType = type || 'light';
      if (!resolvedIcon) resolvedIcon = iconFromType(resolvedType);
      
      // Provide basic fallback features so the UI has something to render
      templates = [
        CLUSTER_FEATURE_MAP['OnOff'](resolvedType, 1),
        CLUSTER_FEATURE_MAP['LevelControl'](resolvedType, 1)
      ];
    }
  } else {
    // ── Manual-only devices (no Matter node) ────────────────────────────────
    // type is required for manual devices since we can't probe clusters
    if (!resolvedType) throw new ValidationError('type is required for non-Matter devices');
    if (!resolvedIcon) resolvedIcon = iconFromType(resolvedType);
    // No features auto-added for manual devices — they have no Matter bindings
    templates = [];
  }

  // 🛡️ RELIABILITY FIX: Verify room_id existence to prevent SQLite FK crashes
  let validatedRoomId = room_id || null;
  if (validatedRoomId) {
    const roomExists = stmtRoomExists.get(validatedRoomId);
    if (!roomExists) {
      console.warn(`[Device] Room ID ${validatedRoomId} does not exist. Defaulting device to Unassigned.`);
      validatedRoomId = null;
    }
  }

  if (!validatedRoomId) {
    let defaultRoom = db.prepare('SELECT id FROM rooms WHERE name = ?').get('Default Room');
    if (!defaultRoom) {
      const newRoomId = uuidv4();
      db.prepare('INSERT INTO rooms (id, name, created_at, updated_at) VALUES (?, ?, ?, ?)').run(newRoomId, 'Default Room', now, now);
      defaultRoom = { id: newRoomId };
    }
    validatedRoomId = defaultRoom.id;
  }

  // DESIGN-1: both inserts in one atomic transaction
  createDeviceTx(
    [id, matter_node_id ? String(matter_node_id) : null, name, nickname ?? null, resolvedType, brand ?? null, validatedRoomId, resolvedIcon ?? 'Plug', now],
    templates,
    id,
  );

  return attachFeatures(stmtDeviceById.get(id));
}

/**
 * Updates properties of an existing device record.
 * @param {string} id - The device ID.
 * @param {object} params - The device update payload.
 * @param {string} [params.name] - New device name.
 * @param {string} [params.nickname] - New nickname.
 * @param {string} [params.brand] - New brand.
 * @param {string} [params.room_id] - New room ID (can be null).
 * @param {string} [params.icon] - New icon name.
 * @returns {object} The updated device enriched with features.
 * @throws {NotFoundError} If the device is not found.
 */
export function updateDevice(id, { name, nickname, brand, room_id, icon }) {
  const device = getDeviceOrThrow(id);
  const now = new Date().toISOString();

  stmtUpdateDevice.run(
    name ?? device.name,
    nickname ?? device.nickname,
    brand ?? device.brand,
    room_id !== undefined ? room_id : device.room_id,
    icon ?? device.icon,
    now, id,
  );

  return attachFeatures(stmtDeviceById.get(id));
}

/**
 * Deletes a device, decommission it if it is a Matter device, and broadcasts deletion event.
 * @param {string} id - The device ID to delete.
 * @returns {Promise<object>} Status indication.
 * @throws {NotFoundError} If the device does not exist.
 * @throws {ValidationError} If decommissioning the Matter node fails.
 */
export async function deleteDevice(id) {
  const device = getDeviceOrThrow(id);

  if (device.matter_node_id) {
    try {
      await decommissionDevice(device.matter_node_id);
    } catch (err) {
      console.warn(`[Matter] Failed to decommission node ${device.matter_node_id} during delete: ${err.message}`);
      throw new ValidationError(`Matter decommission failed for node ${device.matter_node_id}. Device was not deleted.`);
    }
  }

  stmtDeleteDevice.run(id);

  // 📡 WS-SYNC: Inform all clients that this device is gone
  broadcast({ type: 'DEVICE_DELETED', deviceId: id });

  return { success: true };
}

// ─── Feature value update (the main control path) ─────────────────────────

/**
 * Modifies the state value of a device feature.
 * Performs validation, skips redundant commands (LOGIC-5), sends commands to the Matter stack,
 * updates database value, updates device online status, and broadcasts live state via WebSocket.
 * @param {string} deviceId - The device ID.
 * @param {string} featureId - The feature ID.
 * @param {any} rawValue - The target state value (e.g. 'ON', 'OFF', numeric percentage, HEX color).
 * @param {string|null} [userId=null] - The user initiating the command (for failure notification logging).
 * @returns {Promise<object>} The updated device.
 * @throws {NotFoundError} If the device or feature is not found.
 * @throws {ValidationError} If the value validation or Matter command dispatch fails.
 */
export async function setFeatureValue(deviceId, featureId, rawValue, userId = null) {
  const device = getDeviceOrThrow(deviceId);
  const feature = getFeatureOrThrow(featureId, deviceId);

  if (feature.read_only) throw new ValidationError('This feature is read-only (sensor data)');

  // ── Value coercion & range validation ──────────────────────────────────
  let value = rawValue;

  if (feature.type === 'power') {
    if (value !== 'ON' && value !== 'OFF') {
      throw new ValidationError('Power value must be "ON" or "OFF"');
    }
  } else if (feature.type === 'color') {
    if (!/^#[0-9a-fA-F]{6}$/.test(value)) {
      throw new ValidationError('Color value must be a hex string like "#rrggbb"');
    }
  } else if (feature.type === 'lock') {
    if (value !== 'LOCKED' && value !== 'UNLOCKED') {
      throw new ValidationError('Lock value must be "LOCKED" or "UNLOCKED"');
    }
  } else {
    const num = Number(value);
    if (!Number.isFinite(num)) throw new ValidationError(`Value must be a finite number for feature type "${feature.type}"`);
    if (num < feature.min_value || num > feature.max_value) {
      throw new ValidationError(
        `Value ${num} is out of range [${feature.min_value}, ${feature.max_value}]`
      );
    }
    validateStep(num, feature.min_value, feature.step);
    value = num;
  }

  // LOGIC-5 FIX: skip universal commands if already in desired state — avoids unintended hardware flickering
  if (!device.matter_node_id && String(value) === String(feature.current_value)) {
    return attachFeatures(stmtDeviceById.get(deviceId)); // no-op, return current state
  }


  // ── Call Matter Stack natively ─────────────────────────────────────────
  if (device.matter_node_id) {
    const supportedMatterFeatureTypes = new Set(['power', 'brightness', 'speed', 'color', 'lock', 'position']);
    if (!supportedMatterFeatureTypes.has(feature.type)) {
      throw new ValidationError(`Feature type "${feature.type}" does not have a Matter command handler`);
    }

    try {
      if (feature.type === 'power') {
        await setMatterPower(device.matter_node_id, value, feature.endpoint_id);
        if (value === 'OFF') {
          const speedFeature = stmtFeatureByClusterAndEndpoint.get(device.id, 'FanControl', feature.endpoint_id)
            || stmtFeatureByCluster.get(device.id, 'FanControl');
          if (speedFeature) {
            stmtUpdateFeature.run('0', new Date().toISOString(), speedFeature.id);
          }
        }
      } else if (feature.type === 'brightness') {
        await setMatterBrightness(device.matter_node_id, value, feature.endpoint_id);
      } else if (feature.type === 'speed') {
        await setMatterFanSpeed(device.matter_node_id, value, feature.endpoint_id);
      } else if (feature.type === 'color') {
        await setMatterColor(device.matter_node_id, value, feature.endpoint_id);
      } else if (feature.type === 'lock') {
        await setMatterLock(device.matter_node_id, value, feature.endpoint_id);
      } else if (feature.type === 'position') {
        await setMatterWindowPosition(device.matter_node_id, Number(value), feature.endpoint_id);
      }
    } catch (err) {
      console.error(`[Device] Matter command failed for node ${device.matter_node_id}:`, err.message);

      // If we have a user ID, generate a persistent notification
      if (userId) {
        await notificationService.createNotification({
          user_id: userId,
          title: `Connection Failed: ${device.name}`,
          message: `Could not reach "${device.name}" for ${feature.name} update. It may be offline or out of range.`,
          category: 'system',
          icon: 'wifi',
          device_id: deviceId,
          endpoint_id: feature.endpoint_id,
        });
      }

      throw err; // Re-throw to inform the controller/user
    }
  }

  // ── Persist new state ──────────────────────────────────────────────────
  const now = new Date().toISOString();
  stmtUpdateFeature.run(String(value), now, featureId);
  stmtMarkOnline.run(now, deviceId);

  const updated = attachFeatures(stmtDeviceById.get(deviceId));

  // ── WebSocket broadcast ────────────────────────────────────────────────
  broadcast({ type: 'DEVICE_STATE_CHANGED', deviceId, features: updated.features });

  return updated;
}
