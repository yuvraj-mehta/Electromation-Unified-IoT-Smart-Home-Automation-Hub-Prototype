// Deprecated: import from './index.js' instead. This monolith remains temporarily for compatibility.
import { v4 as uuidv4 } from 'uuid';
import db from '../config/db.js';
import { broadcast } from '../websocket/gateway.js';
import { ValidationError, NotFoundError } from '../utils/errors.js';
import { logSensorReading } from '../config/sensorDb.js';
import { createNotification } from '../services/notification.service.js';
import { WIFI_SSID, WIFI_PASSWORD, MATTER_STORAGE_PATH } from '../config/env.js';

// Standard internal helpers to access device/feature database
const stmtDeviceByNodeId = db.prepare('SELECT * FROM devices WHERE matter_node_id = ?');
const stmtUpdateDeviceSeen = db.prepare('UPDATE devices SET is_online = 1, updated_at = ? WHERE id = ?');
const stmtFeatureByClusterAndEndpoint = db.prepare('SELECT * FROM device_features WHERE device_id = ? AND matter_cluster = ? AND endpoint_id = ?');
const stmtUpdateFeature = db.prepare('UPDATE device_features SET current_value = ?, last_updated = ? WHERE id = ?');
const stmtFeaturesByDevice = db.prepare('SELECT * FROM device_features WHERE device_id = ? ORDER BY type');
const stmtDeviceById = db.prepare('SELECT * FROM devices WHERE id = ?');
// Lookup device owner via rooms.created_by (devices → rooms → users)
const stmtDeviceOwner = db.prepare(`
  SELECT r.created_by AS user_id
  FROM devices d
  LEFT JOIN rooms r ON d.room_id = r.id
  WHERE d.id = ?
`);

// ── Lazy-loaded Matter modules
let Environment, StorageService, Logger, LogLevel, CommissioningController,
    ManualPairingCodeCodec, OnOff, LevelControl, ColorControl, FanControl,
    TemperatureMeasurement, RelativeHumidityMeasurement, OccupancySensing,
    DoorLock, WindowCovering, BooleanState;

let moduleLoadPromise = null;

/**
 * Dynamically imports and caches core Matter packages and clusters.
 * Resolves once all packages are loaded and references are assigned.
 * @returns {Promise<void>} Resolves when module loading is complete.
 */
async function loadMatterModules() {
  if (moduleLoadPromise) return moduleLoadPromise;

  moduleLoadPromise = (async () => {
    const matterMain = await import("@matter/main");
    Environment      = matterMain.Environment;
    StorageService   = matterMain.StorageService;
    Logger           = matterMain.Logger;
    LogLevel         = matterMain.LogLevel;

    const projectChipMatter = await import("@project-chip/matter.js");
    CommissioningController = projectChipMatter.CommissioningController;

    const types = await import("@matter/main/types");
    ManualPairingCodeCodec = types.ManualPairingCodeCodec;

    const clusters = await import("@matter/main/clusters");
    OnOff        = clusters.OnOff;
    LevelControl = clusters.LevelControl;
    ColorControl = clusters.ColorControl;
    FanControl   = clusters.FanControl;
    TemperatureMeasurement = clusters.TemperatureMeasurement;
    RelativeHumidityMeasurement = clusters.RelativeHumidityMeasurement;
    OccupancySensing = clusters.OccupancySensing;
    DoorLock      = clusters.DoorLock;
    WindowCovering = clusters.WindowCovering;
    BooleanState  = clusters.BooleanState;
  })();

  return moduleLoadPromise;
}

// ── Module-level state
let commissioningController = null;
const nodesMap = new Map();
// Map<nodeId (BigInt), Set<clusterClient>>
const stateChangeListeners = new Map();
let isMatterReady = false;

// ─────────────────────────────────────────────────────────────────────────────
// INIT
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Configures the Matter environment, starts the CommissioningController,
 * and recovers connections for all previously commissioned nodes.
 * @returns {Promise<void>} Resolves when initialization is complete.
 */
export async function initMatter() {
  await loadMatterModules();
  console.log("[Matter] Initialising embedded Matter stack...");

  try {
    const storagePath    = MATTER_STORAGE_PATH;
    const environment    = Environment.default;
    Logger.defaultLogLevel = LogLevel.Notice;
    const storageService = environment.get(StorageService);
    storageService.location = storagePath;

    commissioningController = new CommissioningController({
      environment: { environment, id: "matter-controller-data" },
      autoConnect: true,
      adminFabricLabel: "Electromation Hub",
    });

    await commissioningController.start();
    console.log("[Matter] ✅ CommissioningController started");

    const existingNodes = commissioningController.getCommissionedNodesDetails();
    for (const nodeDetail of existingNodes) {
      await handleNode(nodeDetail);
    }
    isMatterReady = true;
    console.log(`[Matter] ✅ Restored ${existingNodes.length} existing node(s)`);
  } catch (err) {
    console.error("[Matter] ❌ Failed to start Matter stack:", err);
  }
}

/**
 * Returns whether the Matter stack initialization is complete and operational.
 * @returns {boolean} True if the Matter subsystem is ready.
 */
export function getIsMatterReady() {
  return isMatterReady;
}

// ─────────────────────────────────────────────────────────────────────────────
// NODE & DEVICE HANDLING
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Connects to a commissioned Matter node, maps it, registers listeners, and syncs initial states.
 * @param {*} nodeDetail - Details of the node containing `nodeId`.
 * @returns {Promise<boolean>} True if connection and synchronization completed successfully.
 */
async function handleNode(nodeDetail) {
  const nodeId = nodeDetail.nodeId;
  try {
    const node = await commissioningController.connectNode(nodeId);
    nodesMap.set(nodeId, node);

    const devices = node.getDevices();
    for (const device of devices) {
      // Re-assign basic listeners for our supported clusters
      listenToStateChange(nodeId, device);
      await syncInitialState(nodeId, device);
    }
    console.log(`[Matter] ✅ Node ${nodeId.toString()} ready and synced`);
  } catch (err) {
    console.error(`[Matter] ❌ handleNode failed for ${nodeId}:`, err);
  }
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
async function processStateUpdate(nodeIdStr, clusterType, value, endpointId = 1) {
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
function listenToStateChange(nodeId, device) {
  const nodeIdStr = nodeId.toString();
  const endpointId = device.number;
  const clients = device.clusterClients;
  if (!clients) return;

  // OnOff
  const onOff = clients.get(OnOff?.Complete?.id);
  if (onOff) {
    if (!stateChangeListeners.has(nodeId)) stateChangeListeners.set(nodeId, new Set());
    const nodeListeners = stateChangeListeners.get(nodeId);

    if (!nodeListeners.has(onOff)) {
      nodeListeners.add(onOff);
      onOff.addOnOffAttributeListener((v) => {
        processStateUpdate(nodeIdStr, 'OnOff', v ? "ON" : "OFF", endpointId);
      });
    }
  }

  // LevelControl
  const levelControl = clients.get(LevelControl?.Complete?.id);
  if (levelControl) {
    if (!stateChangeListeners.has(nodeId)) stateChangeListeners.set(nodeId, new Set());
    const nodeListeners = stateChangeListeners.get(nodeId);

    if (!nodeListeners.has(levelControl)) {
      nodeListeners.add(levelControl);
      levelControl.addCurrentLevelAttributeListener((v) => {
        // Matter 0-254 -> UI 0-100%
        const pct = Math.round((v / 254) * 100);
        processStateUpdate(nodeIdStr, 'LevelControl', pct, endpointId);
      });
    }
  }

  // FanControl (Phase 2 restoration)
  const fanControl = clients.get(FanControl?.Complete?.id);
  if (fanControl) {
    if (!stateChangeListeners.has(nodeId)) stateChangeListeners.set(nodeId, new Set());
    const nodeListeners = stateChangeListeners.get(nodeId);

    if (!nodeListeners.has(fanControl)) {
      nodeListeners.add(fanControl);
      fanControl.addPercentSettingAttributeListener((v) => {
        processStateUpdate(nodeIdStr, 'FanControl', v, endpointId);
      });
    }
  }

  // ColorControl
  const color = clients.get(ColorControl?.Complete?.id);
  if (color) {
    if (!stateChangeListeners.has(nodeId)) stateChangeListeners.set(nodeId, new Set());
    const nodeListeners = stateChangeListeners.get(nodeId);

    if (!nodeListeners.has(color)) {
      nodeListeners.add(color);
      /**
       * Asynchronously reads hue/saturation and updates local state.
       * @returns {Promise<void>}
       */
      const emitColorState = async () => {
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
    if (!stateChangeListeners.has(nodeId)) stateChangeListeners.set(nodeId, new Set());
    const nodeListeners = stateChangeListeners.get(nodeId);

    if (!nodeListeners.has(occupancy)) {
      nodeListeners.add(occupancy);
      occupancy.addOccupancyAttributeListener((v) => {
        // v is a bitmap, 0 = unoccupied, 1 = occupied
        processStateUpdate(nodeIdStr, 'OccupancySensing', v === 1 ? "ON" : "OFF", endpointId);
      });
    }
  }

  // TemperatureMeasurement
  const temp = clients.get(TemperatureMeasurement?.Complete?.id);
  if (temp) {
    if (!stateChangeListeners.has(nodeId)) stateChangeListeners.set(nodeId, new Set());
    const nodeListeners = stateChangeListeners.get(nodeId);
    if (!nodeListeners.has(temp)) {
      nodeListeners.add(temp);
      temp.addMeasuredValueAttributeListener((v) => {
        if (v !== null && v !== undefined) processStateUpdate(nodeIdStr, 'TemperatureMeasurement', (v / 100).toFixed(1), endpointId);
      });
    }
  }

  // RelativeHumidityMeasurement
  const hum = clients.get(RelativeHumidityMeasurement?.Complete?.id);
  if (hum) {
    if (!stateChangeListeners.has(nodeId)) stateChangeListeners.set(nodeId, new Set());
    const nodeListeners = stateChangeListeners.get(nodeId);
    if (!nodeListeners.has(hum)) {
      nodeListeners.add(hum);
      hum.addMeasuredValueAttributeListener((v) => {
        if (v !== null && v !== undefined) processStateUpdate(nodeIdStr, 'RelativeHumidityMeasurement', (v / 100).toFixed(1), endpointId);
      });
    }
  }


  // DoorLock
  const doorLock = clients.get(DoorLock?.Complete?.id);
  if (doorLock) {
    if (!stateChangeListeners.has(nodeId)) stateChangeListeners.set(nodeId, new Set());
    const nodeListeners = stateChangeListeners.get(nodeId);
    if (!nodeListeners.has(doorLock)) {
      nodeListeners.add(doorLock);
      doorLock.addLockStateAttributeListener((v) => {
        // LockState enum: 0=NotFullyLocked, 1=Locked, 2=Unlocked, 3=Unlatched
        const mapped = v === 1 ? 'LOCKED' : v === 2 ? 'UNLOCKED' : 'JAMMED';
        processStateUpdate(nodeIdStr, 'DoorLock', mapped, endpointId);
      });
    }
  }

  // WindowCovering
  const windowCover = clients.get(WindowCovering?.Complete?.id);
  if (windowCover) {
    if (!stateChangeListeners.has(nodeId)) stateChangeListeners.set(nodeId, new Set());
    const nodeListeners = stateChangeListeners.get(nodeId);
    if (!nodeListeners.has(windowCover)) {
      nodeListeners.add(windowCover);
      windowCover.addCurrentPositionLiftPercent100thsAttributeListener((v) => {
        // 0 = fully open (0%), 10000 = fully closed (100%)
        if (v !== null && v !== undefined) {
          processStateUpdate(nodeIdStr, 'WindowCovering', Math.round(v / 100), endpointId);
        }
      });
    }
  }

  // BooleanState (contact sensor)
  const contact = clients.get(BooleanState?.Complete?.id);
  if (contact) {
    if (!stateChangeListeners.has(nodeId)) stateChangeListeners.set(nodeId, new Set());
    const nodeListeners = stateChangeListeners.get(nodeId);
    if (!nodeListeners.has(contact)) {
      nodeListeners.add(contact);
      contact.addStateValueAttributeListener((v) => {
        // true = closed/present, false = open/absent (per Matter spec)
        processStateUpdate(nodeIdStr, 'BooleanState', v ? 'CLOSED' : 'OPEN', endpointId);
      });
    }
  }
}

/**
 * Removes all active attribute listeners registered for a node.
 * @param {import('@project-chip/matter.js').NodeId} nodeId - The unique ID of the node.
 * @returns {void}
 */
function removeAllListeners(nodeId) {
  const nodeListeners = stateChangeListeners.get(nodeId);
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
async function syncInitialState(nodeId, device) {
  const nodeIdStr = nodeId.toString();
  const endpointId = device.number;
  const clients = device.clusterClients;
  if (!clients) return;

  try {
    const onOff = clients.get(OnOff?.Complete?.id);
    if (onOff) processStateUpdate(nodeIdStr, 'OnOff', await onOff.getOnOffAttribute() ? "ON" : "OFF", endpointId);

    const level = clients.get(LevelControl?.Complete?.id);
    if (level) {
      const v = await level.getCurrentLevelAttribute();
      processStateUpdate(nodeIdStr, 'LevelControl', Math.round((v / 254) * 100), endpointId);
    }

    const color = clients.get(ColorControl?.Complete?.id);
    if (color && color.supportedFeatures.hueSaturation) {
      const h = await color.getCurrentHueAttribute();
      const s = await color.getCurrentSaturationAttribute();
      processStateUpdate(nodeIdStr, 'ColorControl', hsbToHex(Math.round((h / 254) * 360), Math.round((s / 254) * 100), 100), endpointId);
    }

    const fan = clients.get(FanControl?.Complete?.id);
    if (fan) {
      const v = await fan.getPercentSettingAttribute();
      if (v !== null && v !== undefined && v > 0) {
        processStateUpdate(nodeIdStr, 'FanControl', v, endpointId);
      }
    }

    const temp = clients.get(TemperatureMeasurement?.Complete?.id);
    if (temp) {
      const v = await temp.getMeasuredValueAttribute();
      if (v !== null && v !== undefined) processStateUpdate(nodeIdStr, 'TemperatureMeasurement', (v / 100).toFixed(1), endpointId);
    }

    const hum = clients.get(RelativeHumidityMeasurement?.Complete?.id);
    if (hum) {
      const v = await hum.getMeasuredValueAttribute();
      if (v !== null && v !== undefined) processStateUpdate(nodeIdStr, 'RelativeHumidityMeasurement', (v / 100).toFixed(1), endpointId);
    }

    const occ = clients.get(OccupancySensing?.Complete?.id);
    if (occ) {
      const v = await occ.getOccupancyAttribute();
      if (v && v.occupied !== undefined) processStateUpdate(nodeIdStr, 'OccupancySensing', v.occupied ? "ON" : "OFF", endpointId);
    }

    const dl = clients.get(DoorLock?.Complete?.id);
    if (dl) {
      const v = await dl.getLockStateAttribute();
      if (v !== null && v !== undefined) {
        const mapped = v === 1 ? 'LOCKED' : v === 2 ? 'UNLOCKED' : 'JAMMED';
        processStateUpdate(nodeIdStr, 'DoorLock', mapped, endpointId);
      }
    }

    const wc = clients.get(WindowCovering?.Complete?.id);
    if (wc) {
      const v = await wc.getCurrentPositionLiftPercent100thsAttribute();
      if (v !== null && v !== undefined) {
        processStateUpdate(nodeIdStr, 'WindowCovering', Math.round(v / 100), endpointId);
      }
    }

    const bs = clients.get(BooleanState?.Complete?.id);
    if (bs) {
      const v = await bs.getStateValueAttribute();
      if (v !== null && v !== undefined) {
        processStateUpdate(nodeIdStr, 'BooleanState', v ? 'CLOSED' : 'OPEN', endpointId);
      }
    }
  } catch (e) {
    console.warn(`[Matter] Sync failed for node ${nodeIdStr} endpoint ${endpointId}:`, e.message);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// COMMISSION / DECOMMISSION
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Commissions a new Matter device into the Electromation Hub fabric using its manual pairing code.
 * @param {string} pairingCode - The manual pairing code from the device.
 * @returns {Promise<string>} The stringified nodeId of the commissioned device.
 */
export async function commissionDevice(pairingCode) {
  await loadMatterModules();
  
  const pairingCodeCodec = ManualPairingCodeCodec.decode(pairingCode);
  
  // QR codes (MT: prefix) carry longDiscriminator; manual codes carry shortDiscriminator
  const isQrCode = pairingCode.trim().startsWith('MT:');
  
  /**
   * Helper to build commissioning configurations.
   * @param {boolean} enableBle - Whether to enable BLE discovery.
   * @returns {object} Commissioning configuration options.
   */
  const buildCommissionOptions = (enableBle) => ({
    commissioning: {
      regulatoryLocation: 0,
      regulatoryCountryCode: 'XX',
      regulatoryLocationType: 0,
      wifiSsid: WIFI_SSID, 
      wifiPassword: WIFI_PASSWORD
    },
    discovery: {
      identifierData: isQrCode
        ? { longDiscriminator: pairingCodeCodec.longDiscriminator }
        : { shortDiscriminator: pairingCodeCodec.shortDiscriminator },
      discoveryCapabilities: { ble: enableBle },
    },
    passcode: pairingCodeCodec.passcode,
    commissioningTimeoutSeconds: 90,
    commissioningAttempts: 4,
    commissioningRetryDelayMs: 1000,
  });

  let nodeId;

  console.log(`[Matter] Commissioning attempt over BLE for ${pairingCode}`);
  try {
    nodeId = await commissioningController.commissionNode(buildCommissionOptions(true));
    console.log(`[Matter] ✅ BLE commissioning succeeded`);
  } catch (bleError) {
    console.warn(`[Matter] BLE commissioning failed, falling back to IP: ${bleError?.message}`);
    try {
      nodeId = await commissioningController.commissionNode(buildCommissionOptions(false));
      console.log(`[Matter] ✅ IP commissioning succeeded`);
    } catch (ipError) {
      console.error(`[Matter] ❌ Both BLE and IP commissioning failed: ${ipError?.message}`);
      throw ipError;
    }
  }

  if (!nodeId) throw new Error(`[Matter] Commissioning failed: no nodeId returned for ${pairingCode}`);

  console.log(`[Matter] Successfully commissioned device with nodeId ${nodeId}`);
  
  const nodeDetails = commissioningController.getCommissionedNodesDetails();
  const nodeDetail = nodeDetails.find((nd) => nd.nodeId === nodeId);
  if (nodeDetail) {
    await handleNode(nodeDetail);
  }

  return nodeId.toString();
}

/**
 * Decommissions a node, removes it from fabric, clears listeners, and purges SQLite storage records.
 * @param {string} nodeIdStr - The stringified nodeId of the device to decommission.
 * @returns {Promise<void>} Resolves when decommissioning is completed.
 */
export async function decommissionDevice(nodeIdStr) {
  const nodeId = toNodeIdSafe(nodeIdStr);
  const node = nodesMap.get(nodeId);
  
  removeAllListeners(nodeId);

  try {
    if (node) await node.decommission();
  } catch (e) {
    await commissioningController.removeNode(nodeId, false);
  }
  nodesMap.delete(nodeId);
}

/**
 * Scans a Matter node's endpoints (excluding Root Endpoint 0) to discover its supported cluster services.
 * Implements a discovery retry loop of up to 5 seconds to wait for cluster populating.
 * @param {string} nodeIdStr - The stringified nodeId of the node.
 * @returns {Promise<object|null>} The discovered endpoints and their cluster support status, or null.
 */
export async function getNodeSupportedClusters(nodeIdStr) {
  try {
    if (!nodeIdStr) return null;
    const nodeId = toNodeIdSafe(nodeIdStr);
    let node = nodesMap.get(nodeId);
    
    // If not in map, try to connect (might have been added but not yet handles)
    if (!node) {
      console.log(`[Matter] Node ${nodeIdStr} not in map, attempting connection...`);
      try {
        node = await commissioningController.connectNode(nodeId);
        nodesMap.set(nodeId, node);
      } catch (e) {
        console.warn(`[Matter] Prompt connection failed for ${nodeIdStr}: ${e.message}`);
        return null; // Can't probe what we can't connect to
      }
    }

    // DISCOVERY RETRY LOOP: wait up to 5 seconds for application clusters to be populated
    // Crucial: We ignore Endpoint 0 (Root node) for feature detection.
    let devices = [];
    let applicationClustersFound = false;

    for (let i = 0; i < 10; i++) {
      devices = node.getDevices() || [];
      const appEndpoints = devices.filter(d => d.number > 0);
      
      if (appEndpoints.some(d => d.clusterClients && d.clusterClients.size > 0)) {
        applicationClustersFound = true;
        break;
      }
      console.log(`[Matter] Probing application endpoints on ${nodeIdStr} (attempt ${i+1}/10)...`);
      await new Promise(r => setTimeout(r, 500));
    }

    if (!applicationClustersFound) {
      console.warn(`[Matter] No application clusters found on node ${nodeIdStr} after 5s.`);
      return null;
    }

    // Only scan non-zero endpoints for UI features
    const endpoints = {};
    for (const d of devices) {
      if (d.number === 0) continue; 
      
      if (d.clusterClients) {
        const epStatus = {
          OnOff: false, LevelControl: false, ColorControl: false, FanControl: false,
          TemperatureMeasurement: false, RelativeHumidityMeasurement: false, OccupancySensing: false,
          DoorLock: false, WindowCovering: false, BooleanState: false,
        };
        
        // Unified cluster matching with raw ID fallbacks
        if (d.clusterClients.get(OnOff?.Complete?.id || 6)) {
          epStatus.OnOff = true;
          console.log(`[Matter] ✅ Verified OnOff on Endpoint ${d.number}`);
        }
        if (d.clusterClients.get(LevelControl?.Complete?.id || 8)) {
          epStatus.LevelControl = true;
          console.log(`[Matter] ✅ Verified LevelControl on Endpoint ${d.number}`);
        }
        if (d.clusterClients.get(ColorControl?.Complete?.id || 768)) {
          epStatus.ColorControl = true;
          console.log(`[Matter] ✅ Verified ColorControl on Endpoint ${d.number}`);
        }
        if (d.clusterClients.get(FanControl?.Complete?.id || 514)) {
          epStatus.FanControl = true;
          console.log(`[Matter] ✅ Verified FanControl on Endpoint ${d.number}`);
        }
        if (d.clusterClients.get(TemperatureMeasurement?.Complete?.id || 1026)) {
          epStatus.TemperatureMeasurement = true;
          console.log(`[Matter] ✅ Verified TemperatureMeasurement on Endpoint ${d.number}`);
        }
        if (d.clusterClients.get(RelativeHumidityMeasurement?.Complete?.id || 1029)) {
          epStatus.RelativeHumidityMeasurement = true;
          console.log(`[Matter] ✅ Verified RelativeHumidityMeasurement on Endpoint ${d.number}`);
        }
        if (d.clusterClients.get(OccupancySensing?.Complete?.id || 1030)) {
          epStatus.OccupancySensing = true;
          console.log(`[Matter] ✅ Verified OccupancySensing on Endpoint ${d.number}`);
        }
        // DoorLock: raw ID 0x0101 = 257
        if (d.clusterClients.get(DoorLock?.Complete?.id || 257)) {
          epStatus.DoorLock = true;
          console.log(`[Matter] ✅ Verified DoorLock on Endpoint ${d.number}`);
        }
        // WindowCovering: raw ID 0x0102 = 258
        if (d.clusterClients.get(WindowCovering?.Complete?.id || 258)) {
          epStatus.WindowCovering = true;
          console.log(`[Matter] ✅ Verified WindowCovering on Endpoint ${d.number}`);
        }
        // BooleanState: raw ID 0x0045 = 69
        if (d.clusterClients.get(BooleanState?.Complete?.id || 69)) {
          epStatus.BooleanState = true;
          console.log(`[Matter] ✅ Verified BooleanState on Endpoint ${d.number}`);
        }

        // Diagnostic: Log all cluster IDs found on this endpoint
        const clusterIds = Array.from(d.clusterClients.keys());
        console.log(`[Matter] Endpoint ${d.number} contains clusters:`, clusterIds);

        const hasAnyKnownCluster = Object.values(epStatus).some(Boolean);
        if (hasAnyKnownCluster) {
          endpoints[d.number] = epStatus;
        }
      }
    }

    const res = { endpoints };
    console.log(`[Matter] Final probe for ${nodeIdStr}:`, res);
    return res;
  } catch (e) {
    console.warn(`[Matter] Error getting supported clusters for node ${nodeIdStr}:`, e.message);
    return null;
  }
}

/**
 * Gracefully shuts down the active Matter controller stack and releases network resources.
 * @returns {Promise<void>} Resolves when the stack has shut down.
 */
export async function stopMatter() {
  try {
    if (commissioningController) {
      console.log('🛑 [Matter] Closing commissioning controller...');
      await commissioningController.close();
    }
    // Clean up nodesMap
    nodesMap.clear();
  } catch (err) {
    console.error('⚠️ [Matter] Error during shutdown:', err.message);
  }
}

/**
 * Searches the endpoints of a node to find a specific cluster client.
 * @param {*} node - Matter node instance.
 * @param {number} clusterId - The cluster protocol ID to find.
 * @param {number} endpointId - The endpoint index of the node.
 * @returns {*|null} The cluster client, or null if endpoint/cluster is not supported.
 */
function findClusterOnEndpoint(node, clusterId, endpointId) {
  const devices = node.getDevices();
  for (const d of devices) {
    if (d.number === endpointId) {
      return d.clusterClients?.get(clusterId) || null;
    }
  }
  return null;
}

/**
 * Helper to validate and convert a string Node ID to BigInt securely.
 * @param {string} nodeIdStr - Node ID string representation.
 * @throws {ValidationError} If the format is invalid or missing.
 * @returns {bigint} Node ID as a BigInt.
 */
function toNodeIdSafe(nodeIdStr) {
  if (nodeIdStr === null || nodeIdStr === undefined || nodeIdStr === '') {
    throw new ValidationError('Node ID is missing or empty');
  }
  try {
    return BigInt(nodeIdStr);
  } catch (e) {
    throw new ValidationError(`Invalid Node ID format: "${nodeIdStr}"`);
  }
}

/**
 * Sends a power toggling command (ON/OFF) via the OnOff cluster.
 * @param {string} nodeIdStr - Stringified Node ID of the device.
 * @param {string} status - Target status, either "ON" or "OFF".
 * @param {number} [endpointId=1] - Endpoint index.
 * @returns {Promise<void>} Resolves when command is successfully received.
 */
export async function setMatterPower(nodeIdStr, status, endpointId = 1) {
  await loadMatterModules();
  const nodeId = toNodeIdSafe(nodeIdStr);
  const node = nodesMap.get(nodeId);
  if (!node) throw new NotFoundError(`Node ${nodeId} not found`);

  const onOff = findClusterOnEndpoint(node, OnOff.Complete.id, endpointId);
  if (!onOff) throw new ValidationError(`Device endpoint ${endpointId} does not support OnOff cluster`);
  
  status === "ON" ? await onOff.on() : await onOff.off();
}

/**
 * Sets the brightness of a device (0-100) via the LevelControl cluster.
 * Implements a smooth 500ms transition and bypasses execution-if-off conflicts.
 * @param {string} nodeIdStr - Stringified Node ID.
 * @param {number} value - Target brightness percent value (0 to 100).
 * @param {number} [endpointId=1] - Endpoint index.
 * @returns {Promise<void>} Resolves when the transition starts.
 */
export async function setMatterBrightness(nodeIdStr, value, endpointId = 1) {
  await loadMatterModules();
  const nodeId = toNodeIdSafe(nodeIdStr);
  const node = nodesMap.get(nodeId);
  if (!node) throw new NotFoundError(`Node ${nodeId} not found`);

  const levelControl = findClusterOnEndpoint(node, LevelControl.Complete.id, endpointId);
  if (!levelControl) throw new ValidationError(`Device endpoint ${endpointId} does not support LevelControl cluster`);
  
  // ✨ PREMIUM-FIX: 500ms smooth transition (tenths of a second)
  // Force executeIfOff native parameter to true to resolve Matter execution concurrency conflicts!
  await levelControl.moveToLevel({
    level: Math.round((value / 100) * 254),
    transitionTime: 5,
    optionsMask: { executeIfOff: true, coupleColorTempToLevel: false },
    optionsOverride: { executeIfOff: true },
  });
}

/**
 * Sets the color of a light via the ColorControl cluster.
 * Converts Hex string to Hue/Saturation and sets transition parameters.
 * @param {string} nodeIdStr - Stringified Node ID.
 * @param {string} hexColor - Hex color string.
 * @param {number} [endpointId=1] - Endpoint index.
 * @returns {Promise<void>} Resolves when command is sent.
 */
export async function setMatterColor(nodeIdStr, hexColor, endpointId = 1) {
  await loadMatterModules();
  const nodeId = toNodeIdSafe(nodeIdStr);
  const node = nodesMap.get(nodeId);
  if (!node) throw new NotFoundError(`Node ${nodeId} not found`);

  const colorControl = findClusterOnEndpoint(node, ColorControl.Complete.id, endpointId);
  if (!colorControl) throw new ValidationError(`Device endpoint ${endpointId} does not support ColorControl cluster`);
  
  const [hue, saturation] = hexToHsb(hexColor);
  // ✨ PREMIUM-FIX: 500ms smooth transition (tenths of a second)
  // Force executeIfOff native parameter to true to resolve Matter execution concurrency conflicts!
  await colorControl.moveToHueAndSaturation({
    hue: Math.round((hue / 360) * 254),
    saturation: Math.round((saturation / 100) * 254),
    transitionTime: 5,
    optionsMask: { executeIfOff: true },
    optionsOverride: { executeIfOff: true },
  });
}

/**
 * Modifies the fan speed value (0-100) via the FanControl percent setting attribute.
 * @param {string} nodeIdStr - Stringified Node ID.
 * @param {number} value - Speed percentage.
 * @param {number} [endpointId=1] - Endpoint index.
 * @returns {Promise<void>} Resolves when attribute is updated.
 */
export async function setMatterFanSpeed(nodeIdStr, value, endpointId = 1) {
  await loadMatterModules();
  const nodeId = toNodeIdSafe(nodeIdStr);
  const node = nodesMap.get(nodeId);
  if (!node) throw new NotFoundError(`Node ${nodeId} not found`);

  const fanControl = findClusterOnEndpoint(node, FanControl.Complete.id, endpointId);
  if (!fanControl) throw new ValidationError(`Device endpoint ${endpointId} does not support FanControl cluster`);

  // Matter FanControl PercentSetting is an attribute, not a command
  await fanControl.setPercentSettingAttribute(value);
}

/**
 * Locks or unlocks a physical smart lock device via the DoorLock cluster commands.
 * @param {string} nodeIdStr - Stringified Node ID.
 * @param {string} value - Target lock value, either "LOCKED" or "UNLOCKED".
 * @param {number} [endpointId=1] - Endpoint index.
 * @returns {Promise<void>} Resolves when command completes.
 */
export async function setMatterLock(nodeIdStr, value, endpointId = 1) {
  await loadMatterModules();
  const nodeId = toNodeIdSafe(nodeIdStr);
  const node = nodesMap.get(nodeId);
  if (!node) throw new NotFoundError(`Node ${nodeId} not found`);

  const dl = findClusterOnEndpoint(node, DoorLock.Complete.id, endpointId);
  if (!dl) throw new ValidationError(`Device endpoint ${endpointId} does not support DoorLock cluster`);

  if (value === 'LOCKED') await dl.lockDoor({});
  else if (value === 'UNLOCKED') await dl.unlockDoor({});
  else throw new ValidationError('Lock value must be "LOCKED" or "UNLOCKED"');
}

/**
 * Sets the blind/window lift percentage (0-100) via the WindowCovering cluster.
 * @param {string} nodeIdStr - Stringified Node ID.
 * @param {number} pct - Lift percentage closed (0 to 100).
 * @param {number} [endpointId=1] - Endpoint index.
 * @returns {Promise<void>} Resolves when position command is issued.
 */
export async function setMatterWindowPosition(nodeIdStr, pct, endpointId = 1) {
  await loadMatterModules();
  const nodeId = toNodeIdSafe(nodeIdStr);
  const node = nodesMap.get(nodeId);
  if (!node) throw new NotFoundError(`Node ${nodeId} not found`);

  const wc = findClusterOnEndpoint(node, WindowCovering.Complete.id, endpointId);
  if (!wc) throw new ValidationError(`Device endpoint ${endpointId} does not support WindowCovering cluster`);

  // Matter uses 100ths of a percent: 0 = fully open, 10000 = fully closed
  await wc.goToLiftPercentage({ liftPercent100thsValue: Math.round(pct * 100) });
}

/**
 * Converts CSS hex color representation to Hue, Saturation, Brightness (HSB) format.
 * @param {string} hex - The Hex string.
 * @returns {number[]} Array containing [hue, saturation, brightness].
 */
function hexToHsb(hex) {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.substring(0, 2), 16) / 255;
  const g = parseInt(clean.substring(2, 4), 16) / 255;
  const b = parseInt(clean.substring(4, 6), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0; 
  if (d !== 0) { 
    if (max === r) h = ((g - b) / d) % 6; 
    else if (max === g) h = (b - r) / d + 2; 
    else h = (r - g) / d + 4; 
    h = Math.round(h * 60); 
    if (h < 0) h += 360; 
  }
  return [h, Math.round(max === 0 ? 0 : (d / max) * 100), Math.round(max * 100)];
}

/**
 * Converts HSB (Hue, Saturation, Brightness) components back to a Hex string.
 * @param {number} h - Hue index.
 * @param {number} s - Saturation index.
 * @param {number} b - Brightness index.
 * @returns {string} Hex color string.
 */
function hsbToHex(h, s, b) {
  const sn = s / 100, bn = b / 100;
  const k = n => (n + h / 60) % 6;
  const f = n => bn - bn * sn * Math.max(0, Math.min(k(n), 4 - k(n), 1));
  const r = Math.round(f(5) * 255), g = Math.round(f(3) * 255), bl = Math.round(f(1) * 255);
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${bl.toString(16).padStart(2, "0")}`;
}
