/**
 * api/routes/user.routes.js
 */

import { Router } from 'express';
import * as UserController from '../controllers/user.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';
import { uploadPicture } from '../middlewares/upload.middleware.js';

const router = Router();

// All user routes require authentication
router.use(authMiddleware);

router.get('/',                  UserController.getMe);
router.patch('/',                UserController.updateMe);
router.patch('/password',        UserController.changePassword);
router.get('/picture',           UserController.getPicture);
router.patch('/picture',         uploadPicture, UserController.uploadPicture);
router.get('/emails',            UserController.getSecondaryEmails);
router.post('/emails',           UserController.addSecondaryEmail);
router.delete('/emails/:email',  UserController.removeSecondaryEmail);

export default router;
