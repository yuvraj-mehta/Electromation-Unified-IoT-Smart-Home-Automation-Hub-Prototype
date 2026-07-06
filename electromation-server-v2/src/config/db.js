/**
 * config/db.js
 *
 * Opens (or creates) the SQLite database and runs the schema initializer.
 * Exports the `db` singleton — import this wherever you need DB access.
 */

import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { initSchema } from '../db/schema.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Allow the path to be overridden via env (relative paths are resolved from
// the project root so `./data/electromation.db` works correctly).
const DB_PATH = path.resolve(
  path.join(__dirname, '../../'),
  process.env.SQLITE_PATH || './data/electromation.db'
);

// Ensure parent directory exists
const DB_DIR = path.dirname(DB_PATH);
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

const db = new Database(DB_PATH);
db.pragma('busy_timeout = 5000');
initSchema(db);

console.log(`✅ [DB] Connected → ${DB_PATH}`);

export default db;
