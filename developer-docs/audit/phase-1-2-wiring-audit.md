# Application Wiring Audit: Phase 1 & 2 Baseline

This audit provides a comprehensive breakdown of the integration state between the React Dashboard and the Hardened Node.js Server. It reflects the completion of all **Phase 2** goals.

## 📊 Summary of Phase 1 & 2 Integration

| Category | Status | Count | Notes |
| :--- | :--- | :--- | :--- |
| **Fully Wired** | ✅ Green | 12 | Platform, Auth, Lights, Fans, Switches, Notifications, Automations. |
| **Active Polish** | 🟠 Orange | 0 | - |
| **Future Phases** | 🔴 Red | 3 | Energy Insights (Ph 4), Locks (Ph 5+), Security (Ph 5+). |

---

## 🏗️ Detailed Wiring Breakdown (Phase 1 & 2 Baseline)

### 1. Core Platform & Navigation
| Page/Component | Status | Backend Endpoint(s) | Notes |
| :--- | :--- | :--- | :--- |
| **Auth (Login/Signup)** | ✅ Wired | `/api/v1/auth/*` | Fully functional with JWT token persistence. |
| **Home Page (Listings)** | ✅ Wired | `/api/v1/devices`, `/api/v1/rooms` | Dynamically fetches rooms and devices. |
| **Room Filtering** | ✅ Wired | `/api/v1/rooms` | Filtering on Home page is connected to DB IDs. |
| **Add Device Flow** | ✅ Wired | `/api/v1/matter/commission` | Real-time Matter commissioning is functional. |
| **User Profile / Pass** | ✅ Wired | `/api/v1/me/*` | Account management is fully server-backed. |

### 2. Notifications System
| Feature | Status | Backend Service | Notes |
| :--- | :--- | :--- | :--- |
| **Persistent Alerts** | ✅ Wired | `notification.service.js` | Full SQLite storage + endpoint metadata. |
| **Real-time Push** | ✅ Wired | `gateway.js` | Targeted WebSocket Delivery (`sendToUser`). |
| **Optimistic Actions** | ✅ Wired | `notificationSlice.ts` | Instant-feeling read/delete interactions. |

### 3. Device Controls (Phase 1 & 2 Baseline)
| Feature | Status | Hardware Cluster | Notes |
| :--- | :--- | :--- | :--- |
| **Power (Toggle)** | ✅ Wired | `OnOff` | Mapped across all light types. |
| **Discovery Deadlock** | ✅ Patched | `getNodeSupportedClusters` | Recovery loop implemented in `initMatter`. |
| **WS Relay Safety** | ✅ Wired | `gateway.js` | Heartbeat & `isAlive` tracking active. |
| **Fan Sync Gap** | ✅ Wired | `device.service.js` | Turning OFF now syncs speed back to 0. |

### 4. Automation Engine (Phase 3 Baseline)
| Feature | Status | Backend Service | Notes |
| :--- | :--- | :--- | :--- |
| **Schedule CRUD** | ✅ Wired | `automation.service.js` | Full create / update / toggle / delete. |
| **Cron Execution** | ✅ Wired | `node-cron` + `setFeatureValue()` | Fires Matter commands on schedule tick. |
| **WS Broadcast** | ✅ Wired | `gateway.js` | `SCHEDULE_FIRED` event updates `last_fired_at` live. |
| **Error Alerts** | ✅ Wired | `notification.service.js` | Failed executions generate `system` notifications. |
| **Dashboard UI** | ✅ Wired | `Automations.tsx` + `automationSlice.ts` | Cards, toggle, delete, rule-builder drawer. |
