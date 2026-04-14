# 01. Project Overview — What is Electromation?

## The One-Line Summary
Electromation is a **local-first smart home hub** — a web dashboard + server + ESP32 firmware that lets you control smart devices (lights, fans) on your home network using the **Matter protocol**, with no cloud required.

---

## The Three Components

```
┌─────────────────────────────────────────────────────────────────┐
│                    YOUR LOCAL NETWORK (Wi-Fi)                   │
│                                                                 │
│  ┌──────────────────┐   REST + WebSocket   ┌─────────────────┐ │
│  │   DASHBOARD      │ ◄──────────────────► │    SERVER       │ │
│  │  (React/Vite)    │     Port 5002         │  (Node.js/      │ │
│  │  Port 5173       │                       │   Express)      │ │
│  └──────────────────┘                       └────────┬────────┘ │
│         browser                                      │          │
│                                             Matter-over-IP      │
│                                             (Wi-Fi + BLE)       │
│                                                      │          │
│                              ┌───────────────────────┤          │
│                              │                       │          │
│                    ┌─────────▼──────┐     ┌──────────▼───────┐ │
│                    │  ESP32 Light   │     │   ESP32 Fan      │ │
│                    │  (dimmable)    │     │  (speed ctrl)    │ │
│                    └────────────────┘     └──────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### 1. `electromation-dashboard` — The UI
- A **React 18 + TypeScript** Single Page Application (SPA)
- Built with **Vite** (fast dev server), **Redux Toolkit** (state management), **Framer Motion** (animations)
- Connects to the server via **HTTP REST** (for actions) and **WebSocket** (for real-time updates)
- Runs in any browser at `http://localhost:5173` in dev mode

### 2. `electromation-server` — The Hub Brain
- A **Node.js + Express** server running on port **5002**
- Embeds the **matter.js SDK** — the software that speaks the Matter protocol to ESP32 devices
- Stores all data in a **SQLite** database (`data/electromation.db`)
- Acts as the **WebSocket hub** — broadcasts device state changes to all connected dashboards
- Handles **JWT authentication** (login, token refresh, per-user session isolation)

### 3. `esp-firmware` — The Hardware
- **ESP-IDF** firmware for two types of ESP32 devices:
  - `dimmable_light` — controls an LED or RGB light (power, brightness, color)
  - `fan` — controls a fan (power, speed: Low/Med/High)
- Once flashed, the ESP32 advertises itself via **Bluetooth Low Energy (BLE)**
- The server commissions it (pairs with it) and then controls it over **Wi-Fi**

---

## The Matter Protocol — What You Need to Know

**Matter** is an open standard (like USB but for smart devices) that lets devices from any brand talk to each other over a local Wi-Fi network.

Key concepts used in this project:

| Concept | What it means in Electromation |
|:--------|:-------------------------------|
| **Cluster** | A capability on a device, e.g., `OnOff`, `LevelControl`, `ColorControl`, `FanControl` |
| **Endpoint** | A logical "sub-device" on a single physical device (we use endpoint 1) |
| **Node ID** | A unique ID assigned to each physical device after commissioning |
| **Commissioning** | The one-time pairing process using BLE + a pairing code |
| **PASE/CASE** | Cryptographic handshake used during commissioning (automatic, handled by matter.js) |

---

## The Feature Model — How We Abstract Devices

Instead of exposing raw Matter clusters to the UI, we use a **Feature Model**:

```
Physical ESP32                    Database                     Dashboard
─────────────                     ────────                     ─────────
OnOff cluster           →    device_features.type='power'  →  PowerSwitchCard
LevelControl cluster    →    device_features.type='brightness'→ BrightnessDial
ColorControl cluster    →    device_features.type='color'   →  ColorPickerCard
FanControl cluster      →    device_features.type='speed'   →  SpeedDial
```

The UI only ever reads and writes **feature values**. The server translates those writes into the correct Matter cluster command. This means adding a new device type never requires changing the UI.

---

## Key Design Decisions (and Why)

| Decision | Reason |
|:---------|:-------|
| **Local-only, no cloud** | Privacy, zero latency, works even without internet |
| **Matter protocol** | Open standard — works with any Matter-certified hardware |
| **SQLite (not Postgres/MongoDB)** | Runs anywhere (no DB server needed), perfect for a Pi or laptop |
| **JWT with 15-min expiry** | Mitigates stolen token risk (as found in research paper 08) |
| **Parallel boot (Phase A/B)** | API is available immediately; Matter SDK loads in background. No blocking. |
| **WebSocket for updates** | Low latency real-time push — no polling needed |
| **Optimistic UI updates** | Dashboard shows change instantly (<50ms), corrects from WS confirmation |

---

## What's Working Right Now

- ✅ User registration & login
- ✅ JWT authentication (access + refresh tokens)
- ✅ Matter Light commissioning via BLE
- ✅ Matter Fan commissioning via BLE
- ✅ Power toggle, brightness (0-100%), color (HSL), fan speed (Low/Med/High)
- ✅ Real-time state sync via WebSocket
- ✅ Room management
- ✅ Notification history
- ✅ Profile management (name, avatar, password)
- ✅ Graceful server shutdown (no data loss)

## What's NOT Done Yet (Future Scope)

- ⬜ Mobile app
- ⬜ Automation rules ("turn on fan if temp > 28°C")
- ⬜ Energy monitoring
- ⬜ DoorLock / Thermostat / WindowCovering device types
- ⬜ Zigbee bridge for legacy devices
