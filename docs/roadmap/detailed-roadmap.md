# Electromation Hub: Detailed Technical Roadmap

This document provides a high-fidelity breakdown of the development phases required to bring the Electromation Hub to full hardware parity and intelligence.

---

## Phase 2: Core Hub Expansion (Fans)
**Goal**: Finalize 100% functional parity for core devices and establish the "Visual Excellence" UI standard.
**Status**: 🏗️ Architectural Prep (Phase 1 wired; Phase 2 gaps identified)

### 🌀 2.1 Native Fan Control
- **Standardize Fan Speeds (Backend)**: 
  - Change `type: 'brightness'` to `type: 'speed'` in `device_features` templates.
  - Implement PWM scaling: Map backend value (0-100) to Matter `LevelControl` (0-254).
- **Dedicated Speed UI (Frontend)**:
  - Build `SpeedDial.tsx`: A circular dial optimized for discrete step control (Off, Low, Med, High, Max).
  - **Local Optimistic State**: Decouple local rendering state from Redux and sync only upon debounced completion.

---

## Phase 3: Hub Intelligence & Insights (Data Focus)
**Goal**: Transform the hub from a remote control to an intelligent home assistant by quantifying usage and providing energy insights.

### ⚡ 3.1 The Statistics Engine
- **Background Logging Service**:
  - Implement `logFeatureChange` middleware in the backend.
  - Record timestamp, device ID, feature, and delta in a persistent `device_logs` table.
- **Energy Estimation Algorithm**:
  - Calculate kWh = `(Device Wattage Preset * Time ON) / 1000`.
- **Interactive Analytics**:
  - Data viz library integration in dashboard.

### 🛡️ 3.2 Advanced Security Services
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

### ✨ 6.1 Premium Controls & Haptics
- **Color Picker Implementation**:
  - Build a high-fidelity interactive color wheel/swatch component for `Light.tsx`.
  - Wire to existing `ColorControl` Matter backend.
  - **Must Implement Debouncing**: Ensure a strict 50ms interval pulse-check interaction for high-frequency slider updates to avoid overwhelming the Matter network.
  - **Local Optimistic State**: Manage color selections locally and sync to Redux only upon debounced network transmission.
- **Haptic UI Components**:
  - Finalize `SpeedDial.tsx` and core hub toggles with premium micro-animations (Framer Motion).

## 🧪 Future Research & Intelligent Pairing
*Ideas currently under investigation for later implementation.*

### 🤖 Automatic Device Type Inference
- **Proposal**: Eliminate manual "Device Type" selection during pairing.
- **Mechanism**: Extract the `DeviceTypeId` (e.g., `0x0100` for Light, `0x002B` for Fan) directly from Matter hardware endpoints during commissioning.
- **Inference Mapping**: Use an internal lookup table to auto-provision the correct UI template based on the hardware's self-reported type.
- **Conflict Handling**: Implement a "Ranked Type" system to choose the best category for hybrid devices (e.g., choosing `light` if a complex hub reports both light and switch capabilities).
