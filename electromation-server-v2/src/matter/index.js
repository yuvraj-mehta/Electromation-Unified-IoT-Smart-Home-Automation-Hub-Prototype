/**
 * matter/index.js
 *
 * Public API of the matter subsystem — re-exports from focused modules.
 * All callers that previously imported from matterController.js now import from here.
 */
export { initMatter, stopMatter, getIsMatterReady } from './modules/init.js';
export { commissionDevice, decommissionDevice, adoptNode, getNodeSupportedClusters } from './modules/commissioning.js';
export { setMatterPower, setMatterBrightness, setMatterColor, setMatterFanSpeed, setMatterLock, setMatterWindowPosition } from './modules/commands.js';
