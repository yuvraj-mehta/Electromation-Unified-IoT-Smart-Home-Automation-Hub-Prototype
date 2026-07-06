import db from '../config/db.js';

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

export const insert = (id, userId, title, message, category, icon, deviceId, endpointId, createdAt) =>
  stmtInsert.run(id, userId, title, message, category, icon, deviceId, endpointId, createdAt);
export const findVisible = (userId) => stmtGetVisible.all(userId);
export const markRead = (id, userId) => stmtMarkRead.run(id, userId);
export const markAllRead = (userId) => stmtMarkAllRead.run(userId);
export const remove = (id, userId) => stmtDelete.run(id, userId);
export const removeAll = (userId) => stmtDeleteAll.run(userId);
export const findById = (id, userId) => stmtGetById.get(id, userId);
export const purgeStale = (userId) => stmtPurge.run(userId, userId);
