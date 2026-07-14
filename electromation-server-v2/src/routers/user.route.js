/**
 * api/routes/user.routes.js
 */

import { Router } from 'express';
import * as UserController from '../controllers/user.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';
import { uploadPicture } from '../middlewares/upload.middleware.js';
import { validate } from '../middlewares/validate.js';
import { updateMeSchema, changePasswordSchema, addEmailSchema } from '../schemas/user.schema.js';

const router = Router();

// All user routes require authentication
router.use(authMiddleware);

router.get('/',                  UserController.getMe);
router.patch('/',                validate(updateMeSchema), UserController.updateMe);
router.patch('/password',        validate(changePasswordSchema), UserController.changePassword);
router.get('/picture',           UserController.getPicture);
router.patch('/picture',         uploadPicture, UserController.uploadPicture);
router.get('/emails',            UserController.getSecondaryEmails);
router.post('/emails',           validate(addEmailSchema), UserController.addSecondaryEmail);
router.delete('/emails/:email',  UserController.removeSecondaryEmail);

router.post('/push-token',       UserController.registerPushToken);
router.delete('/push-token/:token', UserController.removePushToken);

export default router;
