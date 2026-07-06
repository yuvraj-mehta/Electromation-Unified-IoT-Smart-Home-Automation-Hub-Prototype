/**
 * matter/modules/commands.js
 *
 * Owns: Sending commands to Matter cluster clients.
 */
import { ValidationError, NotFoundError } from '../../utils/errors.js';
import {
  loadMatterModules,
  OnOff, LevelControl, ColorControl, FanControl, DoorLock, WindowCovering,
  commissioningController, nodesMap,
} from './loader.js';

import { MATTER_COMMAND_TIMEOUT_MS } from '../../config/env.js';

const COMMAND_TIMEOUT_MS = MATTER_COMMAND_TIMEOUT_MS;

/**
 * Wraps an asynchronous command execution in a timeout block.
 * @param {Promise<*>} promise - The command execution promise.
 * @param {string} message - The error message on timeout.
 * @param {number} [timeoutMs=COMMAND_TIMEOUT_MS] - Timeout limit in milliseconds.
 * @returns {Promise<*>} The resolution of the original command promise.
 */
async function withTimeout(promise, message, timeoutMs = COMMAND_TIMEOUT_MS) {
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
 * Connects to a Matter node or retrieves it if already cached.
 * @param {string} nodeIdStr - Stringified Node ID.
 * @returns {Promise<{ node: *, nodeId: bigint }>} The connected node reference and BigInt ID.
 */
async function getConnectedNode(nodeIdStr) {
  await loadMatterModules();
  const nodeId = toNodeIdSafe(nodeIdStr);
  let node = nodesMap.get(nodeId);
  if (!node) {
    if (!commissioningController) throw new NotFoundError('Matter controller is not ready');
    node = await withTimeout(
      commissioningController.connectNode(nodeId),
      `Timed out reconnecting Matter node ${nodeId}`,
    );
    nodesMap.set(nodeId, node);
  }
  return { node, nodeId };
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
export function toNodeIdSafe(nodeIdStr) {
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
  const { node } = await getConnectedNode(nodeIdStr);

  const onOff = findClusterOnEndpoint(node, OnOff.Complete.id, endpointId);
  if (!onOff) throw new ValidationError(`Device endpoint ${endpointId} does not support OnOff cluster`);
  
  await withTimeout(
    status === "ON" ? onOff.on() : onOff.off(),
    `Timed out sending OnOff command to node ${nodeIdStr}`,
  );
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
  const { node } = await getConnectedNode(nodeIdStr);

  const levelControl = findClusterOnEndpoint(node, LevelControl.Complete.id, endpointId);
  if (!levelControl) throw new ValidationError(`Device endpoint ${endpointId} does not support LevelControl cluster`);
  
  // ✨ PREMIUM-FIX: 500ms smooth transition (tenths of a second)
  // Force executeIfOff native parameter to true to resolve Matter execution concurrency conflicts!
  await withTimeout(levelControl.moveToLevel({
    level: Math.round((value / 100) * 254),
    transitionTime: 5,
    optionsMask: { executeIfOff: true, coupleColorTempToLevel: false },
    optionsOverride: { executeIfOff: true },
  }), `Timed out sending LevelControl command to node ${nodeIdStr}`);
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
  const { node } = await getConnectedNode(nodeIdStr);

  const colorControl = findClusterOnEndpoint(node, ColorControl.Complete.id, endpointId);
  if (!colorControl) throw new ValidationError(`Device endpoint ${endpointId} does not support ColorControl cluster`);
  
  const [hue, saturation] = hexToHsb(hexColor);
  // ✨ PREMIUM-FIX: 500ms smooth transition (tenths of a second)
  // Force executeIfOff native parameter to true to resolve Matter execution concurrency conflicts!
  await withTimeout(colorControl.moveToHueAndSaturation({
    hue: Math.round((hue / 360) * 254),
    saturation: Math.round((saturation / 100) * 254),
    transitionTime: 5,
    optionsMask: { executeIfOff: true },
    optionsOverride: { executeIfOff: true },
  }), `Timed out sending ColorControl command to node ${nodeIdStr}`);
}

/**
 * Modifies the fan speed value (0-100) via the FanControl percent setting attribute.
 * @param {string} nodeIdStr - Stringified Node ID.
 * @param {number} value - Speed percentage.
 * @param {number} [endpointId=1] - Endpoint index.
 * @returns {Promise<void>} Resolves when attribute is updated.
 */
export async function setMatterFanSpeed(nodeIdStr, value, endpointId = 1) {
  const { node } = await getConnectedNode(nodeIdStr);

  const fanControl = findClusterOnEndpoint(node, FanControl.Complete.id, endpointId);
  if (!fanControl) throw new ValidationError(`Device endpoint ${endpointId} does not support FanControl cluster`);

  // Matter FanControl PercentSetting is an attribute, not a command
  await withTimeout(
    fanControl.setPercentSettingAttribute(value),
    `Timed out sending FanControl command to node ${nodeIdStr}`,
  );
}

/**
 * Locks or unlocks a physical smart lock device via the DoorLock cluster commands.
 * @param {string} nodeIdStr - Stringified Node ID.
 * @param {string} value - Target lock value, either "LOCKED" or "UNLOCKED".
 * @param {number} [endpointId=1] - Endpoint index.
 * @returns {Promise<void>} Resolves when command completes.
 */
export async function setMatterLock(nodeIdStr, value, endpointId = 1) {
  const { node } = await getConnectedNode(nodeIdStr);

  const dl = findClusterOnEndpoint(node, DoorLock.Complete.id, endpointId);
  if (!dl) throw new ValidationError(`Device endpoint ${endpointId} does not support DoorLock cluster`);

  if (value === 'LOCKED') await withTimeout(dl.lockDoor({}), `Timed out sending DoorLock command to node ${nodeIdStr}`);
  else if (value === 'UNLOCKED') await withTimeout(dl.unlockDoor({}), `Timed out sending DoorLock command to node ${nodeIdStr}`);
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
  const { node } = await getConnectedNode(nodeIdStr);

  const wc = findClusterOnEndpoint(node, WindowCovering.Complete.id, endpointId);
  if (!wc) throw new ValidationError(`Device endpoint ${endpointId} does not support WindowCovering cluster`);

  // Matter uses 100ths of a percent: 0 = fully open, 10000 = fully closed
  await withTimeout(
    wc.goToLiftPercentage({ liftPercent100thsValue: Math.round(pct * 100) }),
    `Timed out sending WindowCovering command to node ${nodeIdStr}`,
  );
}

/**
 * Converts CSS hex color representation to Hue, Saturation, Brightness (HSB) format.
 * @param {string} hex - The Hex string (e.g. "#ff00bb" or "ff00bb").
 * @returns {number[]} Array containing [hue (0-360), saturation (0-100), brightness (0-100)].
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
 * @param {number} h - Hue index (0-360).
 * @param {number} s - Saturation index (0-100).
 * @param {number} b - Brightness index (0-100).
 * @returns {string} Hex color string (e.g. #ffaacc).
 */
function hsbToHex(h, s, b) {
  const sn = s / 100, bn = b / 100;
  const k = n => (n + h / 60) % 6;
  const f = n => bn - bn * sn * Math.max(0, Math.min(k(n), 4 - k(n), 1));
  const r = Math.round(f(5) * 255), g = Math.round(f(3) * 255), bl = Math.round(f(1) * 255);
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${bl.toString(16).padStart(2, "0")}`;
}
