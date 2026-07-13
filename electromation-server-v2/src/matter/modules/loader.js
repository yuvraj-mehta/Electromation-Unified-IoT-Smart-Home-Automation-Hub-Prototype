/**
 * matter/modules/loader.js
 *
 * Owns:
 *   1. Lazy loading of @matter/main and @project-chip/matter.js modules
 *   2. All shared mutable state (commissioningController, nodesMap, stateChangeListeners, isMatterReady)
 *
 * Every other matter module imports state and cluster refs from here — never from @matter directly.
 */
import db from '../../config/db.js';

// ── Shared DB statements (used by listeners and commissioning) ─────────────
export const stmtDeviceByNodeId            = db.prepare('SELECT * FROM devices WHERE matter_node_id = ?');
export const stmtUpdateDeviceSeen          = db.prepare('UPDATE devices SET is_online = 1, updated_at = ? WHERE id = ?');
export const stmtUpdateDeviceOfflineByNodeId = db.prepare('UPDATE devices SET is_online = 0, updated_at = ? WHERE matter_node_id = ?');
export const stmtFeatureByClusterAndEndpoint = db.prepare('SELECT * FROM device_features WHERE device_id = ? AND matter_cluster = ? AND endpoint_id = ?');
export const stmtUpdateFeature             = db.prepare('UPDATE device_features SET current_value = ?, last_updated = ? WHERE id = ?');
export const stmtFeaturesByDevice          = db.prepare('SELECT * FROM device_features WHERE device_id = ? ORDER BY type');
export const stmtDeviceById                = db.prepare('SELECT * FROM devices WHERE id = ?');
export const stmtDeviceOwner              = db.prepare(`
  SELECT r.created_by AS user_id
  FROM devices d
  LEFT JOIN rooms r ON d.room_id = r.id
  WHERE d.id = ?
`);

// ── Lazy-loaded Matter module refs ─────────────────────────────────────────
export let Environment, StorageService, Logger, LogLevel, CommissioningController,
           ManualPairingCodeCodec, OnOff, LevelControl, ColorControl, FanControl,
           TemperatureMeasurement, RelativeHumidityMeasurement, OccupancySensing,
           DoorLock, WindowCovering, BooleanState;

let moduleLoadPromise = null;

/**
 * Dynamically imports and caches core Matter packages and clusters.
 * Resolves once all packages are loaded and references are assigned.
 * @returns {Promise<void>} Resolves when module loading is complete.
 */
export async function loadMatterModules() {
  if (moduleLoadPromise) return moduleLoadPromise;
  moduleLoadPromise = (async () => {
    const matterMain = await import('@matter/main');
    Environment    = matterMain.Environment;
    StorageService = matterMain.StorageService;
    Logger         = matterMain.Logger;
    LogLevel       = matterMain.LogLevel;

    const projectChip = await import('@project-chip/matter.js');
    CommissioningController = projectChip.CommissioningController;

    const types = await import('@matter/main/types');
    ManualPairingCodeCodec = types.ManualPairingCodeCodec;

    const clusters = await import('@matter/main/clusters');
    OnOff                       = clusters.OnOff;
    LevelControl                = clusters.LevelControl;
    ColorControl                = clusters.ColorControl;
    FanControl                  = clusters.FanControl;
    TemperatureMeasurement      = clusters.TemperatureMeasurement;
    RelativeHumidityMeasurement = clusters.RelativeHumidityMeasurement;
    OccupancySensing            = clusters.OccupancySensing;
    DoorLock                    = clusters.DoorLock;
    WindowCovering              = clusters.WindowCovering;
    BooleanState                = clusters.BooleanState;
  })();
  return moduleLoadPromise;
}

// ── Shared mutable state ───────────────────────────────────────────────────
export let commissioningController = null;
export const nodesMap              = new Map();   // Map<BigInt nodeId, node>
export const stateChangeListeners  = new Map();   // Map<BigInt nodeId, Set<clusterClient>>
export let isMatterReady           = false;

// Setters (needed because ES modules bindings are live but not reassignable from outside)
/**
 * Sets the shared Matter commissioning controller instance.
 * @param {import('@project-chip/matter.js').CommissioningController} c - The active controller instance.
 * @returns {void}
 */
export function setCommissioningController(c) { commissioningController = c; }
/**
 * Updates the initialization readiness status of the Matter subsystem.
 * @param {boolean} v - Whether the Matter subsystem is ready.
 * @returns {void}
 */
export function setIsMatterReady(v)           { isMatterReady = v; }
