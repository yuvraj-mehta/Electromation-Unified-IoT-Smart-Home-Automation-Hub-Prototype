# Electromation Hub — Unified System Design

This document provides a comprehensive overview of the Electromation Hub architecture, bridging the React Dashboard frontend with the Node.js/Express Matter backend.

---

## 🏗️ High-Level Architecture

The Electromation Hub is a local-first, Matter-protocol focused smart home platform. It consists of a **React SPA (Dashboard)** and a **Node.js/Express Server**.

```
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
│  │  SQLite (better-sqlite3)   │   DuckDB (Future Analytics)      │ │
│  └────────────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────┘
```

---

## 🔌 Data Flow: Action to Hardware

1. **User Action**: A user interacts with a UI component (e.g., `BrightnessDial` in `Light.tsx`).
2. **Frontend Dispatch**: A Redux thunk (`deviceApiSlice.ts`) triggers an API call.
3. **HTTP Command**: `PATCH /api/v1/devices/:id/features/:fid/value`.
4. **Backend Processing**: `device.service.js` looks up the `matter_node_id` and the target `matter_cluster`.
5. **Matter Command**: The hub calls the corresponding Matter SDK function (e.g., `setMatterBrightness`).
6. **State Loopback**:
   - Matter listener detects the state change on the physical device.
   - Server updates the `device_features` table in SQLite.
   - Server broadcasts `DEVICE_STATE_CHANGED` via WebSocket.
7. **UI Refresh**: The Dashboard's `websocket.ts` client receives the update and updates the Redux store, causing a reactive UI update.

---

## ⚡ Hardened Boot Lifecycle

The Electromation Hub implements a **Parallel Boot Sequence** to maximize availability:

1. **Phase A (Immediate)**: The Express server and WebSocket gateway start instantly. 
2. **Phase B (Background)**: The Matter SDK stack initializes (`initMatter`).
3. **Readiness Middleware**: Any API requests to device-control endpoints during Phase B receive a `503 Service Unavailable` with a `Retry-After` header. This ensures the UI can show a "Hub is starting..." state rather than appearing broken.

---

## 🔌 Matter Device Ecosystem (Primary)

The Electromation Hub currently provides first-class support for the following Matter device types. These are fully tested and integrated with the dashboard's circular control systems.

| Device Type | Features (Traits) | Matter Cluster | Dashboard UI |
| :--- | :--- | :--- | :--- |
| **Light** | `power`, `brightness`, `color` | `OnOff`, `LevelControl`, `ColorControl` | `BrightnessDial` |
| **Fan** | `power`, `speed` | `OnOff`, `LevelControl` (Mapped) | `SpeedDial` |

---

## ⚡ Hardware Abstraction & Protocol Mapping

The Hub provides a compatibility layer that maps generic Matter clusters to specialized UI components based on the logical type of the device:

- **Fan Speed Mapping**: If a device is categorized as a `Fan`, the Hub maps the `LevelControl` cluster (common in simple PWM fans) to the **SpeedDial** component rather than a generic slider. 
- **Discrete Presets**: The backend scales Matter's 0-254 range into the discrete steps (Low, Med, High) required by the `SpeedDial` UI.
- **Hardware Limitations**: Some example firmware (e.g., `dimmable_light`) may only support a subset of clusters (OnOff/Level) even if the Hub is wired for higher-order features like RGB color. In these cases, the Hub remains ready but the hardware will not react to unsupported trait commands.

---

## 💾 The "Feature" Model (Hardware Abstraction)

Rather than flat device objects, Electromation uses a **Trait-Based Model**. A physical device in the `devices` table is linked to multiple entries in the `device_features` table.

---

## 🛡️ Extended Hardware Support (Future/Legacy)

The following integrations are part of the extended roadmap and may be moved to the primary ecosystem as hardware availability increases.

| Device Type | Features (Traits) | Matter Cluster | Status |
| :--- | :--- | :--- | :--- |
| **Switch** | `power` | `OnOff` | Roadmap (Ph 5) |
| **Lock** | `locked` | `DoorLock` | Roadmap (Ph 5) |
| **Curtain** | `position` | `WindowCovering` | Roadmap (Ph 5) |

---

## 🛡️ Authentication & Security

- **JWT Strategy**: Short-lived (15 min) access tokens and long-lived (365 day) refresh tokens.
- **WebSocket Auth**: The access token is passed as a query parameter during the initial handshake.
- **Privacy**: The WebSocket gateway uses `sendToUser` to ensure notifications and account-specific events are never broadcast globally to other sessions.

---

## 🛡️ Platform Hardening (Ver 2.5)

- **Atomic Shutdown**: Implemented `SIGINT`/`SIGTERM` handlers to gracefully close SQLite connections and prune high-frequency WebSocket buffers, preventing WAL-page corruption.
- **Log Masking**: Custom Morgan sanitizers redact sensitive `?token=...` values from query strings in console logs.
- **WebSocket Guardrails**:
  - **Payload Capping**: Max 10KB to prevent event-loop freezing.
  - **Proactive Heartbeat**: Server-initiated pings every 30s to detect and prune "Zombie" clients.
- **Notification Retention**: Automated background pruning limits alert history to the **latest 200 notifications** per user.

---

## 📂 Project Structure (Unified)

### [electromation-server/](file:///Users/yuvrajmehta/Desktop/home-automation-matter/electromation-server/)
- **`src/services/`**: Core logic for devices, authentication, and notifications.
- **`src/matter/`**: The embedded Matter SDK controller and device registry.
- **`src/db/`**: SQLite schema migrations and base creation scripts.
- **`src/websocket/`**: Gateway management and targeted event delivery.

### [electromation-dashboard/](file:///Users/yuvrajmehta/Desktop/home-automation-matter/electromation-dashboard/)
- **`src/api/`**: Unified HTTP and WebSocket clients.
- **`src/store/`**: Redux Toolkit slices (Auth, DeviceApi, Rooms, Notifications).
- **`src/pages/`**: High-fidelity, device-matched control interfaces.
- **`src/components/`**: Modularized UI (Dials, Pickers, Toggles).
