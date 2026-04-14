# Electromation Hub — Unified System Design

This document provides a comprehensive overview of the Electromation Hub architecture, bridging the React Dashboard frontend with the Node.js/Express Matter backend, fully audited for strict GSD alignment.

---

## 🏗️ High-Level Architecture

The Electromation Hub is a local-first, Matter-protocol focused smart home platform emphasizing 0 cloud dependencies. It consists of a **React SPA (Dashboard)** natively bound via WebSockets to a **Node.js/Express Server**.

```ascii
┌────────────────────────────────────────────────────────────────────┐
│                      Client Layer (Dashboard)                      │
│   React (Vite) / TypeScript / Redux Toolkit / Framer Motion        │
│   HTTP (Axios/Fetch)      │  WebSocket (Native Client)             │
└──────────────────┬────────────────────────────────────────────────┘
                   │ REST (port 5002) + Live WS
┌──────────────────▼────────────────────────────────────────────────┐
│                   Express Server  (Hub Backend)                    │
│                                                                    │
│  ┌─────────────┐  ┌──────────────┐  ┌───────────────────────────┐ │
│  │  Auth /     │  │  REST API    │  │   WebSocket Gateway       │ │
│  │  Session    │  │  Routers     │  │   (Broadcast / Targeted)  │ │
│  └─────────────┘  └──────────────┘  └────────────┬──────────────┘ │
│                                                   │                │
│  ┌────────────────────────────────────────────────▼──────────────┐ │
│  │                   Service Layer (Business Logic)               │ │
│  │  UserService  │  DeviceService  │  RoomService  │ Notification│ │
│  └────────────────────────────────────────────────┬──────────────┘ │
│                                                   │                │
│  ┌────────────────────────────────────────────────▼──────────────┐ │
│  │               Matter Bridge (matterController.js)             │ │
│  │  CommissioningController │ State Listeners │ setPower/Color   │ │
│  └────────────────────────────────────────────────┬──────────────┘ │
│                                                   │                │
│  ┌────────────────────────────────────────────────▼──────────────┐ │
│  │                    Data Layer (Persistence)                    │ │
│  │  SQLite (better-sqlite3)   │   node-cron (Loop)               │ │
│  └────────────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────┘
```

---

## 🔌 Data Flow: Action to Hardware

1. **User Action**: A user interacts with a UI component (e.g., `BrightnessDial` in `Light.tsx`).
2. **Frontend Dispatch**: A Redux thunk (`deviceApiSlice.ts`) triggers an API call.
3. **HTTP Command**: `PATCH /api/v1/devices/:id/features/:fid/value`.
4. **Backend Processing**: `device.service.js` looks up the `matter_node_id` and the target `matter_cluster`.
5. **Matter Command**: The hub calls the corresponding Matter SDK function (e.g., `setMatterBrightness` mapping via IPv6 bridging).
6. **State Loopback**:
   - Matter listener detects the state change on the physical device.
   - Server updates the `device_features` table in SQLite using `better-sqlite3` strictly synchronously.
   - Server broadcasts `DEVICE_STATE_CHANGED` via WebSocket targeted strictly to the authenticated user mapped in memory.
7. **UI Refresh**: The Dashboard's `websocket.ts` client receives the update and pushes changes to the Redux store seamlessly.

---

## ⚡ Execution Pathways & System Lifecycles

### Backend Entry Lifecycle (`src/server.js`)
The Hub implements a **Parallel Boot Sequence** ensuring max availability bypassing SDK limits:

1. **Phase A (Immediate Start)**: SQLite mounts explicitly. REST routing layers load on Port 5002 dynamically injecting global `readiness` rejections (`503 Service Unavailable` handling). WebSocket routing logic executes securely on standard payload configurations.
2. **Phase B (Background Hardware Bind)**: The core Matter Node stack initializes slowly probing known endpoints asynchronously in `matterController.js`.
3. **Phase C (Resolution)**: Once Matter fully aligns endpoints, the wait-locks attached globally via middle-ware are dropped allowing interactions smoothly without crashing UIs.

### Frontend Entry Lifecycle (`src/main.tsx`)
1. Instantiates core element wrappers attaching `React-Redux`.
2. Attempts token verification implicitly attaching `.ws` gateway handshakes on boot.
3. Maps `<App>` state using isolated route wrappers driven by utility CSS layouts.

---

## 🔌 Matter Device Ecosystem

The Hub officially targets specific hardware boundaries built dynamically over the custom ESP32 stack logic (`esp-firmware/*`).

| Device Type | Firmware Codebase | Matter Clusters Assigned |
| :--- | :--- | :--- |
| **Light** | `dimmable_light/` | `OnOff`, `LevelControl`, `ColorControl` |
| **Fan** | `fan/` | `OnOff` |
| **Switch** | `switch_copy/` | `OnOff` |

---

## 🛡️ Authentication & Security

- **JWT Strategy**: Short-lived access tokens and long-lived refresh tokens seamlessly mapped in `auth.service.js`.
- **WebSocket Auth**: The access token securely binds on the initial URL parameters bypassing cookie limits avoiding injection logic.
- **Privacy Enforcement**: `sendToUser` isolates websocket loops so parallel accounts don't leak hardware states.

---

## 🦾 Automation Architecture (Chronos Layer)

Decoupling hard timings explicitly relies on third part dependencies to inject intelligence:
- Utilizing `suncalc`, astronomical events are tied dynamically to local hub coordinates updated daily over the `node-cron` memory heap.
- Parallel schedule lists stack `schedules.device_id` traits parsing bulk outputs without causing `better-sqlite3` deadlocks.

---
*Generated Post Codebase Architecture Audit.*
