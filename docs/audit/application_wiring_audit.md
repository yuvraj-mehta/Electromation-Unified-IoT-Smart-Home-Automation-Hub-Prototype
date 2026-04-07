# Application Wiring Audit: Dashboard vs. Server

This audit provides a comprehensive breakdown of the integration state between the React Dashboard (`electromation-dashboard`) and the Node.js Server (`electromation-server`).

## 📊 Summary of Integration State

| Category | Status | Count | Notes |
| :--- | :--- | :--- | :--- |
| **Fully Wired** | ✅ Green | 6 | Core CRUD, Matter Controls, and User Settings. |
| **Partially Wired** | 🟠 Orange | 1 | APIs exist but UI is using local mocks. |
| **Missing Backend** | 🔴 Red | 6 | Pure UI mocks with no server-side routes. |

---

## 🏗️ Detailed Wiring Breakdown

### 1. Core Platform & Navigation
| Page/Component | Status | Backend Endpoint(s) | Notes |
| :--- | :--- | :--- | :--- |
| **Auth (Login/Signup)** | ✅ Wired | `/api/v1/auth/*` | Fully functional with JWT token persistence. |
| **Home Page (Listings)** | ✅ Wired | `/api/v1/devices`, `/api/v1/rooms` | Dynamically fetches rooms and devices. |
| **Room Filtering** | ✅ Wired | `/api/v1/rooms` | Filtering on Home page is connected to DB IDs. |
| **Add Device Flow** | ✅ Wired | `/api/v1/matter/commission` | Real-time Matter commissioning is functional. |

### 2. Device Controls (Matter)
| Feature | Status | Backend Service | Notes |
| :--- | :--- | :--- | :--- |
| **On/Off Toggle** | ✅ Wired | `device.service.js` | Proxies command to `matterController`. |
| **Brightness Dial** | ✅ Wired | `matterController.js` | Wired to `LevelControl` cluster with debouncing. |
| **Color Picker** | ✅ Wired | `matterController.js` | Wired to `ColorControl` cluster. |
| **Non-Light Types** | 🟠 Partial | `device.service.js` | Fans/Switches have templates but lack UI specifics beyond light presets. |

### 3. User & Settings (The "Gaps")
| Page | Status | Backend Status | UI State |
| :--- | :--- | :--- | :--- |
| **Profile Details** | ✅ Wired | `/me` (Functional) | **Wired**: Connected via `updateProfileThunk`. |
| **Change Password** | ✅ Wired | `/me/password` (Functional) | **Wired**: Connected via `updatePasswordThunk`. |
| **Notifications** | 🔴 Mocked | **None** | Needs table + routes. |
| **Statistics** | 🔴 Mocked | **None** | Needs usage logging. |
| **Security Settings** | 🔴 Mocked | **None** | Pure visual placeholders. |
