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

## Phase 4: Core Sensor Integration

**Goal**: Introduce real-world environmental feedback into the hub by supporting initial core sensor hardware.
**Status**: ✅ COMPLETED

### 🌡️ 4.1 Temperature & Humidity

- **Implementation**: Full backend and frontend support for Matter `TemperatureMeasurement` and `RelativeHumidityMeasurement` clusters.
- **UI Integration**: Read-only environmental badges on device cards.

### 🏃 4.2 Motion Sensing

- **Implementation**: Support for Matter `OccupancySensing` (PIR/Motion) clusters.
- **UI Integration**: Dedicated PIR sensor device page with explicit `Occupied/Clear` occupancy state indicators and aligned dashboard card labels.

---

## Phase 5: Settings & Notification System

**Goal**: Finalize the core application settings menu and persistent alerting system for the local-first hub.
**Status**: ⬜ Not Started

### ⚙️ 5.1 Local Application Settings

- **Implementation**: Complete all device, profile, and system settings pages (`Settings.tsx`, `profile/*`).
- **Scope**: Complete local account/profile/device/system settings. External backup, migration, and subscription flows are separate future work and should not be started until the local data model is stable.

### 🔔 5.2 Notification Engine Completion

- **Implementation**: Finalize the persistent alerting system.
- **UI Integration**: Complete the `Notifications.tsx` history view and unread badging system.

---

## Phase 6: Statistics Implementation

**Goal**: Provide historical data visualization for device usages and sensor readings.
**Status**: ⬜ Not Started

### 📊 6.1 Historical Data & Metrics

- **Backend Logging**: Implement time-series storage for state changes and sensor readings.
- **Frontend Dashboard**: Complete the `Statistics.tsx` page with interactive charts (e.g., 24h temperature trends, daily power-on durations).

---

## Phase 7: Extended Device & Sensor Ecosystem

**Goal**: Complete the smart home footprint by adding all remaining device types and advanced sensors.
**Status**: ⬜ Not Started

### 🔌 7.1 Complex Hardware Support

- **Advanced Devices**: Support for Multi-Gang Switches, Matter Door Locks, and Window Coverings (Curtains/Blinds).
- **Advanced Sensors**: Support for Contact Sensors (Doors/Windows), Atmospheric Pressure, and Air Quality (CO2/VOC) monitoring.
- **Final Automation**: Event-driven Trigger Foundations bridging Phase 4 sensors to Phase 2 devices.

---

## 🧪 Future Research & Intelligent Pairing

_Ideas currently under investigation for later implementation._

### 🤖 Automatic Device Type Inference

- **Proposal**: Eliminate manual "Device Type" selection during pairing.
- **Mechanism**: Extract the `DeviceTypeId` (e.g., `0x0100` for Light, `0x002B` for Fan) directly from Matter hardware endpoints during commissioning.
- **Inference Mapping**: Use an internal lookup table to auto-provision the correct UI template based on the hardware's self-reported type.
