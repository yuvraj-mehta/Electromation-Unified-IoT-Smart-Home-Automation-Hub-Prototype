/**
 * server.js  —  Electromation Hub API Server
 *
 * Bootstraps Matter controller, Websocket Gateways,
 * Automation Scheduler, and listens on PORT.
 */

import 'dotenv/config';
import { fileURLToPath } from 'url';

// ── Express App instance ──────────────────────────────────────────────────
import { app, server } from './app.js';

// ── Shared Config & DB ────────────────────────────────────────────────────
import { UPLOADS_DIR } from './config/paths.js';
import db from './config/db.js';
import { closeSensorDb } from './config/sensorDb.js';

// ── Subsystem services ────────────────────────────────────────────────────
import { setupWebSocket, closeWebSocketGateway, setupGatewayListeners } from './websocket/gateway.js';
import { resetAllDevicesOffline } from './services/device.service.js';
import { setupNotificationListeners } from './services/notification.service.js';
import { initMatter, stopMatter } from './matter/index.js';
import { initScheduler, stopScheduler } from './services/automation.service.js';

let processErrorHandlersInstalled = false;

function installProcessErrorHandlers() {
  if (processErrorHandlersInstalled) return;
  processErrorHandlersInstalled = true;

  process.on('unhandledRejection', (reason) => {
    console.error('[FATAL] Unhandled Promise Rejection:', reason);
  });
  process.on('uncaughtException', (err) => {
    console.error('[FATAL] Uncaught Exception:', err);
    process.exit(1);
  });
}

const PORT = process.env.PORT || 5002;

export function startServer() {
  installProcessErrorHandlers();

  setupWebSocket(server);
  setupGatewayListeners();
  setupNotificationListeners();

  resetAllDevicesOffline();

  server.listen(PORT, () => {
    console.log(`\n✅ Electromation API Server running on port ${PORT}`);
    console.log(`   REST:      http://localhost:${PORT}/api/v1`);
    console.log(`   WebSocket: ws://localhost:${PORT}/ws?token=<access_token>`);
    console.log(`   Uploads:   ${UPLOADS_DIR}\n`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`[SERVER] Port ${PORT} is already in use. Exiting.`);
      process.exit(1);
    } else {
      console.error('[SERVER] Startup error:', err);
    }
  });

  initMatter().catch(err => {
    console.error('❌ [Matter] Critical initialization failure:', err.message);
  });

  try {
    initScheduler();
  } catch (err) {
    console.error('❌ [Scheduler] Could not initialize:', err.message);
  }

  process.on('SIGINT',  () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  return server;
}

const shutdown = async (signal) => {
  console.log(`\n[Server] ${signal} received — shutting down gracefully`);
  try {
    await stopMatter();
    stopScheduler();
    closeWebSocketGateway();

    if (db) {
      console.log('[DB] Closing connection...');
      db.close();
    }
    closeSensorDb();
    
    server.close(() => {
      console.log('[Server] Service terminated.');
      process.exit(0);
    });
  } catch (err) {
    console.error('[Shutdown] Error during cleanup:', err.message);
    process.exit(1);
  }
};

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  startServer();
}
