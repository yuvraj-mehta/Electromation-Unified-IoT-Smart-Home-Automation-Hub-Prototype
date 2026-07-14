/**
 * api/routes/matter.routes.js
 *
 * Matter commissioning/decommissioning routes backed by the embedded Matter stack.
 * The Hub API communicates via Port 5002 and no separate matter-server process is required.
 */

import { Router } from 'express';
import authMiddleware from '../middlewares/auth.middleware.js';
import { AppError } from '../utils/errors.js';
import { commissionDevice, decommissionDevice, adoptNode, getIsMatterReady } from '../matter/index.js';
import * as DeviceService from '../services/device.service.js';

const router = Router();
router.use(authMiddleware);

// Commission a new Matter device (server-side BLE + IP fallback)
// Body: { pairingCode, name } — 'type' no longer needed; server infers it from the cluster manifest
router.post('/commission', async (req, res, next) => {
  try {
    if (!getIsMatterReady()) {
      return res.status(503).json({ message: 'Matter stack is still initialising. Please retry in a moment.' });
    }

    const { pairingCode, name } = req.body;
    if (!pairingCode) {
      throw new AppError('Pairing code is required', 400);
    }

    const nodeId = await commissionDevice(pairingCode, { enableBle: true });
    const matter_node_id = nodeId.toString();

    // Automatically create the device in the DB to prevent orphaned nodes if client drops out
    const device = await DeviceService.createDevice({
      name: name || 'New Device',
      matter_node_id,
      // room_id will be auto-assigned to Default Room by DeviceService
    });

    res.status(201).json({
      message: 'Device commissioned successfully',
      device
    });
  } catch (error) {
    next(new AppError(`Commissioning failed: ${error.message}`, 500));
  }
});

// Commission a Matter device over IP only (On-Network Commissioning)
// Body: { pairingCode, name, wifiSsid, wifiPassword }
// Used when the mobile app has already provisioned Wi-Fi via BLE — no BLE attempted server-side.
router.post('/commission-on-network', async (req, res, next) => {
  try {
    if (!getIsMatterReady()) {
      return res.status(503).json({ message: 'Matter stack is still initialising. Please retry in a moment.' });
    }

    const { pairingCode, name, wifiSsid, wifiPassword } = req.body;
    if (!pairingCode) {
      throw new AppError('Pairing code is required', 400);
    }
    if (!wifiSsid) {
      throw new AppError('wifiSsid is required', 400);
    }
    if (!wifiPassword) {
      throw new AppError('wifiPassword is required', 400);
    }

    // Explicitly IP-only: BLE provisioning was already handled by the mobile app.
    // Pass user-supplied Wi-Fi credentials so the server commissions to the correct network.
    const nodeId = await commissionDevice(pairingCode, { enableBle: false, wifiSsid, wifiPassword });
    const matter_node_id = nodeId.toString();

    const device = await DeviceService.createDevice({
      name: name || 'New Device',
      matter_node_id,
    });

    res.status(201).json({
      message: 'Device IP-commissioned successfully',
      device
    });
  } catch (error) {
    next(new AppError(`IP Commissioning failed: ${error.message}`, 500));
  }
});

// Adopt a node already commissioned by the mobile app
// Body: { nodeId: string, name?: string }
// Called after mobile BLE commissioning succeeds
router.post('/adopt-node', async (req, res, next) => {
  try {
    const { nodeId, name } = req.body;
    if (!nodeId) {
      throw new AppError('nodeId is required', 400);
    }

    await adoptNode(nodeId);

    // Automatically create the device in the DB to prevent orphaned nodes
    const device = await DeviceService.createDevice({
      name: name || 'New Device',
      matter_node_id: nodeId,
    });

    res.status(200).json({
      message: 'Node adopted successfully',
      nodeId,
      device
    });
  } catch (error) {
    next(new AppError(`Adopt node failed: ${error.message}`, 500));
  }
});

// Decommission (remove from Matter network)
router.delete('/devices/:nodeId', async (req, res, next) => {
  try {
    await decommissionDevice(req.params.nodeId);
    res.json({ message: 'Device decommissioned successfully' });
  } catch (error) {
    next(new AppError(`Decommissioning failed: ${error.message}`, 500));
  }
});

export default router;
