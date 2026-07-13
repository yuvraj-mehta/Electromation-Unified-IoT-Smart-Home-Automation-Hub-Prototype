import Database from 'better-sqlite3';

export function createTestDb(dbPath = ':memory:') {
  const db = new Database(dbPath);
  initSchema(db);
  return db;
}

export function initSchema(db) {
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id               TEXT PRIMARY KEY,
      firstname        TEXT NOT NULL,
      lastname         TEXT,
      email            TEXT UNIQUE NOT NULL,
      password_hash    TEXT NOT NULL,
      role             TEXT NOT NULL DEFAULT 'admin',
      language         TEXT NOT NULL DEFAULT 'en',
      birthdate        TEXT,
      profile_picture  TEXT,
      secondary_emails TEXT DEFAULT '[]',
      pending_secondary_emails TEXT DEFAULT '[]',
      created_at       TEXT NOT NULL,
      updated_at       TEXT NOT NULL
    );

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

    CREATE TABLE IF NOT EXISTS rooms (
      id         TEXT PRIMARY KEY,
      name       TEXT NOT NULL,
      icon       TEXT DEFAULT 'Home',
      created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS devices (
      id             TEXT PRIMARY KEY,
      matter_node_id TEXT,
      name           TEXT NOT NULL,
      nickname       TEXT,
      type           TEXT NOT NULL,
      brand          TEXT,
      room_id        TEXT REFERENCES rooms(id) ON DELETE SET NULL,
      vendor_name    TEXT,
      product_id     TEXT,
      is_online      INTEGER NOT NULL DEFAULT 0,
      icon           TEXT DEFAULT 'Plug',
      created_at     TEXT NOT NULL,
      updated_at     TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS device_features (
      id             TEXT PRIMARY KEY,
      device_id      TEXT NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
      name           TEXT NOT NULL,
      category       TEXT NOT NULL,
      type           TEXT NOT NULL,
      min_value      REAL    DEFAULT 0,
      max_value      REAL    DEFAULT 1,
      step           REAL    DEFAULT 1,
      unit           TEXT,
      read_only      INTEGER DEFAULT 0,
      current_value  TEXT    DEFAULT NULL,
      matter_cluster TEXT,
      endpoint_id    INTEGER NOT NULL DEFAULT 1,
      last_updated   TEXT,
      UNIQUE(device_id, matter_cluster, endpoint_id)
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id         TEXT PRIMARY KEY,
      user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title      TEXT NOT NULL,
      message    TEXT NOT NULL,
      category    TEXT NOT NULL DEFAULT 'system',
      icon        TEXT NOT NULL DEFAULT 'bell',
      is_read     INTEGER NOT NULL DEFAULT 0,
      device_id   TEXT REFERENCES devices(id) ON DELETE SET NULL,
      endpoint_id INTEGER,
      created_at  TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS schedules (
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
    );

    CREATE TABLE IF NOT EXISTS matter_storage (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_user_id      ON sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_devices_room_id       ON devices(room_id);
    CREATE INDEX IF NOT EXISTS idx_features_device_id    ON device_features(device_id);
    CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
    CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
    CREATE INDEX IF NOT EXISTS idx_schedules_user_id     ON schedules(user_id);
    CREATE INDEX IF NOT EXISTS idx_schedules_device_id   ON schedules(device_id);

    CREATE TABLE IF NOT EXISTS job_queue (
      id            TEXT PRIMARY KEY,
      schedule_id   TEXT NOT NULL REFERENCES schedules(id) ON DELETE CASCADE,
      execute_after TEXT NOT NULL,
      status        TEXT NOT NULL DEFAULT 'pending',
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
  } catch (_) {}

  console.log('✅ [DB] Schema initialized');
}
