# WebSocket Real-Time Gateway

## Entry Point

Gateway implementation lives in `electromation-server/src/websocket/gateway.js`.

It is attached from `server.js` using:

- `setupWebSocket(server)`
- `setupGatewayListeners()`

## Connection Contract

Endpoint:

- `ws://<host>:5002/ws?token=<access_token>`

Key rules:

- Only `/ws` path is accepted.
- Access token is mandatory and verified before session is accepted.
- Unauthorized clients receive `{ type: "ERROR", message: "Unauthorized" }` and close code `1008`.

## Runtime Behavior

On connect:

1. Parse query token.
2. Verify JWT.
3. Store `userId` on socket instance.
4. Add socket to client set.
5. Send `{ type: "CONNECTED" }`.

Heartbeat:

- Every 30 seconds the gateway pings clients.
- `pong` marks client as alive.
- Non-responsive sockets are terminated and removed.

Incoming messages:

- JSON payloads are parsed.
- `PING` message receives `PONG`.
- Malformed client payloads are ignored.

## Push APIs

- `broadcast(payload)`: send event to all connected clients.
- `sendToUser(userId, payload)`: send event only to sockets bound to a specific user.
- `getConnectedCount()`: current socket count.

## Event Bus Integration

`setupGatewayListeners()` subscribes to automation events and rebroadcasts schedule outcomes to realtime clients.

Current mapping:

- `automation:fired` -> `{ type: "SCHEDULE_FIRED", ... }`

## Shutdown Behavior

`closeWebSocketGateway()` clears heartbeat intervals during graceful shutdown to avoid hanging process exit.

## Operational Checklist

- Ensure access token generation is healthy.
- Verify token redaction in HTTP logs.
- Watch client count drift for zombie socket patterns.
- Confirm heartbeat interval is cleared on shutdown.

## Related References

- `electromation-server/src/websocket/gateway.js`
- `electromation-server/src/server.js`
- `electromation-server/src/services/eventBus.service.js`
- `electromation-server/src/services/notification.service.js`
