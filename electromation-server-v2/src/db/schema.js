/**
 * db/schema.js
 * Creates all SQLite tables on first boot, sets up schemas, indexes, triggers, and runs schema migrations.
 * Call initSchema(db) right after opening the database connection.
 * @param {object} db - The better-sqlite3 database connection instance.
 * @returns {void}
 */

export function initSchema(db) {
  // ─── Enable WAL for better concurrent read performance ─────────────
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  db.exec(`
    /* ── users ──────────────────────────────────────────────────── */
    CREATE TABLE IF NOT EXISTS users (
      id               TEXT PRIMARY KEY,
      firstname        TEXT NOT NULL,
      lastname         TEXT,
      email            TEXT UNIQUE NOT NULL,
      password_hash    TEXT NOT NULL,
      role             TEXT NOT NULL DEFAULT 'admin',
      language         TEXT NOT NULL DEFAULT 'en',
      birthdate        TEXT,
      profile_picture  TEXT,          -- path on disk relative to uploads/
      secondary_emails TEXT DEFAULT '[]', -- JSON array of strings
      created_at       TEXT NOT NULL,
      updated_at       TEXT NOT NULL
    );

    /* ── sessions ──────────────────────────────────────────────── */
    CREATE TABLE IF NOT EXISTS sessions (
      id                   TEXT PRIMARY KEY,
      user_id              TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      refresh_token_hash   TEXT NOT NULL,
      scope                TEXT DEFAULT '["dashboard:read","dashboard:write"]',
      user_agent           TEXT,
      expires_at           TEXT NOT NULL,
      created_at           TEXT NOT NULL,
      revoked              INTEGER NOT NULL DEFAULT 0
    );

    /* ── rooms ─────────────────────────────────────────────────── */
    CREATE TABLE IF NOT EXISTS rooms (
      id         TEXT PRIMARY KEY,
      name       TEXT NOT NULL,
      icon       TEXT DEFAULT 'Home',
      created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    /* ── devices ───────────────────────────────────────────────── */
    CREATE TABLE IF NOT EXISTS devices (
      id             TEXT PRIMARY KEY,
      matter_node_id TEXT,             -- null for manually registered devices
      name           TEXT NOT NULL,
      nickname       TEXT,
      type           TEXT NOT NULL,    -- light | fan | lock | curtains | tv | ...
      brand          TEXT,
      room_id        TEXT REFERENCES rooms(id) ON DELETE SET NULL,
      vendor_name    TEXT,
      product_id     TEXT,
      is_online      INTEGER NOT NULL DEFAULT 0,
      icon           TEXT DEFAULT 'Plug',
      created_at     TEXT NOT NULL,
      updated_at     TEXT NOT NULL
    );

    /* ── device_features ───────────────────────────────────────── */
    /*
     * Each row = one controllable/readable capability of a device.
     * Phase 1 types (light): power | brightness | color
     * Future types: speed | position | temperature | humidity | locked | energy
     */
    CREATE TABLE IF NOT EXISTS device_features (
      id             TEXT PRIMARY KEY,
      device_id      TEXT NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
      name           TEXT NOT NULL,         -- human label: "Brightness"
      category       TEXT NOT NULL,         -- light | fan | lock | cover | sensor | switch
      type           TEXT NOT NULL,         -- power | brightness | color | color_temperature | speed | ...
      min_value      REAL    DEFAULT 0,
      max_value      REAL    DEFAULT 1,
      step           REAL    DEFAULT 1,
      unit           TEXT,                  -- % | °C | K | W | null
      read_only      INTEGER DEFAULT 0,     -- 1 = sensor (cannot be commanded)
      current_value  TEXT    DEFAULT NULL,  -- stored as string: "ON" | "75" | "#ff5500"
      matter_cluster TEXT,                  -- "OnOff" | "LevelControl" | "ColorControl" | ...
      endpoint_id    INTEGER NOT NULL DEFAULT 1, -- Matter endpoint (0 = root, 1+ = application)
      last_updated   TEXT,
      UNIQUE(device_id, matter_cluster, endpoint_id)
    );

    /* ── notifications ─────────────────────────────────────────── */
    CREATE TABLE IF NOT EXISTS notifications (
      id         TEXT PRIMARY KEY,
      user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title      TEXT NOT NULL,
      message    TEXT NOT NULL,
      category    TEXT NOT NULL DEFAULT 'system', -- security | energy | system | device
      icon        TEXT NOT NULL DEFAULT 'bell',   -- bell | zap | lock | alert
      is_read     INTEGER NOT NULL DEFAULT 0,     -- 0 = unread, 1 = read
      device_id   TEXT REFERENCES devices(id) ON DELETE SET NULL,
      endpoint_id INTEGER,
      created_at  TEXT NOT NULL
    );

    /* ── schedules (Advanced Automations) ───────────────────────── */
    CREATE TABLE IF NOT EXISTS schedules (
      id              TEXT PRIMARY KEY,
      user_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name            TEXT NOT NULL,                -- "Morning Routine"
      type            TEXT NOT NULL DEFAULT 'time', -- 'time' | 'sunrise' | 'sunset' | 'timer'
      device_id       TEXT REFERENCES devices(id) ON DELETE CASCADE, -- NULL for multi-device routines
      actions         TEXT NOT NULL DEFAULT '[]',   -- JSON [{device_id, feature_id, value}, ...]
      cron_expression TEXT,                         -- NULL for timers
      days_of_week    TEXT NOT NULL DEFAULT '[]',   -- JSON "[1,2,3,4,5]" for UI
      time_of_day     TEXT,                         -- "07:30" or offset minutes
      is_enabled      INTEGER NOT NULL DEFAULT 1,
      is_one_off      INTEGER NOT NULL DEFAULT 0,   -- 1 = disable/delete after run
      last_fired_at   TEXT,
      created_at      TEXT NOT NULL,
      updated_at      TEXT NOT NULL
    );

    /* ── matter_storage ────────────────────────────────────────── */
    CREATE TABLE IF NOT EXISTS matter_storage (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    /* ── indexes ───────────────────────────────────────────────── */
    CREATE INDEX IF NOT EXISTS idx_sessions_user_id      ON sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_devices_room_id       ON devices(room_id);
    CREATE INDEX IF NOT EXISTS idx_features_device_id    ON device_features(device_id);
    CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
    CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
    CREATE INDEX IF NOT EXISTS idx_schedules_user_id     ON schedules(user_id);
    CREATE INDEX IF NOT EXISTS idx_schedules_device_id   ON schedules(device_id);

    /* ── job_queue (Transient Automations) ─────────────────────── */
    CREATE TABLE IF NOT EXISTS job_queue (
      id            TEXT PRIMARY KEY,
      schedule_id   TEXT NOT NULL REFERENCES schedules(id) ON DELETE CASCADE,
      execute_after TEXT NOT NULL,
      status        TEXT NOT NULL DEFAULT 'pending', -- pending, processing, completed, failed
      error_log     TEXT,
      locked_at     TEXT,
      created_at    TEXT NOT NULL,
      updated_at    TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_job_queue_fetch ON job_queue(status, execute_after);
  `);

  try {
    db.exec(`
      CREATE UNIQUE INDEX IF NOT EXISTS idx_devices_matter_node_id_unique
      ON devices(matter_node_id)
      WHERE matter_node_id IS NOT NULL
    `);
  } catch (err) {
    console.warn('[DB] Could not create unique Matter node index. Check for duplicate matter_node_id rows:', err.message);
  }

  console.log('✅ [DB] Schema initialized');

  // ─── Migrations (Phase 4: Advanced Automations) ──────────────────────
  
  // 1. Add 'type' column
  try {
    db.exec(`ALTER TABLE schedules ADD COLUMN type TEXT NOT NULL DEFAULT 'time'`);
    console.log('[DB] Migration: added schedules.type column');
  } catch (_) {}

  // 2. Add 'is_one_off' column
  try {
    db.exec(`ALTER TABLE schedules ADD COLUMN is_one_off INTEGER NOT NULL DEFAULT 0`);
    console.log('[DB] Migration: added schedules.is_one_off column');
  } catch (_) {}

  // 3. Make device_id nullable (SQLite doesn't support DROP NOT NULL)
  // We check if it's already nullable or if we need to do the shuffle
  const tableInfo = db.prepare("PRAGMA table_info(schedules)").all();
  const deviceIdCol = tableInfo.find(c => c.name === 'device_id');
  
  if (deviceIdCol && deviceIdCol.notnull === 1) {
    console.log('[DB] Migration: Making schedules.device_id nullable...');
    db.transaction(() => {
      // 1. Rename old table
      db.exec(`ALTER TABLE schedules RENAME TO schedules_old`);
      
      // 2. Create new table
      db.exec(`
        CREATE TABLE schedules (
          id              TEXT PRIMARY KEY,
          user_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          name            TEXT NOT NULL,
          type            TEXT NOT NULL DEFAULT 'time',
          device_id       TEXT REFERENCES devices(id) ON DELETE CASCADE,
          actions         TEXT NOT NULL DEFAULT '[]',
          cron_expression TEXT,
          days_of_week    TEXT NOT NULL DEFAULT '[]',
          time_of_day     TEXT,
          is_enabled      INTEGER NOT NULL DEFAULT 1,
          is_one_off      INTEGER NOT NULL DEFAULT 0,
          last_fired_at   TEXT,
          created_at      TEXT NOT NULL,
          updated_at      TEXT NOT NULL
        )
      `);
      
      // 3. Copy data
      // Note: We transform the old single-device actions into the new JSON format
      // if feature_id/value existed but actions was empty.
      const oldRows = db.prepare("SELECT * FROM schedules_old").all();
      const insert = db.prepare(`
        INSERT INTO schedules (
          id, user_id, name, type, device_id, actions, cron_expression, 
          days_of_week, time_of_day, is_enabled, is_one_off, last_fired_at, 
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      
      for (const row of oldRows) {
        let actions = JSON.parse(row.actions || '[]');
        
        // If it was a legacy single-feature schedule, wrap it into actions
        if (actions.length === 0 && row.feature_id) {
          actions.push({
            device_id: row.device_id,
            feature_id: row.feature_id,
            value: row.value
          });
        } else if (actions.length > 0) {
          // If it was a Phase 3.1 multi-action schedule, it had {feature_id, value}
          // We now need {device_id, feature_id, value} for routines.
          actions = actions.map(a => ({
            device_id: a.device_id || row.device_id,
            feature_id: a.feature_id,
            value: a.value
          }));
        }
        
        insert.run(
          row.id, row.user_id, row.name, row.type || 'time', 
          row.device_id, JSON.stringify(actions), row.cron_expression,
          row.days_of_week, row.time_of_day, row.is_enabled, row.is_one_off || 0,
          row.last_fired_at, row.created_at, row.updated_at
        );
      }
      
      // 4. Drop old table
      db.exec(`DROP TABLE schedules_old`);
      
      // 5. Recreate indexes
      db.exec(`CREATE INDEX IF NOT EXISTS idx_schedules_user_id ON schedules(user_id)`);
      db.exec(`CREATE INDEX IF NOT EXISTS idx_schedules_device_id ON schedules(device_id)`);
    })();
    console.log('[DB] Migration: schedules table successfully upgraded to Advanced Automations schema');
  }
}
