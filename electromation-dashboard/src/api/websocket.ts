/**
 * src/api/websocket.ts
 *
 * WebSocket connection to the electromation-server.
 * Provides a singleton WS connection with auto-reconnect.
 * Dispatches DEVICE_STATE_CHANGED events into the Redux store.
 */

import { WS_URL, tokenStore } from './client';
import type { WsEvent } from './types';

type Listener = (event: WsEvent) => void;

class ElecWsClient {
  private ws: WebSocket | null = null;
  private listeners: Set<Listener> = new Set();
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private shouldReconnect = false;

  connect() {
    const token = tokenStore.getAccess();
    if (!token) return;

    this.shouldReconnect = true;
    const url = `${WS_URL}?token=${token}`;
    this.ws = new WebSocket(url);

    this.ws.onopen = () => {
      console.log('[WS] Connected to Electromation Hub');
      this.listeners.forEach(fn => fn({ type: 'CONNECTED' }));
    };

    this.ws.onmessage = (ev) => {
      try {
        const data: WsEvent = JSON.parse(ev.data);
        this.listeners.forEach(fn => fn(data));
      } catch { /* ignore malformed */ }
    };

    this.ws.onerror = (e) => {
      console.warn('[WS] Error:', e);
    };

    this.ws.onclose = () => {
      console.log('[WS] Disconnected');
      this.listeners.forEach(fn => fn({ type: 'ERROR', message: 'Disconnected' }));
      if (this.shouldReconnect) {
        this.reconnectTimer = setTimeout(() => this.connect(), 3000);
      }
    };
  }

  disconnect() {
    this.shouldReconnect = false;
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.ws?.close();
    this.ws = null;
  }

  ping() {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'PING' }));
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
