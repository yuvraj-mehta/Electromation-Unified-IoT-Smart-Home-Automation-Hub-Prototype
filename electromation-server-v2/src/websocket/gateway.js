/**
 * websocket/gateway.js
 *
 * WebSocket server attached to the Express HTTP server.
 * - Auth via ?token= query param (access token)
 * - Tracks all connected clients
 * - Exposes `broadcast()` so services can push events to all clients
 *
 * BUG-2 FIX: Added path: '/ws' so the WS server only accepts connections
 * on the documented /ws path, not on every HTTP path.
 */

import { WebSocketServer, WebSocket } from 'ws';
import { URL } from 'url';
import { verifyToken } from '../utils/jwt.js';
import { eventBus } from '../services/eventBus.service.js';
import { isAccessSessionActive } from '../services/auth.service.js';

/** @type {Set<WebSocket>} */
const clients = new Set();
let heartbeatInterval = null;
const MAX_BUFFERED_BYTES = 1024 * 1024;

/**
 * Safely sends a text payload to a WebSocket client.
 * Terminates the socket if it is slow (buffered data exceeds threshold) or encounters send errors.
 * @param {WebSocket} ws - The client socket.
 * @param {string} payload - The serialized JSON message to send.
 * @returns {boolean} True if the send was successful, false if the socket was closed or terminated.
 */
function safeSend(ws, payload) {
  if (ws.readyState !== WebSocket.OPEN) return false;
  if (ws.bufferedAmount > MAX_BUFFERED_BYTES) {
    console.warn(`[WS] Terminating slow connection (userId=${ws.userId})`);
    clients.delete(ws);
    ws.terminate();
    return false;
  }
  ws.send(payload, (err) => {
    if (err) {
      console.warn(`[WS] Send failed (userId=${ws.userId}): ${err.message}`);
      clients.delete(ws);
      ws.terminate();
    }
  });
  return true;
}

/**
 * Checks if the WebSocket client's session is still active and valid (not expired or revoked).
 * @param {WebSocket} ws - The client socket to validate.
 * @returns {boolean} True if the backing session is active and token has not expired, false otherwise.
 */
async function isSocketSessionValid(ws) {
  if (!ws.userId || !ws.sessionId) return false;
  if (ws.accessTokenExpiresAt && Date.now() >= ws.accessTokenExpiresAt) return false;
  return await isAccessSessionActive({ userId: ws.userId, sessionId: ws.sessionId });
}

/**
 * Attach the WebSocket server to an existing HTTP server.
 * Restricts connection requests to the '/ws' path and starts a periodic heartbeat verification ping (every 30s).
 * @param {import('http').Server} httpServer - The HTTP/HTTPS server instance.
 * @returns {import('ws').WebSocketServer} The instantiated WebSocket server.
 */
export function setupWebSocket(httpServer) {
  // 🛡️ GUARD-FIX: Limit payload to 10kb to prevent event-loop freezing on malformed bursts
  const wss = new WebSocketServer({ 
    server: httpServer, 
    path: '/ws',
    maxPayload: 10240 
  });

  // 💓 PROACTIVE-HEARTBEAT: Probe all clients every 30s to detect ghost peers
  heartbeatInterval = setInterval(async () => {
    for (const ws of clients) {
      if (ws.isAlive === false) {
        console.warn(`[WS] Terminating zombie connection (userId=${ws.userId})`);
        clients.delete(ws);
        return ws.terminate();
      }
      if (!(await isSocketSessionValid(ws))) {
        console.warn(`[WS] Closing expired or revoked session (userId=${ws.userId})`);
        clients.delete(ws);
        safeSend(ws, JSON.stringify({ type: 'ERROR', message: 'Session expired or revoked' }));
        return ws.close(1008, 'Unauthorized');
      }
      ws.isAlive = false;
      ws.ping(); // Native WS ping
    }
  }, 30000);

  wss.on('connection', async (ws, req) => {
    // ── Auth ──────────────────────────────────────────────────────────
    try {
      const { searchParams } = new URL(req.url, 'http://localhost');
      const token = searchParams.get('token');
      if (!token) throw new Error('No token provided');
      const payload = verifyToken(token);
      if (!(await isAccessSessionActive(payload))) throw new Error('Session expired or revoked');
      ws.userId = payload.userId;
      ws.sessionId = payload.sessionId;
      ws.accessTokenExpiresAt = payload.exp ? payload.exp * 1000 : null;
    } catch {
      safeSend(ws, JSON.stringify({ type: 'ERROR', message: 'Unauthorized' }));
      ws.close(1008, 'Unauthorized');
      return;
    }

    clients.add(ws);
    ws.isAlive = true; 
    
    ws.on('pong', () => {
      ws.isAlive = true;
    });

    console.log(`[WS] Client connected (userId=${ws.userId}). Total: ${clients.size}`);

    safeSend(ws, JSON.stringify({ type: 'CONNECTED', message: 'Electromation Hub connected' }));

    // ── Incoming messages ─────────────────────────────────────────────
    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw);
        if (msg.type === 'PING') {
          safeSend(ws, JSON.stringify({ type: 'PONG' }));
        }
      } catch {
        // Ignore malformed messages
      }
    });

    ws.on('close', () => {
      clients.delete(ws);
      console.log(`[WS] Client disconnected. Total: ${clients.size}`);
    });

    ws.on('error', (err) => {
      console.error('[WS] Client error:', err.message);
      clients.delete(ws);
    });
  });

  console.log('✅ [WS] WebSocket gateway ready on /ws');
  return wss;
}

/**
 * Broadcasts an event payload as serialized JSON to all connected and authenticated clients.
 * @param {object} payload - The event object to broadcast.
 * @returns {void}
 */
export function broadcast(payload) {
  const data = JSON.stringify(payload);
  for (const ws of clients) {
    safeSend(ws, data);
  }
}

/**
 * Sends an event payload to all open connections associated with a specific user ID.
 * @param {string} userId - The user's ID.
 * @param {object} payload - The event object to send.
 * @returns {void}
 */
export function sendToUser(userId, payload) {
  const data = JSON.stringify(payload);
  for (const ws of clients) {
    if (ws.readyState === WebSocket.OPEN && ws.userId === userId) {
      safeSend(ws, data);
    }
  }
}

/**
 * Returns the count of active WebSocket clients.
 * @returns {number} Number of currently connected clients.
 */
export function getConnectedCount() {
  return clients.size;
}

/**
 * Closes the WebSocket gateway heartbeat check loop.
 * Clears the heartbeat ping interval timer.
 * @returns {void}
 */
export function closeWebSocketGateway() {
  if (heartbeatInterval) {
    clearInterval(heartbeatInterval);
    heartbeatInterval = null;
  }
}

/**
 * Subscribes to internal eventBus events (such as schedule triggers)
 * and relays them as live updates to all connected clients.
 * @returns {void}
 */
export function setupGatewayListeners() {
  eventBus.on(eventBus.events.AUTOMATION_FIRED, (payload) => {
    broadcast({
      type: 'SCHEDULE_FIRED',
      scheduleId: payload.scheduleId,
      last_fired_at: payload.last_fired_at,
      is_enabled: payload.is_enabled,
      deleted: payload.deleted || false
    });
  });
}
