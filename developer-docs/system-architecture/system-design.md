# Electromation Hub — Unified System Design

This document provides a comprehensive overview of the Electromation Hub architecture, bridging the React Dashboard frontend with the Node.js/Express Matter backend, fully audited for strict GSD alignment.

---

## 🏗️ High-Level Architecture

The Electromation Hub is a local-first, Matter-protocol focused smart home platform emphasizing 0 cloud dependencies. It consists of a **React SPA (Dashboard)** natively bound via WebSockets to a **Node.js/Express Server**.

```mermaid
erDiagram
    users ||--o{ sessions : "has"
    users ||--o{ rooms : "creates"
    users ||--o{ schedules : "manages"
    users ||--o{ notifications : "receives"
    rooms ||--o{ devices : "contains"
    devices ||--o{ device_features : "has"
    devices ||--o{ notifications : "triggers"
    schedules ||--o{ job_queue : "enqueues"
    devices ||--o{ schedules : "targeted by"

    users {
        string id PK
        string email UK
        string password_hash
        string role
    }
    rooms {
        string id PK
        string name
        string icon
    }
    devices {
        string id PK
        string matter_node_id
        string name
        string type
        int is_online
    }
    device_features {
        string id PK
        string device_id FK
        string type
        string current_value
        string matter_cluster
    }
    schedules {
        string id PK
        string type
        string actions "JSON"
    }
```

---

## ⚡ Data Flow: Action to Hardware

### Command Sequence (Matter Round-trip)
The following sequence illustrates how a user action on the Dashboard is translated into a physical hardware state change via the Matter bridge.

```mermaid
sequenceDiagram
    participant User
    participant Dashboard as React Dashboard
    participant API as Express API
    participant MS as MatterService (m-node)
    participant HW as ESP32 Hardware
    participant WS as WebSocket Gateway

    User->>Dashboard: Toggle Switch/Light
    Dashboard->>API: PATCH /devices/:id/features/:fid/value
    API->>MS: invokeClusterCommand(nodeId, cluster, value)
    MS->>HW: Matter message (IPv6/UDP)
    HW-->>MS: Command Response (Success)
    
    Note over MS,HW: Hardware reports new state back via attribute listener
    
    HW->>MS: Attribute Report (Value Changed)
    MS->>API: updateFeatureValue(deviceId, newVal)
    API->>WS: broadcast(DEVICE_STATE_CHANGED)
    WS-->>Dashboard: WebSocket Message
    Dashboard->>Dashboard: Update UI state (Redux)
```

---

## ⚡ Execution Pathways & System Lifecycles

### Backend Entry Lifecycle (`src/server.js`)
The Hub implements a **Parallel Boot Sequence** ensuring max availability bypassing SDK limits:

1. **Phase A (Immediate Start)**: SQLite mounts explicitly. REST routing layers load on Port 5002 dynamically injecting global `readiness` rejections (`503 Service Unavailable` handling). WebSocket routing logic executes securely on standard payload configurations.
2. **Phase B (Background Hardware Bind)**: The core Matter Node stack initializes slowly, probing known endpoints asynchronously through `src/matter/modules/*`.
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
