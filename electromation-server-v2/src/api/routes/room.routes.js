/**
 * api/routes/room.routes.js
 */

import { Router } from 'express';
import * as RoomController from '../controllers/room.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.js';
import { createRoomSchema } from '../../schemas/room.schema.js';

const router = Router();

router.use(authMiddleware);

router.get('/',              RoomController.getRooms);
router.post('/',             validate(createRoomSchema), RoomController.createRoom);
router.get('/:id',           RoomController.getRoom);
router.patch('/:id',         RoomController.updateRoom);
router.delete('/:id',        RoomController.deleteRoom);
router.get('/:id/devices',   RoomController.getRoomDevices);

export default router;
