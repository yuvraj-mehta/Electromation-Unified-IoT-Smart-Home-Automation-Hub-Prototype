import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dataDir = path.resolve('data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Spin up a completely isolated, vulnerable-free SQLite instance
// just for time-series sensor logs to keep the main DB lean.
const dbPath = path.join(dataDir, 'sensors.sqlite');
const sensorDb = new Database(dbPath);

sensorDb.pragma('journal_mode = WAL');

// Create the time-series optimized table
sensorDb.exec(`
  CREATE TABLE IF NOT EXISTS sensor_logs (
    node_id TEXT,
    cluster_name TEXT,
    value TEXT,
    endpoint_id INTEGER,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE INDEX IF NOT EXISTS idx_sensor_time ON sensor_logs(node_id, cluster_name, timestamp DESC);
`);

/**
 * Clean up old sensor entries to prevent the database from growing indefinitely.
 * Runs inside a try-catch block to suppress potential deletion errors on boot.
 * @param {number} [days=30] - The age threshold in days; records older than this will be deleted.
 * @returns {void}
 */
function purgeOldSensorData(days = 30) {
  try {
    const result = sensorDb.prepare(`DELETE FROM sensor_logs WHERE timestamp < datetime('now', '-${days} days')`).run();
    if (result.changes > 0) {
      console.log(`[SensorDB] Purged ${result.changes} sensor records older than ${days} days.`);
    }
  } catch (err) {
    console.error('[SensorDB] Failed to purge old records:', err.message);
  }
}

// Automatically prune on boot
purgeOldSensorData(30);

/**
 * Persists a sensor reading into the time-series ledger.
 * @param {string} nodeId - The unique Matter Node ID or custom device identifier.
 * @param {string} clusterName - The cluster/feature category (e.g. 'TemperatureMeasurement').
 * @param {any} value - The sensor reading value.
 * @param {number} endpointId - The endpoint number where the sensor is mounted.
 * @returns {Promise<void>} Resolves when the database write completes.
 */
export async function logSensorReading(nodeId, clusterName, value, endpointId) {
  try {
    const stmt = sensorDb.prepare('INSERT INTO sensor_logs (node_id, cluster_name, value, endpoint_id) VALUES (?, ?, ?, ?)');
    stmt.run(nodeId, clusterName, String(value), endpointId);
  } catch (error) {
    console.error(`[SensorDB] Failed to log reading for ${nodeId} (${clusterName}):`, error.message);
  }
}

/**
 * Safely tear down the SQLite connection.
 * @returns {void}
 */
export function closeSensorDb() {
  if (sensorDb) {
    try {
      console.log('[SensorDB] Closing connection...');
      sensorDb.close();
    } catch (err) {
      console.error('[SensorDB] Error closing connection:', err.message);
    }
  }
}
