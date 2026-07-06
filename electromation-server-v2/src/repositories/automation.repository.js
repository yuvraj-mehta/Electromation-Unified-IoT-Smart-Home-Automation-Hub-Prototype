import db from '../config/db.js';

const stmtInsert = db.prepare(`
  INSERT INTO schedules
    (id, user_id, name, type, device_id, actions, cron_expression,
     days_of_week, time_of_day, is_enabled, is_one_off, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const stmtGetAll = db.prepare(`
  SELECT s.*, d.name AS device_name, d.type AS device_type, d.icon AS device_icon
  FROM schedules s
  LEFT JOIN devices d ON s.device_id = d.id
  WHERE s.user_id = ?
  ORDER BY s.updated_at DESC
`);

const stmtGetAllEnabled = db.prepare(`
  SELECT * FROM schedules WHERE is_enabled = 1
`);

const stmtGetById = db.prepare(`
  SELECT s.*, d.name AS device_name, d.type AS device_type, d.icon AS device_icon
  FROM schedules s
  LEFT JOIN devices d ON s.device_id = d.id
  WHERE s.id = ?
`);

const stmtUpdate = db.prepare(`
  UPDATE schedules
  SET name = ?, type = ?, device_id = ?, actions = ?,
      days_of_week = ?, time_of_day = ?, 
      is_one_off = ?, updated_at = ?
  WHERE id = ?
`);

const stmtSetEnabled = db.prepare(`
  UPDATE schedules SET is_enabled = ?, updated_at = ? WHERE id = ?
`);

const stmtSetLastFired = db.prepare(`
  UPDATE schedules SET last_fired_at = ? WHERE id = ?
`);

const stmtDelete = db.prepare('DELETE FROM schedules WHERE id = ?');

const stmtFeatureExists = db.prepare(
  'SELECT id, name, type FROM device_features WHERE id = ? AND device_id = ? AND read_only = 0'
);

const stmtInsertJob = db.prepare(`
  INSERT INTO job_queue (id, schedule_id, execute_after, status, created_at, updated_at)
  VALUES (?, ?, ?, 'pending', ?, ?)
`);

const stmtGetPendingJobs = db.prepare(`
  SELECT * FROM job_queue WHERE status = 'pending' AND execute_after <= ?
`);

const stmtLockJob = db.prepare(`
  UPDATE job_queue SET status = 'processing', locked_at = ?, updated_at = ? 
  WHERE id = ? AND status = 'pending'
`);

const stmtCompleteJob = db.prepare(`
  UPDATE job_queue SET status = ?, error_log = ?, updated_at = ?
  WHERE id = ?
`);

const stmtPowerFeatureByDevice = db.prepare(`
  SELECT id, type FROM device_features
  WHERE device_id = ? AND type = 'power' AND read_only = 0
  LIMIT 1
`);

const stmtFeatureTypeById = db.prepare('SELECT type FROM device_features WHERE id = ?');

export const insertSchedule = (...params) => stmtInsert.run(...params);
export const findAllSchedulesByUserId = (userId) => stmtGetAll.all(userId);
export const findAllEnabledSchedules = () => stmtGetAllEnabled.all();
export const findScheduleById = (id) => stmtGetById.get(id);
export const updateSchedule = (...params) => stmtUpdate.run(...params);
export const setScheduleEnabled = (isEnabled, now, id) => stmtSetEnabled.run(isEnabled, now, id);
export const setScheduleLastFired = (lastFiredAt, id) => stmtSetLastFired.run(lastFiredAt, id);
export const deleteSchedule = (id) => stmtDelete.run(id);
export const checkFeatureExists = (featureId, deviceId) => stmtFeatureExists.get(featureId, deviceId);
export const insertJob = (id, scheduleId, executeAfter, createdAt, updatedAt) =>
  stmtInsertJob.run(id, scheduleId, executeAfter, createdAt, updatedAt);
export const findPendingJobs = (now) => stmtGetPendingJobs.all(now);
export const lockJob = (now1, now2, id) => stmtLockJob.run(now1, now2, id);
export const completeJob = (status, errorLog, updatedAt, id) => stmtCompleteJob.run(status, errorLog, updatedAt, id);
export const findPowerFeatureByDeviceId = (deviceId) => stmtPowerFeatureByDevice.get(deviceId);
export const findFeatureTypeById = (featureId) => stmtFeatureTypeById.get(featureId);
