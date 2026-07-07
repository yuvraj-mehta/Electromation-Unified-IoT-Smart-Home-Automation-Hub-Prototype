/**
 * api/routes/automation.routes.js
 *
 * All routes require authentication.
 * Mounted at: /api/v1/automations
 */

import { Router } from 'express';
import authenticate from '../middlewares/auth.middleware.js';
import {
  getSchedules,
  getSchedule,
  createSchedule,
  updateSchedule,
  toggleSchedule,
  deleteSchedule,
} from '../controllers/automation.controller.js';

const router = Router();

router.use(authenticate);

// GET  /api/v1/automations         — list all schedules for authenticated user
router.get('/', getSchedules);

// GET  /api/v1/automations/:id     — get a specific schedule
router.get('/:id', getSchedule);

// POST /api/v1/automations         — create a new schedule
router.post('/', createSchedule);

// PATCH /api/v1/automations/:id   — update schedule time/days/value/name
router.patch('/:id', updateSchedule);

// PATCH /api/v1/automations/:id/toggle — enable or disable without deleting
router.patch('/:id/toggle', toggleSchedule);

// DELETE /api/v1/automations/:id  — delete schedule and stop cron job
router.delete('/:id', deleteSchedule);

export default router;
