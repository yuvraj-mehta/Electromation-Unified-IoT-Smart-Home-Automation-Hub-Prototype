import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { createServer } from 'http';

// ── Shared config ─────────────────────────────────────────────────────────
import { UPLOADS_DIR } from './config/paths.js';

// ── Routes ─────────────────────────────────────────────────────────────────
import authRoutes from './routers/auth.route.js';
import userRoutes from './routers/user.route.js';
import roomRoutes from './routers/room.route.js';
import deviceRoutes from './routers/device.route.js';
import matterRoutes from './routers/matter.route.js';
import notificationRoutes from './routers/notification.route.js';
import automationRoutes from './routers/automation.route.js';

// ── Error middleware ───────────────────────────────────────────────────────
import errorMiddleware from './middlewares/error.middleware.js';
import readinessMiddleware from './middlewares/readiness.middleware.js';
import { ForbiddenError } from './utils/errors.js';

export const app = express();
export const server = createServer(app);

// ── CORS ──────────────────────────────────────────────────────────────────
import { CORS_ORIGINS, NODE_ENV } from './config/env.js';

const allowedOrigins = CORS_ORIGINS
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);
const isProduction = NODE_ENV === 'production';

function resolveCorsOrigin(origin, callback) {
  if (!origin) {
    callback(null, true);
    return;
  }
  if (allowedOrigins.includes(origin)) {
    callback(null, true);
    return;
  }
  if (!isProduction && allowedOrigins.length === 0) {
    callback(null, true);
    return;
  }
  callback(new ForbiddenError('CORS origin not allowed'));
}

app.use(cors({
  origin: resolveCorsOrigin,
  credentials: true,
}));

// ── Body parsing + logging ─────────────────────────────────────────────────
app.use(express.json({ limit: '100kb' }));

app.use(morgan((tokens, req, res) => {
  const url = tokens.url(req, res);
  const sanitizedUrl = url ? url.replace(/token=[^&]+/, 'token=***') : url;
  
  return [
    tokens.method(req, res),
    sanitizedUrl,
    tokens.status(req, res),
    tokens.res(req, res, 'content-length'), '-',
    tokens['response-time'](req, res), 'ms'
  ].join(' ');
}));

// ── Static uploads (profile pictures) ─────────────────────────────────────
app.use('/uploads', express.static(UPLOADS_DIR));

// ── API Routes ─────────────────────────────────────────────────────────────
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/me', userRoutes);
app.use('/api/v1/rooms', roomRoutes);
app.use('/api/v1/devices', readinessMiddleware, deviceRoutes);
app.use('/api/v1/matter', readinessMiddleware, matterRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/automations', automationRoutes);

// Health check
app.get('/api/v1/ping', (_req, res) => res.json({ status: 'ok', ts: Date.now() }));

// 404 for unknown API routes
app.use('/api', (_req, res) =>
  res.status(404).json({ error: 'NotFound', message: 'API route not found' }));

// DESIGN-5: JSON body parse error handler
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'ValidationError', message: 'Invalid JSON in request body' });
  }
  next(err);
});

// Global error handler
app.use(errorMiddleware);
