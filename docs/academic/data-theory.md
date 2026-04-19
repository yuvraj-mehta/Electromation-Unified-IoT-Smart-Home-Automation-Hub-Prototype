# Data Theory: Matter Protocol & WebSocket Synchronization

This document addresses the theoretical framework and data-centric constraints of the Electromation Hub, serving as critical technical documentation for the **6-credit Minor Project** requirement.

---

## 1. Matter Cluster Mapping & Data Modeling
In the Electromation ecosystem, physical device capabilities are abstracted into **Clusters** and **Attributes**.

### The Hybrid Mapping Model
Unlike standard IoT hubs that treat devices as simple JSON objects, our system uses a **Synchronous Mirroring** pattern:

- **Entity Layer**: Devices are stored as primary keys in SQLite.
- **Trait Layer**: Features (OnOff, Brightness, Level) are rows in `device_features`, allowing for a dynamic, multi-cluster device definition.
- **Hardware Layer**: These features map directly to 16-bit Cluster IDs (e.g., `0x0006` for OnOff).

| Electromation Feature | Matter Cluster | Attribute ID | Data Type |
|:---|:---|:---|:---|
| Power | OnOff (0x0006) | 0x0000 | Boolean |
| Brightness | LevelControl (0x0008) | 0x0000 | uint8 |
| Color (Hue) | ColorControl (0x0300) | 0x0000 | uint8 |

---

## 2. Synchronization & Latency Theory
A primary challenge in local-first smart homes is ensuring the "State Paradox" is resolved: **The UI must reflect hardware state even if that change originated elsewhere (e.g., a physical button).**

### The Live-Sync Loop
We utilize a **Bi-directional Gateway** implemented via the following pipeline:

1. **Matter Subscribe**: The Hub backend maintains active subscriptions to all commissioned device attributes.
2. **Synchronous Write**: Attribute reports trigger a `better-sqlite3` update immediately to prevent stale reads during concurrent API requests.
3. **Atomic Broadcast**: Upon DB commit, the `WebSocketGateway` iterates through active socket descriptors, filtering by `userId` to ensure data privacy.

### Latency Budget (Theoretical)
| Stage | Tech | Latency (ms) |
|:---|:---|:---|
| Network Transport | IPv6 over Thread/WiFi | 10–50ms |
| Matter Processing | matter.js SDK | 5–20ms |
| Persistence | better-sqlite3 | <2ms |
| WebSocket Push | Native Node.js WS | <5ms |
| Frame Render | Framer Motion (60fps) | 16ms |
| **Total Round-trip** | | **~38–93ms** |

---

## 3. SQLite Concurrency (WAL Mode)
To support simultaneous automation triggers (node-cron) and user interactions, we operate SQLite in **WAL (Write-Ahead Logging)** mode. This allows:
- **Reader non-blocking**: Dashboard "GET" requests do not block "PATCH" command persistence.
- **Checkpointing**: The system periodically merges changes into the main database file without interrupting the hardware loop.

---
**Academic Reference**: Prepared for NIT Patna Minor Project Evaluation.
