/**
 * src/api/websocket.ts
 *
 * WebSocket connection to the electromation-server.
 * Provides a singleton WS connection with auto-reconnect.
 *
 * RN ADAPTATION: tokenStore methods are now async. connect() is updated accordingly.
 * The WebSocket API is globally available in React Native (same as browser).
 */

import { WS_URL, tokenStore } from './client';
import type { WsEvent } from './types';

type Listener = (event: WsEvent) => void;

class ElecWsClient {
  private ws: WebSocket | null = null;
  private listeners: Set<Listener> = new Set();
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private shouldReconnect = false;

  private pingInterval: ReturnType<typeof setInterval> | null = null;
  private pongTimeout: ReturnType<typeof setTimeout> | null = null;

  async connect() {
    const token = await tokenStore.getAccess();
    if (!token) return;

    // 🛡️ Connection Guard: Avoid redundant connections if already open or connecting
    if (this.ws?.readyState === WebSocket.OPEN || this.ws?.readyState === WebSocket.CONNECTING) {
      console.log('[WS] Already connected or connecting, skipping.');
      return;
    }

    // Ensure clean state if we were closed/disconnected
    this.disconnect();
    this.shouldReconnect = true;
    const url = `${WS_URL}?token=${token}`;
    this.ws = new WebSocket(url);

    this.ws.onopen = () => {
      console.log('[WS] Connected to Electromation Hub');
      this.listeners.forEach(fn => fn({ type: 'CONNECTED' }));
      this.pingInterval = setInterval(() => this.ping(), 15000);
    };

    this.ws.onmessage = (ev) => {
      try {
        const data: WsEvent = JSON.parse(ev.data);
        if (data.type === 'PONG') {
          if (this.pongTimeout) clearTimeout(this.pongTimeout);
          return;
        }
        if (data.type === 'ERROR' && /unauthorized|session/i.test(data.message ?? '')) {
          this.shouldReconnect = false;
          tokenStore.clear();
        }
        this.listeners.forEach(fn => fn(data));
      } catch { /* ignore malformed */ }
    };

    this.ws.onerror = (e) => {
      console.warn('[WS] Error:', e);
    };

    this.ws.onclose = (event) => {
      console.log('[WS] Disconnected');
      this.clearTimers();
      if (event.code === 1008) {
        this.shouldReconnect = false;
        tokenStore.clear();
        this.listeners.forEach(fn => fn({ type: 'ERROR', message: 'Session expired' }));
        return;
      }
      this.listeners.forEach(fn => fn({ type: 'ERROR', message: 'Disconnected' }));
      if (this.shouldReconnect) {
        this.reconnectTimer = setTimeout(() => this.connect(), 3000);
      }
    };
  }

  private clearTimers() {
    if (this.pingInterval) clearInterval(this.pingInterval);
    if (this.pongTimeout) clearTimeout(this.pongTimeout);
  }

  disconnect() {
    this.shouldReconnect = false;
    this.clearTimers();
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.ws?.close();
    this.ws = null;
  }

  ping() {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'PING' }));
      this.pongTimeout = setTimeout(() => {
        console.warn('[WS] Heartbeat timeout. Server unresponsive.');
        this.ws?.close();
      }, 5000);
    }
  }

  addListener(fn: Listener) {
    this.listeners.add(fn);
    return () => { this.listeners.delete(fn); };
  }

  get connected() {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}

export const wsClient = new ElecWsClient();
