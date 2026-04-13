# Electromation Hub: Detailed Technical Roadmap

This document provides a high-fidelity breakdown of the development phases required to bring the Electromation Hub to full hardware parity and intelligence.

---

## Phase 2: Core Hub Expansion (Fans)
**Goal**: Finalize 100% functional parity for core devices and establish the "Visual Excellence" UI standard.
**Status**: ✅ COMPLETED

### 🌀 2.1 Native Fan Control & Interactive Dials
- **Standardize Fan Speeds (Backend)**: 
  - Change `type: 'brightness'` to `type: 'speed'` in `device_features` templates.
  - Implement PWM scaling: Map backend value (0-100) to Matter `LevelControl` (0-254).
- **Dedicated Speed & Brightness UI (Frontend)**:
  - **SpeedDial.tsx**: A circular dial optimized for discrete step control (Off, Low, Med, High, Max).
  - **ColorPickerCard.tsx**: High-fidelity interactive color wheel with local optimistic state.
  - **Atmospheric UI**: Standardized 500ms smooth light/fan transitions across the entire dashboard.
  - **Debouncing Layer**: Integrated 50ms pulse-check interaction for all high-frequency slider updates.

### 🛡️ Architectural Hardening Milestone (Ver. 2.5)
- **Parallel Boot Sequence**: Decoupled Matter initialization from Express startup for zero startup lag (503 readiness middleware).
- **Atomic Persistence**: Implemented explicit SQLite connection management and transaction-wrapped commissioning to prevent corruption.
- **Security & Privacy**: Masked security tokens in logs and implemented 10KB WebSocket payload caps to prevent DDoS/V8 freezes.
- **Sync on Delete**: Finalized real-time `DEVICE_DELETED` WebSocket broadcast.
- **Atomic Shutdown**: Implemented `process.on` handlers for graceful database closing and WebSocket pruning.

---

### ⚡ Phase 2.5 Hardware Integrity (Ver 2.5 Hardened)
- **🎨 Color Temperature (CCT)**: Support for Tunable White (2700K - 6500K) finalized in core logic.
- **🔌 Multi-Gang Realignment**: Support for multi-relay hardware (e.g. 2nd switch on a single node) implemented and verified.
- **🌀 Fan Performance**: Native PWM scaling and SpeedDial presets hardened.

## Phase 3: Time-Based Scheduled Automations
**Goal**: Give the Hub the ability to execute device commands automatically on a configurable schedule — without requiring sensors or cloud connectivity.
**Status**: ✅ COMPLETED

### ⏰ 3.0 Schedule-Driven Automation Engine
- **`schedules` DB Table**: Persists user-defined rules (device, feature, value, cron expression, days of week, time of day).
- **`node-cron` Scheduler (`automation.service.js`)**: Registers live cron jobs on boot from the DB; re-registers or destroys jobs on CRUD operations; stops cleanly on `SIGTERM/SIGINT`.
- **Automated Execution**: On fire, calls the existing `setFeatureValue()` service path → Matter command + DB update + `DEVICE_STATE_CHANGED` WebSocket broadcast (free, no new hardware code needed).
- **`SCHEDULE_FIRED` WebSocket Event**: Real-time `last_fired_at` update to connected dashboards.
- **Error Notifications**: If a Matter command fails, a `system` notification is automatically sent to the user.
- **REST API (`/api/v1/automations`)**: Full CRUD — create, list, update, toggle (pause/resume), delete.
- **Dashboard UI (`Automations.tsx`)**: Premium schedule cards with time display, day pills, action badge, live toggle, and a slide-up rule-builder drawer with context-aware value inputs (ON/OFF for power, speed presets for fans, slider for brightness, color picker for color).
- **Sidebar Navigation**: Clock icon linking to `/automations`.

---

## Phase 4: Energy Insights & Hub Intelligence
**Goal**: Transform the hub from a remote control to an intelligent home assistant.

### ⚡ 4.1 The Statistics Engine
- **Background Logging Service**:
  - Implement `logFeatureChange` middleware in the backend.
  - Record timestamp, device ID, feature, and delta in a persistent `device_logs` table.
- **Energy Estimation Algorithm**:
  - Calculate kWh = `(Device Wattage Preset * Time ON) / 1000`.
- **Interactive Analytics**:
  - Data viz library integration in dashboard.

### 🛡️ 4.2 Advanced Security Services
- **Hub-Level Pin Codes**:
  - Secondary auth layer for high-risk devices (Locks, Security Systems).
- **Two-Factor Authentication (2FA)**:
  - Implement TOTP-based login challenges for user accounts.
- **Activity Feed**:
  - Searchable history of every device change and login event.

---

## Phase 4: Hub Performance & Pro Operations
**Goal**: Finalize system-level management and harden the platform for production.

### ⚙️ 4.1 Pro Operations
- **System Maintenance**:
  - Database vacuuming, Matter backup/restore, and OTA update orchestration.
- **Performance Hardening**:
  - API rate limiting, WebSocket heartbeats, and database indexing optimizations.
- **Error Reliability**:
  - Implement API middleware that catches `setMatterX` failures (timeouts/offline) and broadcasts explicit notifications to the UI via `notification.service.js` instead of swallowing 500 errors.

---

## Phase 5: Extended Device Ecosystem (Consolidated)
**Goal**: Extend the core hub to support switches, perimeter security, home comfort hardware, and multimedia in one single final phase.

### 🔌 5.1 Advanced Switches & Multi-Gang Logic
- **Multi-Gang Switch Logic**: 
  - Support devices with multiple Application Endpoints in the commissioning flow.
  - **Backend DB Migration**: Add an `endpoint_number` column to the `device_features` schema.
  - **Backend Refactor**: Update `matterController.js` to target specific endpoints instead of returning the first matching cluster (`findClusterOnAnyEndpoint`).
  - **UI**: Dynamic grid of "Switch Tiles" nested within a single physical device card.

### 🔒 5.2 Locks, Shades & Multimedia
- **Matter Door Locks**: Move `Lock.tsx` from Mock Redux store to `deviceApiSlice` (Server-backed).
- **Curtains/Blinds**: Map `position` attribute to vertical lift or horizontal tilt.
- **Mechanism**: Support for "Go to Lift Value" commands (0-100%).
- **CCTV Integration**: Support for RTSP-to-WebRTC or HLS stream visualization.
- **WiFi Hub Management**: Manage SSIDs and list active clients via supported Router clusters.

---

## Phase 6: Visual Excellence & UI Polish
**Goal**: Elevate the user experience with high-fidelity components and interactive performance optimizations.

### ✨ 6.1 Premium Haptics & Visual Effects
- **Micro-Animations**:
  - Implement framer-motion based transitions for all page entries and exit.
- **Dynamic Icons**:
  - SVG components that reflect hardware state (e.g. spinning fan icon, glowing light).

---

## Phase 7: Precision Sensing & Environmental Intelligence
**Goal**: Integrate comprehensive environmental monitoring and establish the foundation for event-driven automation.

### 🌡️ 7.1 Environmental Monitoring (Climatic)
- **Temperature & Humidity**:
  - Implement full support for Matter `TemperatureMeasurement` and `RelativeHumidityMeasurement` clusters.
  - **Dashboard Cards**: Design high-density "Sensor Chips" for the Home view to show ambient conditions at a glance.
  - **Historical Graphs**: Integrate `Statistics.tsx` with sensor logs to visualize 24h temperature trends.
- **Atmospheric Pressure**: Support for `PressureMeasurement` for localized weather insights.

### 🏃 7.2 Safety & Occupancy Sensing
- **Occupancy & Motion**:
  - Support for Matter `OccupancySensing` (PIR/Ultrasonic/Microwave).
  - **Instant Notifications**: Trigger high-priority push notifications (via `notification.service.js`) when motion is detected in "Away Mode."
- **Contact Sensors (Doors/Windows)**:
  - Support for `BooleanState` cluster (Contact/No Contact).
  - Visualization: Real-time map view of open entry points in the home.

### 🍃 7.3 Air Quality & Health
- **CO2 and VOC Monitoring**: 
  - Support for `CarbonDioxideMeasurement` and `TotalVolatileOrganicCompounds` clusters.
  - **Alert Thresholds**: User-programmable yellow/red zones for unhealthy indoor environments.

### 🤖 7.4 Trigger Foundations
- **Event-Driven Hub**:
  - Create a "Rules Engine" core that evaluates sensor states to trigger device actions (e.g., "If Temperature > 28°C AND Room is Occupied -> Turn ON Fan").


## 🧪 Future Research & Intelligent Pairing
*Ideas currently under investigation for later implementation.*

### 🤖 Automatic Device Type Inference
- **Proposal**: Eliminate manual "Device Type" selection during pairing.
- **Mechanism**: Extract the `DeviceTypeId` (e.g., `0x0100` for Light, `0x002B` for Fan) directly from Matter hardware endpoints during commissioning.
- **Inference Mapping**: Use an internal lookup table to auto-provision the correct UI template based on the hardware's self-reported type.
- **Conflict Handling**: Implement a "Ranked Type" system to choose the best category for hybrid devices (e.g., choosing `light` if a complex hub reports both light and switch capabilities).
