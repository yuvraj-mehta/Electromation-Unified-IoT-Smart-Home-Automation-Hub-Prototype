/**
 * services/notification.service.js
 *
 * CRUD for user notifications and real-time broadcasting.
 */

import { v4 as uuidv4 } from 'uuid';
import db from '../config/db.js';
import { sendToUser } from '../websocket/gateway.js';
import { NotFoundError } from '../utils/errors.js';
import { eventBus } from './eventBus.service.js';

// ─── SQL Utilities ────────────────────────────────────────────────────────

const stmtInsert = db.prepare(`
  INSERT INTO notifications (id, user_id, title, message, category, icon, is_read, device_id, endpoint_id, created_at)
  VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, ?)
`);

const stmtGetVisible = db.prepare(`
  SELECT * FROM notifications 
  WHERE user_id = ? 
  ORDER BY created_at DESC 
  LIMIT 100
`);

const stmtMarkRead = db.prepare(`
  UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?
`);

const stmtMarkAllRead = db.prepare(`
  UPDATE notifications SET is_read = 1 WHERE user_id = ?
`);

const stmtDelete = db.prepare(`
  DELETE FROM notifications WHERE id = ? AND user_id = ?
`);

const stmtDeleteAll = db.prepare(`
  DELETE FROM notifications WHERE user_id = ?
`);

const stmtGetById = db.prepare(`
  SELECT * FROM notifications WHERE id = ? AND user_id = ?
`);

const stmtPurge = db.prepare(`
  DELETE FROM notifications 
  WHERE user_id = ? 
  AND id NOT IN (
    SELECT id FROM notifications 
    WHERE user_id = ? 
    ORDER BY created_at DESC 
    LIMIT 200
  )
`);

// ─── Service Methods ──────────────────────────────────────────────────────

/**
 * Create a new notification, persist it, and broadcast over WebSocket.
 * Retains only the latest 200 notifications per user (purges older records).
 * @param {object} params - The notification properties.
 * @param {string} params.user_id - Target user ID.
 * @param {string} params.title - Notification title.
 * @param {string} params.message - Detailed notification description text.
 * @param {string} [params.category='system'] - Category string ('system', 'device', etc.).
 * @param {string} [params.icon='bell'] - Icon class key.
 * @param {string|null} [params.device_id=null] - Optional linked device ID.
 * @param {number|null} [params.endpoint_id=null] - Optional linked endpoint number.
 * @returns {Promise<object>} The instantiated, saved database notification object.
 */
export async function createNotification({ user_id, title, message, category = 'system', icon = 'bell', device_id = null, endpoint_id = null }) {
  const id = uuidv4();
  const created_at = new Date().toISOString();

  stmtInsert.run(id, user_id, title, message, category, icon, device_id, endpoint_id, created_at);
  const notification = stmtGetById.get(id, user_id);

  // 🛡️ RETENTION-FIX: Keep only the latest 200 notifications per user
  try {
    stmtPurge.run(user_id, user_id);
  } catch (err) {
    console.warn('[Notification] Cleanup failed:', err.message);
  }

  // Send only to the specific user's connections
  sendToUser(user_id, {
    type: 'NEW_NOTIFICATION',
    notification,
  });

  return notification;
}

/**
 * Fetch latest visible notifications (up to 100) for a user, sorted newest first.
 * @param {string} user_id - Owner user ID.
 * @returns {Array<object>} List of notifications.
 */
export function getNotifications(user_id) {
  return stmtGetVisible.all(user_id);
}

/**
 * Mark a single notification as read.
 * @param {string} user_id - The user ID.
 * @param {string} id - The notification ID.
 * @returns {object} An object indicating success (`{ success: true }`).
 * @throws {NotFoundError} If the notification is not found.
 */
export function markRead(user_id, id) {
  const result = stmtMarkRead.run(id, user_id);
  if (result.changes === 0) throw new NotFoundError('Notification not found');
  return { success: true };
}

/**
 * Mark all notifications as read for a user.
 * @param {string} user_id - The user ID.
 * @returns {object} An object indicating success (`{ success: true }`).
 */
export function markAllRead(user_id) {
  stmtMarkAllRead.run(user_id);
  return { success: true };
}

/**
 * Delete a specific notification.
 * @param {string} user_id - The user ID.
 * @param {string} id - The notification ID.
 * @returns {object} An object indicating success (`{ success: true }`).
 * @throws {NotFoundError} If the notification is not found.
 */
export function deleteNotification(user_id, id) {
  const result = stmtDelete.run(id, user_id);
  if (result.changes === 0) throw new NotFoundError('Notification not found');
  return { success: true };
}

/**
 * Clear all notifications for a user.
 * @param {string} user_id - The user ID.
 * @returns {object} An object indicating success (`{ success: true }`).
 */
export function deleteAllNotifications(user_id) {
  stmtDeleteAll.run(user_id);
  return { success: true };
}

/**
 * 📡 EVENT-BUS: Listen to global system events (decoupled from executions)
 * Subscribes to automation success/failure event hooks to log system updates.
 * @returns {void}
 */
export function setupNotificationListeners() {
  eventBus.on(eventBus.events.AUTOMATION_FIRED, async (payload) => {
    try {
      await createNotification({
        user_id: payload.user_id,
        title: `Automation Executed: ${payload.name}`,
        message: `${payload.actionCount} action(s) executed successfully.`,
        category: 'device',
        icon: 'zap',
        device_id: payload.device_id || null,
      });
    } catch (_) {}
  });

  eventBus.on(eventBus.events.AUTOMATION_FAILED, async (payload) => {
    try {
      await createNotification({
        user_id: payload.user_id,
        title: `Automation Partial Failure: ${payload.name}`,
        message: `One or more actions failed. Check device connectivity.`,
        category: 'system',
        icon: 'alert',
        device_id: payload.device_id || null,
      });
    } catch (_) {}
  });
}
