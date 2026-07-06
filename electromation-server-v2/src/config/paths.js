/**
 * config/paths.js
 *
 * Single source of truth for filesystem paths used across multiple modules.
 * Import this instead of recomputing paths with __dirname in every file.
 */

import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Project root = two levels up from src/config/
const PROJECT_ROOT = path.resolve(__dirname, '../../');

export const UPLOADS_DIR = path.resolve(
  PROJECT_ROOT,
  process.env.UPLOADS_DIR || './uploads',
);

export const DATA_DIR = path.resolve(
  PROJECT_ROOT,
  './data',
);

// Ensure directories exist at startup
for (const dir of [UPLOADS_DIR, DATA_DIR]) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}
