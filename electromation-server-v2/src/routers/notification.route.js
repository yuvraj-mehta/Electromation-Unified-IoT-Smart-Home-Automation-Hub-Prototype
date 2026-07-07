/**
 * api/routes/notification.routes.js
 *
 * REST endpoints for persistent user notifications.
 */

import { Router } from 'express';
import * as NotificationController from '../controllers/notification.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';

const router = Router();

router.use(authMiddleware);

router.get('/',               NotificationController.index);
router.patch('/mark-all-read', NotificationController.markAllRead);
router.patch('/:id/read',      NotificationController.markRead);
router.delete('/',            NotificationController.clear);
router.delete('/:id',          NotificationController.remove);

export default router;
