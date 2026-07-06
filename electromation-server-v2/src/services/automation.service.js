import { v4 as uuidv4 } from 'uuid';
import SunCalc from 'suncalc';
import db from '../config/db.js';
import { NotFoundError, ValidationError } from '../utils/errors.js';
import { setFeatureValue } from './device.service.js';
import { eventBus } from './eventBus.service.js';
import { getIsMatterReady } from '../matter/index.js';
import cron from 'node-cron';

/**
 * Advanced Automation Engine — ZERO DEPENDENCY ARCHITECTURE
 * Features:
 * 1. Native SQLite Job Queue (Persistent, crash-resilient)
 * 2. Node EventEmitter PubSub (Decoupled side-effects)
 * 3. Promise DAG Execution (Concurrent Matter requests)
 * Resolves an environment variable as a number or returns a fallback.
 * @param {string} name - The environment variable name.
 * @param {number} fallback - The fallback value.
 * @returns {number} The environment variable value as a number, or the fallback.
 */
function numberEnv(name, fallback) {
  const value = Number(process.env[name]);
  return Number.isFinite(value) ? value : fallback;
}

const DEFAULT_LAT = numberEnv('HUB_LATITUDE', 19.0760);
const DEFAULT_LON = numberEnv('HUB_LONGITUDE', 72.8777);
const HUB_TIME_ZONE = process.env.HUB_TIME_ZONE
  || Intl.DateTimeFormat().resolvedOptions().timeZone
  || 'UTC';
const WEEKDAY_INDEX = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
const VALID_SCHEDULE_TYPES = new Set(['time', 'sunrise', 'sunset', 'timer']);

let schedulerInterval = null;
let executorInterval = null;

// ─── SQL Prepared Statements ───────────────────────────────────────────────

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

// ── Queue DB Logic ──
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

// ── Injector logic ──
const stmtPowerFeatureByDevice = db.prepare(`
  SELECT id, type FROM device_features
  WHERE device_id = ? AND type = 'power' AND read_only = 0
  LIMIT 1
`);

const stmtFeatureTypeById = db.prepare('SELECT type FROM device_features WHERE id = ?');

// ─── Core Helpers ────────────────────────────────────────────────────────

/**
 * Calculates astronomical event times (sunrise or sunset) based on coordinates.
 * @param {'sunrise'|'sunset'} type - The type of sun event to calculate.
 * @param {Date} [date=new Date()] - The date for calculation.
 * @returns {Date} The calculated date and time of the solar event.
 */
function getSunTime(type, date = new Date()) {
  const times = SunCalc.getTimes(date, DEFAULT_LAT, DEFAULT_LON);
  return times[type];
}

/**
 * Resolves the current Hub timezone clock representation.
 * @param {Date} [date=new Date()] - The target date/time to resolve.
 * @returns {{dayOfWeek: number, hhmm: string}} The weekday index (0-6) and time string (HH:MM).
 */
function getHubClock(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: HUB_TIME_ZONE,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return {
    dayOfWeek: WEEKDAY_INDEX[values.weekday] ?? date.getDay(),
    hhmm: `${values.hour.padStart(2, '0')}:${values.minute.padStart(2, '0')}`,
  };
}

/**
 * Validates trigger properties of a schedule based on its type.
 * @param {string} type - The schedule type ('time', 'sunrise', 'sunset', 'timer').
 * @param {string} timeOfDay - The configured trigger time or timestamp.
 * @returns {void}
 * @throws {ValidationError} If trigger inputs are malformed or missing.
 */
function validateScheduleTrigger(type, timeOfDay) {
  if (!VALID_SCHEDULE_TYPES.has(type)) {
    throw new ValidationError('Invalid schedule type');
  }
  if (type === 'time' && !timeOfDay) {
    throw new ValidationError('name and trigger time are required');
  }
  if (type === 'timer') {
    if (!timeOfDay) throw new ValidationError('timer schedules require an ISO target time');
    const target = Date.parse(timeOfDay);
    if (!Number.isFinite(target)) throw new ValidationError('timer schedules require a valid ISO target time');
  }
}

/**
 * Parses and reconstructs database rows to deserialize schedules' JSON fields.
 * Map legacy structures to multi-action arrays if necessary.
 * @param {object} row - The raw schedule database row.
 * @returns {object} The parsed schedule object.
 * @throws {NotFoundError} If the schedule row is falsy.
 */
function parseRow(row) {
  if (!row) throw new NotFoundError('Schedule not found');
  const parsed = {
    ...row,
    days_of_week: JSON.parse(row.days_of_week || '[]'),
    actions: JSON.parse(row.actions || '[]'),
  };
  if (parsed.actions.length > 0 && !parsed.actions[0].device_id && parsed.device_id) {
    parsed.actions = parsed.actions.map(a => ({ ...a, device_id: parsed.device_id }));
  }
  return parsed;
}

/**
 * Validates a list of automation actions and checks feature access permissions.
 * @param {Array<object>} actions - List of actions to validate.
 * @returns {Array<object>} Validated, cleaned, and deduped actions list.
 * @throws {ValidationError} If action parameters are invalid or missing.
 */
function validateActions(actions) {
  if (!Array.isArray(actions) || actions.length === 0) {
    throw new ValidationError('actions must be a non-empty array of {device_id, feature_id, value} objects');
  }

  const validated = actions.map(a => {
    if (!a.device_id || !a.feature_id || a.value === undefined) throw new ValidationError('Actions require device_id, feature_id, value');
    const feat = stmtFeatureExists.get(a.feature_id, a.device_id);
    if (!feat) throw new ValidationError(`feature_id "${a.feature_id}" missing or read-only on device "${a.device_id}"`);
    return {
      device_id: a.device_id,
      feature_id: a.feature_id,
      feature_type: feat.type,
      value: String(a.value),
    };
  });

  const seen = new Map();
  for (const action of validated) seen.set(`${action.device_id}::${action.feature_id}`, action);
  return [...seen.values()].map(({ feature_type: _ft, ...rest }) => rest);
}

/**
 * Auto-injects prerequisite power commands (e.g. injects 'power: ON' before brightness/color adjustments)
 * and orders actions logically (Power On first, configuration changes in the middle, Power Off last).
 * @param {Array<object>} rawActions - List of target actions.
 * @returns {Array<object>} The sorted and enriched actions list.
 */
function injectAndOrderActions(rawActions) {
  const withTypes = rawActions.map(a => ({
    ...a,
    feature_type: stmtFeatureTypeById.get(a.feature_id)?.type ?? 'unknown',
  }));

  const deviceIds = [...new Set(withTypes.map(a => a.device_id))];
  const injected = [...withTypes];

  for (const device_id of deviceIds) {
    const hasPower = withTypes.some(a => a.device_id === device_id && a.feature_type === 'power');
    const needsPower = withTypes.some(a => a.device_id === device_id && ['brightness', 'color', 'speed'].includes(a.feature_type));
    if (needsPower && !hasPower) {
      const powerFeat = stmtPowerFeatureByDevice.get(device_id);
      if (powerFeat) {
        injected.unshift({ device_id, feature_id: powerFeat.id, value: 'ON', feature_type: 'power' });
      }
    }
  }

  const ORDER = { power_on: 0, mid: 1, power_off: 2 };
  
  const getRank = (action) => {
    if (action.feature_type === 'power') {
      const val = String(action.value).toUpperCase();
      return (val === 'ON' || val === 'TRUE' || val === '1') ? ORDER.power_on : ORDER.power_off;
    }
    return ORDER.mid;
  };

  return injected.sort((a, b) => getRank(a) - getRank(b));
}

// ─── Queue Publisher (The Scheduler) ────────────────────────────────────────

/**
 * Sweeps all enabled schedules natively.
 * Dispatches active candidates directly into the job_queue SQL persistence layer.
 * @returns {void}
 */
function sweepSchedules() {
  const now = new Date();
  const { dayOfWeek, hhmm: currentHHMM } = getHubClock(now);

  const schedules = stmtGetAllEnabled.all();
  const currentIso = now.toISOString();

  for (const schedule of schedules) {
    const days = JSON.parse(schedule.days_of_week || '[]');
    let shouldFire = false;

    // Time-based (HH:MM matching against configured hub timezone)
    if (schedule.type === 'time') {
      if (schedule.time_of_day === currentHHMM) {
        if (days.length === 0 || days.includes(dayOfWeek)) shouldFire = true;
      }
    }
    // Dynamic Astronomical
    else if (schedule.type === 'sunrise' || schedule.type === 'sunset') {
      const targetDate = getSunTime(schedule.type, now);
      const diffMinutes = Math.abs(targetDate.getTime() - now.getTime()) / 60000;
      if (diffMinutes <= 1 && (days.length === 0 || days.includes(dayOfWeek))) {
        shouldFire = true;
      }
    }
    // Exact Timer matching (ISO Target <= Now)
    else if (schedule.type === 'timer') {
      if (schedule.last_fired_at) continue;
      const targetTime = Date.parse(schedule.time_of_day);
      if (Number.isFinite(targetTime) && targetTime <= now.getTime()) {
        shouldFire = true;
      }
    }

    if (shouldFire) {
      // Prevent double firing within the same minute by checking last_fired_at
      if (schedule.last_fired_at) {
        const lastFired = new Date(schedule.last_fired_at).getTime();
        if (now.getTime() - lastFired < 60000) continue; // Debounce 1 minute
      }

      console.log(`[JobQueue] Injecting Schedule [${schedule.name}]`);
      // Update last fired to debounce gracefully
      stmtSetLastFired.run(currentIso, schedule.id);

      // Persist the transient payload directly to WAL memory
      stmtInsertJob.run(
        uuidv4(),
        schedule.id,
        currentIso,
        currentIso,
        currentIso
      );
    }
  }
}

// ─── Queue Executor (The Worker) ──────────────────────────────────────────

/**
 * DAG (Directed Acyclic Graph) Execution logic mapping concurrent hardware sets.
 * Extracts pending jobs, processes them universally, flags completion, emits pubsub.
 * @returns {Promise<void>}
 */
async function processPendingJobs() {
  if (!getIsMatterReady()) return;

  const now = new Date().toISOString();
  
  // 1. Fetch pending
  const pendingJobs = stmtGetPendingJobs.all(now);

  for (const job of pendingJobs) {
    // 2. Lock Job Atomically (Handles multithreading safety theoretically)
    const lockRes = stmtLockJob.run(now, now, job.id);
    if (lockRes.changes === 0) continue; // Someone else grabbed it
    
    console.log(`[JobQueue] Processing Job [${job.id}]`);
    let errors = [];

    try {
      const scheduleRaw = stmtGetById.get(job.schedule_id);
      if (!scheduleRaw) throw new Error('Parent schedule missing or deleted.');

      const schedule = parseRow(scheduleRaw);
      const actions = injectAndOrderActions(schedule.actions);
      
      // 3. Construct DAG grouping (Concurrent by Device)
      const graph = new Map();
      for (const action of actions) {
        if (!graph.has(action.device_id)) graph.set(action.device_id, []);
        graph.get(action.device_id).push(action);
      }

      // 4. Fire devices pseudo-concurrently
      const groupPromises = Array.from(graph.entries()).map(async ([deviceId, devActions]) => {
        // Sequentially execute actions mapped to the SAME device
        for (const action of devActions) {
          try {
            await setFeatureValue(deviceId, action.feature_id, action.value, schedule.user_id);
          } catch (e) {
            errors.push(`[Device ${deviceId}] ${e.message}`);
          }
        }
      });

      // Await all parallel buckets
      await Promise.allSettled(groupPromises);

      // Clean up One-Off schedules — DELETE instead of disable (Google Calendar behavior)
      if (schedule.is_one_off || schedule.type === 'timer') deleteSchedule(schedule.id);

      const hadFailures = errors.length > 0;
      stmtCompleteJob.run(hadFailures ? 'failed' : 'completed', JSON.stringify(errors), now, job.id);

      // 5. Fire Event Bus Push
      eventBus.emit(hadFailures ? eventBus.events.AUTOMATION_FAILED : eventBus.events.AUTOMATION_FIRED, {
        scheduleId: schedule.id,
        name: schedule.name,
        user_id: schedule.user_id,
        device_id: schedule.device_id,
        last_fired_at: now,
        is_enabled: (schedule.is_one_off || schedule.type === 'timer') ? 0 : schedule.is_enabled,
        deleted: Boolean(schedule.is_one_off || schedule.type === 'timer'),
        actionCount: actions.length
      });

    } catch (criticalErr) {
      console.error(`[JobQueue] Critical failure on job ${job.id}:`, criticalErr.message);
      stmtCompleteJob.run('failed', JSON.stringify([criticalErr.message]), now, job.id);
    }
  }
}

// ─── Public API ─────────────────────────────────────────────────────────────

/**
 * Initializes the automation scheduler intervals (crontab scheduler and executor interval).
 * @returns {void}
 */
export function initScheduler() {
  console.log(`[Scheduler] Booting Native SQLite Engine with node-cron precision...`);
  
  // Publisher (Sweeps DB exactly at the 00th second of every minute)
  schedulerInterval = cron.schedule('* * * * *', sweepSchedules);
  
  // Worker (Processes Queue every 1s independently)
  executorInterval = setInterval(processPendingJobs, 1000);
  
  console.log(`✅ [Scheduler] EventBus Engine + Queue Poller Live`);
}

/**
 * Stops scheduler cron sweeps and executor polling loops.
 * @returns {void}
 */
export function stopScheduler() {
  if (schedulerInterval) schedulerInterval.stop();
  if (executorInterval) clearInterval(executorInterval);
  console.log('[Scheduler] Stopped SQLite Engine.');
}

/**
 * Retrieves all automation schedules created by a user.
 * @param {string} user_id - The user ID.
 * @returns {Array<object>} List of parsed schedules.
 */
export function getSchedules(user_id) {
  return stmtGetAll.all(user_id).map(parseRow);
}

/**
 * Retrieves a single parsed schedule by its ID.
 * @param {string} id - The schedule ID.
 * @returns {object} The parsed schedule record.
 * @throws {NotFoundError} If the schedule is not found.
 */
export function getScheduleById(id) {
  return parseRow(stmtGetById.get(id));
}

/**
 * Creates a new automation schedule.
 * @param {object} params - The schedule creation payload.
 * @param {string} params.user_id - Owner user ID.
 * @param {string} params.name - Schedule name.
 * @param {string} [params.type='time'] - Trigger type ('time', 'sunrise', 'sunset', 'timer').
 * @param {Array<object>} params.actions - List of actions to perform.
 * @param {Array<number>} [params.days_of_week=[]] - Weekdays filter (0-6).
 * @param {string} [params.time_of_day] - Time trigger string (HH:MM or ISO timestamp).
 * @param {number} [params.is_one_off=0] - Whether to delete the schedule after execution.
 * @returns {object} The created schedule record.
 * @throws {ValidationError} If inputs validation fails.
 */
export function createSchedule(params) {
  const { user_id, name, type = 'time', actions, days_of_week = [], is_one_off = 0 } = params;
  let { time_of_day, device_id } = params;

  if (!name) throw new ValidationError('name is required');
  validateScheduleTrigger(type, time_of_day);

  const validatedActions = validateActions(actions);
  if (!device_id && validatedActions.length > 0) device_id = validatedActions[0].device_id;

  const id = uuidv4();
  const now = new Date().toISOString();

  stmtInsert.run(
    id, user_id, name, type, device_id,
    JSON.stringify(validatedActions),
    null, JSON.stringify(days_of_week), time_of_day,
    1, type === 'timer' || is_one_off ? 1 : 0,
    now, now
  );

  return parseRow(stmtGetById.get(id));
}

/**
 * Updates properties of an existing automation schedule.
 * @param {string} id - The schedule ID to update.
 * @param {object} params - Update parameters.
 * @returns {object} The updated schedule record.
 * @throws {NotFoundError} If the schedule is not found.
 */
export function updateSchedule(id, params) {
  const existing = stmtGetById.get(id); // use stmtGetById which fetches raw without parseRow
  if (!existing) throw new NotFoundError('Schedule not found');

  const name = params.name ?? existing.name;
  const type = params.type ?? existing.type;
  const device_id = params.device_id ?? existing.device_id;
  const is_one_off = type === 'timer' ? 1 : (params.is_one_off ?? existing.is_one_off);
  const days = Array.isArray(params.days_of_week) ? params.days_of_week : JSON.parse(existing.days_of_week || '[]');
  const time = params.time_of_day ?? existing.time_of_day;

  validateScheduleTrigger(type, time);

  let validatedActions;
  if (params.actions) validatedActions = validateActions(params.actions);
  else validatedActions = JSON.parse(existing.actions || '[]');

  const now = new Date().toISOString();

  stmtUpdate.run(
    name, type, device_id, JSON.stringify(validatedActions),
    JSON.stringify(days), time, 
    is_one_off ? 1 : 0, now, id
  );

  return getScheduleById(id);
}

/**
 * Toggles a schedule's active state.
 * @param {string} id - The schedule ID.
 * @param {boolean} is_enabled - Whether the schedule should be active.
 * @returns {object} The updated schedule record.
 * @throws {NotFoundError} If the schedule is not found.
 */
export function toggleSchedule(id, is_enabled) {
  const now = new Date().toISOString();
  const res = stmtSetEnabled.run(is_enabled ? 1 : 0, now, id);
  if (res.changes === 0) throw new NotFoundError('Schedule not found');
  return getScheduleById(id);
}

/**
 * Deletes an automation schedule by its ID.
 * @param {string} id - The schedule ID to delete.
 * @returns {object} An object indicating success (`{ success: true }`).
 */
export function deleteSchedule(id) {
  stmtDelete.run(id);
  return { success: true };
}
