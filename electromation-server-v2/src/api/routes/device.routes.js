/**
 * api/routes/device.routes.js
 *
 * Device CRUD + feature-based control endpoint.
 *
 * Control a device feature:
 *   POST /api/v1/devices/:id/features/:featureId/value
 *   Body: { "value": "ON" }          — for power
 *   Body: { "value": 75 }            — for brightness
 *   Body: { "value": "#ff5500" }     — for color
 */

import { Router } from 'express';
import * as DeviceController from '../controllers/device.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.js';
import { createDeviceSchema, setFeatureValueSchema } from '../../schemas/device.schema.js';

const router = Router();

router.use(authMiddleware);

router.get('/',                                   DeviceController.getDevices);
router.post('/',                                  validate(createDeviceSchema), DeviceController.createDevice);
router.get('/:id',                                DeviceController.getDevice);
router.patch('/:id',                              DeviceController.updateDevice);
router.delete('/:id',                             DeviceController.deleteDevice);

// Feature control — works for any feature type (power, brightness, color, speed, ...)
router.post('/:id/features/:featureId/value',     validate(setFeatureValueSchema), DeviceController.setFeatureValue);

export default router;
