/**
 * matter/modules/listeners.js
 *
 * Owns: Real-time state subscriptions from Matter devices.
 */
import { broadcast } from '../../websocket/gateway.js';
import { logSensorReading } from '../../config/sensorDb.js';
import { createNotification } from '../../services/notification.service.js';
import {
  OnOff, LevelControl, ColorControl, FanControl,
  TemperatureMeasurement, RelativeHumidityMeasurement,
  OccupancySensing, DoorLock, WindowCovering, BooleanState,
  stateChangeListeners,
  stmtDeviceByNodeId, stmtUpdateDeviceSeen,
  stmtFeatureByClusterAndEndpoint, stmtUpdateFeature, stmtDeviceOwner,
} from './loader.js';

const listenerGenerations = new Map();

/**
 * Description of getListenerGeneration.
 * @param {string} nodeId
 * @returns any
 */
/**
 * Retrieves the current listener generation ID for a node.
 * Used to ignore old callbacks after listeners are cleared or reset.
 * @param {import('@project-chip/matter.js').NodeId|string} nodeId - The unique ID of the node.
 * @returns {number} The current generation counter.
 */
function getListenerGeneration(nodeId) {
  return listenerGenerations.get(nodeId.toString()) || 0;
}

/**
 * Wraps a listener callback with a generation guard.
 * Prevents execution if the node listeners have been cleared or reset.
 * @param {import('@project-chip/matter.js').NodeId|string} nodeId - The unique ID of the node.
 * @param {number} generation - The generation index when this listener was registered.
 * @param {function} callback - The underlying listener event handler.
 * @returns {function} The guarded listener callback function.
 */
function guardListener(nodeId, generation, callback) {
  return (...args) => {
    if (getListenerGeneration(nodeId) !== generation) return;
    callback(...args);
  };
}

/**
 * Retrieves or initializes the Set of registered cluster client listeners for a node.
 * @param {import('@project-chip/matter.js').NodeId} nodeId - The unique ID of the node.
 * @returns {Set<*>} Set of active cluster client event listener references.
 */
function getNodeListenerSet(nodeId) {
  if (!stateChangeListeners.has(nodeId)) stateChangeListeners.set(nodeId, new Set());
  return stateChangeListeners.get(nodeId);
}

/**
 * Handles incoming state changes from Matter devices, updates the SQL database,
 * logs sensor history, triggers security notifications, and broadcasts WebSocket deltas.
 * @param {string} nodeIdStr - Stringified Node ID.
 * @param {string} clusterType - The Matter cluster identifier (e.g. OnOff, LevelControl).
 * @param {*} value - The updated value reported by the device.
 * @param {number} [endpointId=1] - The endpoint index containing the cluster.
 * @returns {Promise<void>} Resolves when state update operations finish.
 */
export async function processStateUpdate(nodeIdStr, clusterType, value, endpointId = 1) {
  const device = stmtDeviceByNodeId.get(nodeIdStr);
  if (!device) return;

  const feature = stmtFeatureByClusterAndEndpoint.get(device.id, clusterType, endpointId);
  if (!feature) return;

  const now = new Date().toISOString();
  // Update the value
  stmtUpdateFeature.run(String(value), now, feature.id);

  if (['TemperatureMeasurement', 'RelativeHumidityMeasurement', 'OccupancySensing'].includes(clusterType)) {
    logSensorReading(device.id, feature.type, String(value));
  }

  // Mark device online
  stmtUpdateDeviceSeen.run(now, device.id);

  // Motion detected → fire security notification to device owner
  if (clusterType === 'OccupancySensing' && String(value) === 'ON') {
    try {
      const ownerRow = stmtDeviceOwner.get(device.id);
      if (ownerRow?.user_id) {
        await createNotification({
          user_id:   ownerRow.user_id,
          title:     `Motion detected — ${device.name}`,
          message:   `Occupancy sensor "${device.name}" reported motion.`,
          category:  'security',
          icon:      'zap',
          device_id: device.id,
        });
      }
    } catch (e) {
      console.warn('[Matter] Motion notification failed (non-fatal):', e.message);
    }
  }

  // Broadcast Delta Update (NEW EVENT)
  broadcast({
    type: 'DEVICE_FEATURE_UPDATED',
    deviceId: device.id,
    featureId: feature.id,
    value: String(value),
    last_updated: now
  });
}

/**
 * Registers status subscriptions for all relevant cluster attributes on an endpoint.
 * @param {import('@project-chip/matter.js').NodeId} nodeId - The unique ID of the node.
 * @param {*} device - Matter device/endpoint representation containing clients.
 * @returns {void}
 */
export function listenToStateChange(nodeId, device) {
  const nodeIdStr = nodeId.toString();
  const endpointId = device.number;
  const clients = device.clusterClients;
  if (!clients) return;
  const generation = getListenerGeneration(nodeId);

  // OnOff
  const onOff = clients.get(OnOff?.Complete?.id);
  if (onOff) {
    const nodeListeners = getNodeListenerSet(nodeId);

    if (!nodeListeners.has(onOff)) {
      nodeListeners.add(onOff);
      onOff.addOnOffAttributeListener(guardListener(nodeId, generation, (v) => {
        processStateUpdate(nodeIdStr, 'OnOff', v ? "ON" : "OFF", endpointId);
      }));
    }
  }

  // LevelControl
  const levelControl = clients.get(LevelControl?.Complete?.id);
  if (levelControl) {
    const nodeListeners = getNodeListenerSet(nodeId);

    if (!nodeListeners.has(levelControl)) {
      nodeListeners.add(levelControl);
      levelControl.addCurrentLevelAttributeListener(guardListener(nodeId, generation, (v) => {
        // Matter 0-254 -> UI 0-100%
        const pct = Math.round((v / 254) * 100);
        processStateUpdate(nodeIdStr, 'LevelControl', pct, endpointId);
      }));
    }
  }

  // FanControl (Phase 2 restoration)
  const fanControl = clients.get(FanControl?.Complete?.id);
  if (fanControl) {
    const nodeListeners = getNodeListenerSet(nodeId);

    if (!nodeListeners.has(fanControl)) {
      nodeListeners.add(fanControl);
      fanControl.addPercentSettingAttributeListener(guardListener(nodeId, generation, (v) => {
        processStateUpdate(nodeIdStr, 'FanControl', v, endpointId);
      }));
    }
  }

  // ColorControl
  const color = clients.get(ColorControl?.Complete?.id);
  if (color) {
    const nodeListeners = getNodeListenerSet(nodeId);

    if (!nodeListeners.has(color)) {
      nodeListeners.add(color);
      /**
       * Asynchronously reads hue/saturation and updates local state.
       * @returns {Promise<void>}
       */
      const emitColorState = async () => {
        if (getListenerGeneration(nodeId) !== generation) return;
        const h = await color.getCurrentHueAttribute();
        const s = await color.getCurrentSaturationAttribute();
        const hex = hsbToHex(Math.round((h / 254) * 360), Math.round((s / 254) * 100), 100);
        processStateUpdate(nodeIdStr, 'ColorControl', hex, endpointId);
      };
      if (color.supportedFeatures.hueSaturation) {
        color.addCurrentHueAttributeListener(emitColorState);
        color.addCurrentSaturationAttributeListener(emitColorState);
      }
    }
  }

  // OccupancySensing
  const occupancy = clients.get(OccupancySensing?.Complete?.id);
  if (occupancy) {
    const nodeListeners = getNodeListenerSet(nodeId);

    if (!nodeListeners.has(occupancy)) {
      nodeListeners.add(occupancy);
      occupancy.addOccupancyAttributeListener(guardListener(nodeId, generation, (value) => {
        const occupied = typeof value === 'number' ? value === 1 : Boolean(value?.occupied);
        processStateUpdate(nodeIdStr, 'OccupancySensing', occupied ? "ON" : "OFF", endpointId);
      }));
    }
  }

  // TemperatureMeasurement
  const temp = clients.get(TemperatureMeasurement?.Complete?.id);
  if (temp) {
    const nodeListeners = getNodeListenerSet(nodeId);
    if (!nodeListeners.has(temp)) {
      nodeListeners.add(temp);
      temp.addMeasuredValueAttributeListener(guardListener(nodeId, generation, (v) => {
        if (v !== null && v !== undefined) processStateUpdate(nodeIdStr, 'TemperatureMeasurement', (v / 100).toFixed(1), endpointId);
      }));
    }
  }

  // RelativeHumidityMeasurement
  const hum = clients.get(RelativeHumidityMeasurement?.Complete?.id);
  if (hum) {
    const nodeListeners = getNodeListenerSet(nodeId);
    if (!nodeListeners.has(hum)) {
      nodeListeners.add(hum);
      hum.addMeasuredValueAttributeListener(guardListener(nodeId, generation, (v) => {
        if (v !== null && v !== undefined) processStateUpdate(nodeIdStr, 'RelativeHumidityMeasurement', (v / 100).toFixed(1), endpointId);
      }));
    }
  }

  // DoorLock
  const doorLock = clients.get(DoorLock?.Complete?.id);
  if (doorLock) {
    const nodeListeners = getNodeListenerSet(nodeId);
    if (!nodeListeners.has(doorLock)) {
      nodeListeners.add(doorLock);
      doorLock.addLockStateAttributeListener(guardListener(nodeId, generation, (v) => {
        // LockState enum: 0=NotFullyLocked, 1=Locked, 2=Unlocked, 3=Unlatched
        const mapped = v === 1 ? 'LOCKED' : v === 2 ? 'UNLOCKED' : 'JAMMED';
        processStateUpdate(nodeIdStr, 'DoorLock', mapped, endpointId);
      }));
    }
  }

  // WindowCovering
  const windowCover = clients.get(WindowCovering?.Complete?.id);
  if (windowCover) {
    const nodeListeners = getNodeListenerSet(nodeId);
    if (!nodeListeners.has(windowCover)) {
      nodeListeners.add(windowCover);
      windowCover.addCurrentPositionLiftPercent100thsAttributeListener(guardListener(nodeId, generation, (v) => {
        // 0 = fully open (0%), 10000 = fully closed (100%)
        if (v !== null && v !== undefined) {
          processStateUpdate(nodeIdStr, 'WindowCovering', Math.round(v / 100), endpointId);
        }
      }));
    }
  }

  // BooleanState (contact sensor)
  const contact = clients.get(BooleanState?.Complete?.id);
  if (contact) {
    const nodeListeners = getNodeListenerSet(nodeId);
    if (!nodeListeners.has(contact)) {
      nodeListeners.add(contact);
      contact.addStateValueAttributeListener(guardListener(nodeId, generation, (v) => {
        // true = closed/present, false = open/absent (per Matter spec)
        processStateUpdate(nodeIdStr, 'BooleanState', v ? 'CLOSED' : 'OPEN', endpointId);
      }));
    }
  }
}

/**
 * Removes all active attribute listeners registered for a node.
 * Increments the generation flag to invalidate execution of any resolving callbacks in flight.
 * @param {import('@project-chip/matter.js').NodeId} nodeId - The unique ID of the node.
 * @returns {void}
 */
export function removeAllListeners(nodeId) {
  const nodeListeners = stateChangeListeners.get(nodeId);
  listenerGenerations.set(nodeId.toString(), getListenerGeneration(nodeId) + 1);
  if (!nodeListeners) return;

  for (const client of nodeListeners) {
    // We can't easily remove specific listeners without the original callback,
    // but the Matter stack cleans up internally when the node/fabric is closed.
    // However, explicitly clearing the Set prevents us from re-adding them incorrectly.
  }
  stateChangeListeners.delete(nodeId);
}

/**
 * Synchronizes initial values for all supported clusters on startup/node reconnection.
 * Reads initial attribute statuses directly and updates local database values.
 * @param {import('@project-chip/matter.js').NodeId} nodeId - The unique ID of the node.
 * @param {*} device - Matter device/endpoint representation containing clients.
 * @returns {Promise<void>} Resolves when all clusters have finished initial sync.
 */
export async function syncInitialState(nodeId, device) {
  const nodeIdStr = nodeId.toString();
  const endpointId = device.number;
  const clients = device.clusterClients;
  if (!clients) return;

  /**
   * Logs a synchronization attribute read warning.
   * @param {string} clusterName - Name of the Matter cluster.
   * @param {Error} err - The error object.
   * @returns {void}
   */
  const logSyncReadFailure = (clusterName, err) => {
    console.warn(`[Matter] ${clusterName} sync failed for node ${nodeIdStr} endpoint ${endpointId}:`, err.message);
  };

  const onOff = clients.get(OnOff?.Complete?.id);
  if (onOff) {
    try {
      processStateUpdate(nodeIdStr, 'OnOff', await onOff.getOnOffAttribute() ? "ON" : "OFF", endpointId);
    } catch (e) {
      logSyncReadFailure('OnOff', e);
    }
  }

  const level = clients.get(LevelControl?.Complete?.id);
  if (level) {
    try {
      const v = await level.getCurrentLevelAttribute();
      processStateUpdate(nodeIdStr, 'LevelControl', Math.round((v / 254) * 100), endpointId);
    } catch (e) {
      logSyncReadFailure('LevelControl', e);
    }
  }

  const color = clients.get(ColorControl?.Complete?.id);
  if (color && color.supportedFeatures.hueSaturation) {
    try {
      const h = await color.getCurrentHueAttribute();
      const s = await color.getCurrentSaturationAttribute();
      processStateUpdate(nodeIdStr, 'ColorControl', hsbToHex(Math.round((h / 254) * 360), Math.round((s / 254) * 100), 100), endpointId);
    } catch (e) {
      logSyncReadFailure('ColorControl', e);
    }
  }

  const fan = clients.get(FanControl?.Complete?.id);
  if (fan) {
    try {
      const v = await fan.getPercentSettingAttribute();
      if (v !== null && v !== undefined && v > 0) {
        processStateUpdate(nodeIdStr, 'FanControl', v, endpointId);
      }
    } catch (e) {
      logSyncReadFailure('FanControl', e);
    }
  }

  const temp = clients.get(TemperatureMeasurement?.Complete?.id);
  if (temp) {
    try {
      const v = await temp.getMeasuredValueAttribute();
      if (v !== null && v !== undefined) processStateUpdate(nodeIdStr, 'TemperatureMeasurement', (v / 100).toFixed(1), endpointId);
    } catch (e) {
      logSyncReadFailure('TemperatureMeasurement', e);
    }
  }

  const hum = clients.get(RelativeHumidityMeasurement?.Complete?.id);
  if (hum) {
    try {
      const v = await hum.getMeasuredValueAttribute();
      if (v !== null && v !== undefined) processStateUpdate(nodeIdStr, 'RelativeHumidityMeasurement', (v / 100).toFixed(1), endpointId);
    } catch (e) {
      logSyncReadFailure('RelativeHumidityMeasurement', e);
    }
  }

  const occ = clients.get(OccupancySensing?.Complete?.id);
  if (occ) {
    try {
      const value = await occ.getOccupancyAttribute();
      const occupied = typeof value === 'number' ? value === 1 : Boolean(value?.occupied);
      processStateUpdate(nodeIdStr, 'OccupancySensing', occupied ? "ON" : "OFF", endpointId);
    } catch (e) {
      logSyncReadFailure('OccupancySensing', e);
    }
  }

  const dl = clients.get(DoorLock?.Complete?.id);
  if (dl) {
    try {
      const v = await dl.getLockStateAttribute();
      if (v !== null && v !== undefined) {
        const mapped = v === 1 ? 'LOCKED' : v === 2 ? 'UNLOCKED' : 'JAMMED';
        processStateUpdate(nodeIdStr, 'DoorLock', mapped, endpointId);
      }
    } catch (e) {
      logSyncReadFailure('DoorLock', e);
    }
  }

  const wc = clients.get(WindowCovering?.Complete?.id);
  if (wc) {
    try {
      const v = await wc.getCurrentPositionLiftPercent100thsAttribute();
      if (v !== null && v !== undefined) {
        processStateUpdate(nodeIdStr, 'WindowCovering', Math.round(v / 100), endpointId);
      }
    } catch (e) {
      logSyncReadFailure('WindowCovering', e);
    }
  }

  const bs = clients.get(BooleanState?.Complete?.id);
  if (bs) {
    try {
      const v = await bs.getStateValueAttribute();
      if (v !== null && v !== undefined) {
        processStateUpdate(nodeIdStr, 'BooleanState', v ? 'CLOSED' : 'OPEN', endpointId);
      }
    } catch (e) {
      logSyncReadFailure('BooleanState', e);
    }
  }
}

/**
 * Converts color HSB components to CSS hexadecimal representation string.
 * @param {number} h - Hue index (0 to 360).
 * @param {number} s - Saturation percentage (0 to 100).
 * @param {number} b - Brightness percentage (0 to 100).
 * @returns {string} The formatted CSS hex color string (e.g. #ff00ab).
 */
function hsbToHex(h, s, b) {
  const sn = s / 100, bn = b / 100;
  const k = n => (n + h / 60) % 6;
  const f = n => bn - bn * sn * Math.max(0, Math.min(k(n), 4 - k(n), 1));
  const r = Math.round(f(5) * 255), g = Math.round(f(3) * 255), bl = Math.round(f(1) * 255);
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${bl.toString(16).padStart(2, "0")}`;
}
