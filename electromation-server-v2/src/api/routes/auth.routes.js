/**
 * api/routes/auth.routes.js
 */

import { Router } from 'express';
import * as AuthController from '../controllers/auth.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.js';
import { signupSchema, loginSchema, refreshSchema } from '../../schemas/auth.schema.js';

const router = Router();

// Public
router.get('/setup',      AuthController.setupCheck);
router.post('/signup',    validate(signupSchema), AuthController.signup);
router.post('/login',     validate(loginSchema), AuthController.login);
router.post('/token',     validate(refreshSchema), AuthController.refreshToken);   // refresh token → new access token

// Protected
router.post('/logout',                authMiddleware, AuthController.logout);
router.get('/sessions',               authMiddleware, AuthController.getSessions);
router.delete('/sessions/:id',        authMiddleware, AuthController.revokeSession);

export default router;
