/**
 * matter/modules/init.js
 *
 * Owns: Matter stack lifecycle — init, ready check, shutdown.
 */
import {
  loadMatterModules, Environment, Logger, LogLevel, CommissioningController,
  nodesMap, setCommissioningController, setIsMatterReady, commissioningController, isMatterReady,
} from './loader.js';
import { StorageService } from '@matter/main';
import { SqliteStorage } from './SqliteStorage.js';
import { handleNode } from './commissioning.js';

/**
 * Configures the Matter environment, maps the SQLite storage factory, starts the CommissioningController,
 * and recovers connections for all previously commissioned nodes.
 * @returns {Promise<void>} Resolves when initialization is complete.
 */
export async function initMatter() {
  await loadMatterModules();
  console.log("[Matter] Initialising embedded Matter stack...");

  try {
    const environment    = Environment.default;
    Logger.defaultLogLevel = LogLevel.Notice;
    const storageService = environment.get(StorageService);
    storageService.location = null;
    storageService.factory = (namespace = 'default') => new SqliteStorage(namespace);

    const controller = new CommissioningController({
      environment: { environment, id: "matter-controller-data" },
      autoConnect: true,
      adminFabricLabel: "Electromation Hub",
    });
    setCommissioningController(controller);

    await controller.start();
    console.log("[Matter] ✅ CommissioningController started");

    const existingNodes = controller.getCommissionedNodesDetails();
    let restored = 0;
    let failed = 0;
    for (const nodeDetail of existingNodes) {
      const ok = await handleNode(nodeDetail);
      if (ok) restored += 1;
      else failed += 1;
    }
    setIsMatterReady(true);
    if (failed > 0) {
      console.warn(`[Matter] Controller ready with ${failed} node restore failure(s); affected devices remain offline`);
    }
    console.log(`[Matter] ✅ Restored ${restored}/${existingNodes.length} existing node(s)`);
  } catch (err) {
    console.error("[Matter] ❌ Failed to start Matter stack:", err);
  }
}

/**
 * Returns whether the Matter stack initialization is complete and operational.
 * @returns {boolean} True if the Matter subsystem is ready to process requests.
 */
export function getIsMatterReady() {
  return isMatterReady;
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
