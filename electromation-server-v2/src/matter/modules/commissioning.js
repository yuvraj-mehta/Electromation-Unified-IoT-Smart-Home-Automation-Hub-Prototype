/**
 * matter/modules/commissioning.js
 *
 * Owns: Matter commissioning lifecycle and cluster discovery.
 */
import { v4 as uuidv4 } from 'uuid';
import db from '../../config/db.js';
import { broadcast } from '../../websocket/gateway.js';
import { ValidationError } from '../../utils/errors.js';
import { WIFI_SSID, WIFI_PASSWORD } from '../../config/env.js';
import {
  loadMatterModules,
  ManualPairingCodeCodec, CommissioningController,
  commissioningController, nodesMap, isMatterReady,
  OnOff, LevelControl, ColorControl, FanControl,
  TemperatureMeasurement, RelativeHumidityMeasurement,
  OccupancySensing, DoorLock, WindowCovering, BooleanState,
  stmtDeviceByNodeId, stmtUpdateDeviceOfflineByNodeId,
} from './loader.js';
import { listenToStateChange, syncInitialState, removeAllListeners } from './listeners.js';
import { toNodeIdSafe } from './commands.js';
import { deleteMatterStorageForNode } from './SqliteStorage.js';

const NODE_SETUP_TIMEOUT_MS = 30_000;

/**
 * Wraps an asynchronous operation in a timeout block.
 * @param {Promise<*>} promise - The asynchronous operation to run.
 * @param {string} message - The error message if the timeout is reached.
 * @param {number} [timeoutMs=NODE_SETUP_TIMEOUT_MS] - Timeout duration in milliseconds.
 * @returns {Promise<*>} The resolution of the original promise.
 */
async function withTimeout(promise, message, timeoutMs = NODE_SETUP_TIMEOUT_MS) {
  let timeoutId;
  const timeout = new Promise((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error(message)), timeoutMs);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Connects to a commissioned Matter node, maps it, registers listeners, and syncs initial states.
 * Marks the device offline in the database if setup fails.
 * @param {*} nodeDetail - Details of the node containing `nodeId`.
 * @param {object} [options] - Optional configurations.
 * @param {boolean} [options.rethrow=false] - Whether to rethrow exceptions up the call stack.
 * @returns {Promise<boolean>} True if connection and synchronization completed successfully.
 */
export async function handleNode(nodeDetail, { rethrow = false } = {}) {
  const nodeId = nodeDetail.nodeId;
  try {
    const node = await withTimeout(
      commissioningController.connectNode(nodeId),
      `Node ${nodeId.toString()} setup timed out after ${NODE_SETUP_TIMEOUT_MS}ms`,
    );
    nodesMap.set(nodeId, node);

    // Track node lifecycle state to instantly detect disconnects
    if (node.events && node.events.stateChanged) {
      node.events.stateChanged.on((state) => {
        console.log(`[Matter] Node ${nodeId.toString()} state changed to: ${state}`);
        if (state === 'Disconnected') {
          stmtUpdateDeviceOfflineByNodeId.run(new Date().toISOString(), nodeId.toString());
          const device = stmtDeviceByNodeId.get(nodeId.toString());
          if (device) {
            broadcast({ type: 'DEVICE_STATE_CHANGED', deviceId: device.id, features: [], is_online: 0 });
          }
        }
      });
    }

    const devices = node.getDevices();
    for (const device of devices) {
      // Re-assign basic listeners for our supported clusters
      listenToStateChange(nodeId, device);
      await syncInitialState(nodeId, device);
    }
    console.log(`[Matter] ✅ Node ${nodeId.toString()} ready and synced`);
    return true;
  } catch (err) {
    console.error(`[Matter] ❌ handleNode failed for ${nodeId}:`, err);
    stmtUpdateDeviceOfflineByNodeId.run(new Date().toISOString(), nodeId.toString());
    const device = stmtDeviceByNodeId.get(nodeId.toString());
    if (device) {
      broadcast({ type: 'DEVICE_STATE_CHANGED', deviceId: device.id, features: [], is_online: 0 });
    }
    if (rethrow) throw err;
    return false;
  }
}

/**
 * Commissions a new Matter device into the Electromation Hub fabric using its manual pairing code.
 * @param {string} pairingCode - The manual pairing code from the device.
 * @param {object} [options={}] - Options for commissioning.
 * @param {boolean} [options.enableBle=false] - Whether to use BLE for discovery and setup.
 * @param {string} [options.wifiSsid] - Wi-Fi SSID to provision the device onto. Falls back to WIFI_SSID env.
 * @param {string} [options.wifiPassword] - Wi-Fi password. Falls back to WIFI_PASSWORD env.
 * @returns {Promise<string>} The stringified nodeId of the commissioned device.
 */
export async function commissionDevice(pairingCode, { enableBle = false, wifiSsid, wifiPassword } = {}) {
  await loadMatterModules();

  const pairingCodeCodec = ManualPairingCodeCodec.decode(pairingCode);

  // QR codes (MT: prefix) carry longDiscriminator; manual codes carry shortDiscriminator
  const isQrCode = pairingCode.trim().startsWith('MT:');

  const buildCommissionOptions = (useBle) => {
    // Use caller-supplied credentials; fall back to .env values for server-initiated commissioning
    const ssid = wifiSsid || WIFI_SSID;
    const pass = wifiPassword || WIFI_PASSWORD;

    const opts = {
      commissioning: {
        regulatoryLocation: 0,
        regulatoryCountryCode: 'XX',
        regulatoryLocationType: 0,
        wifiSsid: ssid,
        wifiPassword: pass,
      },
      discovery: {
        identifierData: isQrCode
          ? { longDiscriminator: pairingCodeCodec.longDiscriminator }
          : { shortDiscriminator: pairingCodeCodec.shortDiscriminator },
        discoveryCapabilities: { ble: useBle },
      },
      passcode: pairingCodeCodec.passcode,
      commissioningTimeoutSeconds: 90,
      commissioningAttempts: 4,
      commissioningRetryDelayMs: 1000,
    };

    return opts;
  };

  let nodeId;

  console.log(`[Matter] Commissioning attempt (enableBle: ${enableBle}) for ${pairingCode}`);
  try {
    nodeId = await commissioningController.commissionNode(buildCommissionOptions(enableBle));
  } catch (error) {
    console.error(`[Matter] Commissioning failed: ${error?.message || JSON.stringify(error)}`);
    throw error;
  }

  if (!nodeId) throw new Error(`[Matter] Commissioning failed: no nodeId returned for ${pairingCode}`);

  console.log(`[Matter] Successfully commissioned device with nodeId ${nodeId}`);
  
  const nodeDetails = commissioningController.getCommissionedNodesDetails();
  const nodeDetail = nodeDetails.find((nd) => nd.nodeId === nodeId);
  if (nodeDetail) {
    let timeoutId;
    const timeoutPromise = new Promise((_, reject) => {
      timeoutId = setTimeout(
        () => reject(new Error(`Node setup timed out after ${NODE_SETUP_TIMEOUT_MS}ms`)),
        NODE_SETUP_TIMEOUT_MS,
      );
    });

    try {
      await Promise.race([handleNode(nodeDetail, { rethrow: true }), timeoutPromise]);
    } catch (err) {
      console.error(`[Matter] ❌ Node ${nodeId.toString()} setup failed after commissioning:`, err.message);
      stmtUpdateDeviceOfflineByNodeId.run(new Date().toISOString(), nodeId.toString());
      throw err;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  return nodeId.toString();
}

/**
 * Adopts an already-commissioned Matter node into the server's runtime.
 * Called after the mobile app has performed BLE commissioning.
 * The device must already be on the IP network and reachable.
 * @param {string} nodeIdStr - The stringified nodeId returned by the mobile app's native SDK.
 * @returns {Promise<void>} Resolves when the node is connected and listeners registered.
 */
export async function adoptNode(nodeIdStr) {
  if (!isMatterReady) {
    throw new Error('Matter stack is not ready. Call initMatter() first.');
  }

  const nodeId = toNodeIdSafe(nodeIdStr);

  if (nodesMap.has(nodeId)) {
    console.log(`[Matter] Node ${nodeIdStr} already in runtime map — skipping adopt.`);
    return;
  }

  // Attempt to connect — device must be on the same IP network
  const nodeDetails = commissioningController.getCommissionedNodesDetails();
  const nodeDetail = nodeDetails.find((nd) => nd.nodeId === nodeId);

  if (!nodeDetail) {
    throw new Error(
      `Node ${nodeIdStr} not found in fabric. ` +
      `The mobile app must commission to THIS server's fabric. ` +
      `Ensure the CommissioningController fabric credentials match.`
    );
  }

  await handleNode(nodeDetail);
  console.log(`[Matter] ✅ Node ${nodeIdStr} adopted into server runtime.`);
}

/**
 * Decommissions a node, removes it from fabric, clears listeners, and purges SQLite storage records.
 * @param {string} nodeIdStr - The stringified nodeId of the device to decommission.
 * @returns {Promise<void>} Resolves when decommissioning is completed.
 */
export async function decommissionDevice(nodeIdStr) {
  const nodeId = toNodeIdSafe(nodeIdStr);
  const node = nodesMap.get(nodeId);
  let failure = null;

  try {
    if (node) await withTimeout(node.decommission(), `Timed out decommissioning node ${nodeIdStr}`);
    else await withTimeout(
      commissioningController.removeNode(nodeId, false),
      `Timed out removing node ${nodeIdStr}`,
    );
  } catch (e) {
    failure = e;
    console.warn(`[Matter] node.decommission() failed, forcing removeNode: ${e.message}`);
    try {
      await withTimeout(
        commissioningController.removeNode(nodeId, false),
        `Timed out removing node ${nodeIdStr}`,
      );
      failure = null;
    } catch (e2) {
      console.error(`[Matter] removeNode also failed: ${e2.message}`);
      failure = e2;
    }
  }

  if (failure) throw failure;

  removeAllListeners(nodeId);

  nodesMap.delete(nodeId);

  // Purge persistent storage for this node from SQLite
  try {
      deleteMatterStorageForNode(nodeIdStr);
      console.log(`[Matter] Purged SQLite storage for node ${nodeIdStr}`);
  } catch (err) {
      console.warn(`[Matter] SQLite purge failed: ${err.message}`);
  }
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
