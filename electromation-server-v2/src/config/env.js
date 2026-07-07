import 'dotenv/config';

export const PORT                   = process.env.PORT                   || '5002';
export const NODE_ENV               = process.env.NODE_ENV               || 'development';
export const JWT_SECRET             = process.env.JWT_SECRET;
export const JWT_ACCESS_EXPIRES_IN  = process.env.JWT_ACCESS_EXPIRES_IN  || '15m';
export const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '365d';
export const SQLITE_PATH            = process.env.SQLITE_PATH            || './data/electromation.db';
export const CORS_ORIGINS           = process.env.CORS_ORIGINS           || '';
export const WIFI_SSID              = process.env.WIFI_SSID;
export const WIFI_PASSWORD          = process.env.WIFI_PASSWORD;
export const HUB_TIME_ZONE          = process.env.HUB_TIME_ZONE          || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
export const HUB_LATITUDE           = parseFloat(process.env.HUB_LATITUDE)  || 19.0760;
export const HUB_LONGITUDE          = parseFloat(process.env.HUB_LONGITUDE) || 72.8777;
export const UPLOADS_DIR_ENV        = process.env.UPLOADS_DIR            || './uploads';
export const MATTER_STORAGE_PATH    = process.env.MATTER_STORAGE_PATH    || './data/matter';
export const MATTER_COMMAND_TIMEOUT_MS = Number(process.env.MATTER_COMMAND_TIMEOUT_MS || 10_000);
export const DATABASE_URL           = process.env.DATABASE_URL           || 'file:./data/electromation.db';

