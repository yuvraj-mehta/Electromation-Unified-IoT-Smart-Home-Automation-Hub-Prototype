# ⚡ Electromation Dashboard

> A premium **React + TypeScript** smart home control dashboard — mobile-first, fully interactive, built to be wired to a real Matter/MQTT backend.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react) ![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript) ![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite) ![Redux](https://img.shields.io/badge/Redux_Toolkit-2.x-764ABC?logo=redux) ![TailwindCSS](https://img.shields.io/badge/Tailwind-3.x-38BDF8?logo=tailwindcss)

---

## 📱 Overview

Electromation is a smart home dashboard designed around a **mobile-first (max-width 480px) layout** with a dark blue brand header, animated device cards, and a persistent bottom navigation bar. It currently runs entirely on **mock Redux state** — no backend required to run locally.

It will connect to a **Matter/MQTT backend server** in a future phase for real-time device control.

---

## 🗂️ Project Structure

```
electromation-dashboard/
├── src/
│   ├── App.tsx                        # Root router & route tree
│   ├── main.tsx                       # React entry point
│   ├── index.css / App.css            # Global styles & utility classes
│   │
│   ├── store/
│   │   ├── store.ts                   # Redux store configuration
│   │   └── deviceSlice.ts             # All app state: devices, auth, MQTT
│   │
│   ├── layouts/
│   │   └── MainLayout.tsx             # Shell with <Outlet> + BottomNav
│   │
│   ├── components/
│   │   ├── BottomNav.tsx              # 4-tab animated bottom navigation
│   │   ├── Header.tsx                 # Reusable blue back-header for device pages
│   │   ├── DeviceCategories.tsx       # Horizontal device category strip
│   │   ├── BrightnessDial.tsx         # Circular drag-to-adjust dial (gesture-based)
│   │   └── PowerSwitchCard.tsx        # Power toggle card with animated switch
│   │
│   └── pages/
│       ├── Login.tsx                  # Login page (auth pill + social buttons)
│       ├── Signup.tsx                 # Signup page
│       ├── Home.tsx                   # Dashboard home (rooms + device cards grid)
│       ├── Notifications.tsx          # Notification feed
│       ├── Settings.tsx               # Settings main menu
│       │
│       ├── profile/                   # Profile flow (/profile/*) — "Hi, Yuvraj" header
│       │   ├── ProfileLayout.tsx      # Shared layout for all profile pages
│       │   ├── ProfileIndex.tsx       # Profile main menu (4 items + logout)
│       │   ├── ProfileDetails.tsx     # Edit name / email / phone
│       │   ├── SecondaryEmails.tsx    # Add/remove backup emails
│       │   ├── ChangePassword.tsx     # Password update form with validation
│       │   └── SecuritySettings.tsx  # 2FA + biometric toggles
│       │
│       ├── settings/                  # Settings sub-pages (/settings/*) — "Settings" header
│       │   ├── SettingsLayout.tsx     # Shared layout for settings sub-pages
│       │   ├── CloudSettings.tsx      # Cloud credentials + recording toggle
│       │   ├── SubscriptionSettings.tsx # Premium plan banner + renewal info
│       │   ├── DeviceSystem.tsx       # Cloud sync + access & sharing
│       │   └── NotificationHealth.tsx # Notification prefs + device health
│       │
│       ├── add/                       # Add workflow (/add/*)
│       │   ├── AddIndex.tsx           # Choose: add room or device
│       │   ├── AddDevice.tsx          # Add a new smart device
│       │   ├── RoomManager.tsx        # Manage rooms
│       │   └── AddRoom.tsx            # Create a new room
│       │
│       └── devices/                   # Device control pages (/device/:type)
│           ├── Light.tsx              # Light: brightness dial + scene modes
│           ├── Fan.tsx                # Fan: speed dial
│           ├── TV.tsx                 # Smart TV: power, volume slider, input source
│           ├── Router.tsx             # Wi-Fi Router: status, network info, connected devices
│           ├── Curtains.tsx           # Curtains: D-pad control + auto mode
│           ├── Lock.tsx               # Lock: lock/unlock + PIN management
│           ├── Sprinkler.tsx          # Sprinkler: manual + auto schedule
│           ├── CCTV.tsx               # CCTV: live view + recordings tab
│           ├── Switches.tsx           # Switches: per-switch toggle list
│           ├── Statistics.tsx         # Energy usage bar chart
│           └── DevicePlaceholder.tsx  # Fallback for unmapped device routes
```

---

## 🔀 Route Map

```
/                          → Home (room tabs + device grid)
/login                     → Login
/signup                    → Signup
/notifications             → Notification feed
/settings                  → Settings main menu
/settings/cloud            → Cloud Settings
/settings/subscription     → Subscription & Plans
/settings/device           → Device & System
/settings/notifications    → Notification & Health
/profile                   → Profile main menu  (accessed via avatar on Home)
/profile/details           → Edit personal info
/profile/emails            → Secondary email management
/profile/password          → Change password
/profile/security          → 2FA + Biometric settings
/add                       → Add New Room/Device choice
/add/device                → Add device flow
/add/room                  → Room manager
/add/room-new              → Create room form
/device/light              → Light control
/device/fan                → Fan control
/device/tv                 → Smart TV control
/device/router             → Wi-Fi Router status
/device/curtains           → Curtains control
/device/lock               → Smart Lock
/device/sprinkler          → Water Sprinkler
/device/cctv               → CCTV camera viewer
/device/switches           → Switch panel
/device/statistics         → Energy statistics chart
/device/:id                → Generic device placeholder
```

---

## 🧠 State Management

All state lives in a single Redux slice — `deviceSlice.ts`.

### `AppState` shape

```ts
{
  devices: Record<string, DeviceData>;  // keyed by device ID
  statistics: number[];                  // weekly energy usage points
  mqttConnected: boolean;
  isAuthenticated: boolean;
}
```

### Device IDs in store

| ID          | Description                                            |
| ----------- | ------------------------------------------------------ |
| `light`     | Light brightness (0–100)                               |
| `fan`       | Fan speed (0–100)                                      |
| `tv`        | Smart TV on/off                                        |
| `router`    | Wi-Fi Router on/off                                    |
| `curtains`  | Curtain position (0–100) + isAuto                      |
| `lock`      | Smart Lock — isLocked boolean                          |
| `sprinkler` | Water sprinkler — isManual, isAuto                     |
| `cctv`      | Camera — activeTab, isRecording                        |
| `switches`  | 6-child switch array with individual on/off + schedule |

### Key Actions

| Action                               | Effect                                                |
| ------------------------------------ | ----------------------------------------------------- |
| `togglePower(id)`                    | Flips `isOn` for any device                           |
| `setValue({ id, val })`              | Sets numeric value (brightness, speed, etc.)          |
| `setDeviceTrait({ id, trait, val })` | Sets any typed property on a device                   |
| `setAuthentication(bool)`            | Log in / log out                                      |
| `initiateMQTTSimulation()`           | Starts an interval to simulate live data fluctuations |

---

## 🎨 Design System

### Colors

| Token      | Value               | Used for                        |
| ---------- | ------------------- | ------------------------------- |
| Brand Blue | `#2e5bf0`           | Headers, buttons, active states |
| Background | `#EEF0F8`           | Page background                 |
| Surface    | `#ffffff`           | Cards, sheets                   |
| Input bg   | `#e6ebf4`           | Form inputs                     |
| Danger     | `#ef4444` / red-500 | Logout, destructive actions     |

### Custom Utility Classes (defined in `App.css`)

| Class                        | Effect                                         |
| ---------------------------- | ---------------------------------------------- |
| `.soft-shadow`               | Subtle box shadow for cards                    |
| `.hide-scrollbar`            | Hides scrollbar while keeping scroll behaviour |
| `.tap-highlight-transparent` | Disables mobile tap highlight flash            |
| `.custom-app-container`      | Max-width centering container                  |

### Typography

- Font: **system-ui / sans-serif** (default — to be replaced with Inter or Outfit via Google Fonts)
- Scale: 13px (captions) → 15px (body) → 18–28px (headings)

### Animation Library

- **Framer Motion** — used for card entrance animations, tab indicators, toggle spring physics, and AnimatePresence transitions

---

## 🚧 Known Issues & Technical Debt

> Hardcoded mock values (dates, device counts) are intentional placeholders pending backend integration.

### 🟢 Enhancements (backlog)

| #   | Enhancement                                                          |
| --- | -------------------------------------------------------------------- |
| 22  | BottomNav: add text labels under icons                               |
| 23  | Search bar on Home is non-functional — add client-side device filter |
| 24  | Notification "Mark all read" + trash buttons have no effect          |
| 25  | Statistics: fix `x` label, add monthly/yearly period selector        |
| 26  | Profile form data doesn't persist to Redux — resets on navigation    |
| 27  | No empty/error state for missing device IDs                          |
| 28  | Consolidate `App.css` utilities into documented `index.css`          |

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm

### Install & Run

```bash
# Clone the repo
git clone <repo-url>
cd home-automation-matter/electromation-dashboard

# Install dependencies
npm install

# Start development server
npm run dev
# → http://localhost:5173
```

### Build for Production

```bash
npm run build
npm run preview
```

### Lint

```bash
npm run lint
```

---

## 🔮 Roadmap

### Phase 1 — Dashboard UI (current)

- [x] Login / Signup screens
- [x] Home dashboard with room tabs + device grid
- [x] All 9 device control pages (Light, Fan, TV, Router, Curtains, Lock, Sprinkler, CCTV, Switches)
- [x] Statistics energy chart
- [x] Notifications page
- [x] Settings page with 4 sub-pages
- [x] Profile page with 4 sub-pages (decoupled from Settings)
- [x] Add Room / Add Device flow
- [x] All 🔴 pre-ship bugs fixed
- [x] All 🟡 inconsistencies resolved

### Phase 2 — Backend Integration

- [ ] Connect to Matter server via WebSocket/MQTT
- [ ] Replace mock Redux state with real device telemetry
- [ ] Authentication with real JWT tokens
- [ ] Persist profile/settings to backend

### Phase 3 — Advanced Features

- [ ] Push notifications
- [ ] Automation/scene builder
- [ ] Energy analytics with real historical data
- [ ] Multi-user / household member management

---

## 🛠️ Tech Stack

| Library                    | Version | Purpose                  |
| -------------------------- | ------- | ------------------------ |
| React                      | 19      | UI framework             |
| TypeScript                 | 5.9     | Type safety              |
| Vite                       | 8       | Build tool & dev server  |
| React Router DOM           | 7       | Client-side routing      |
| Redux Toolkit              | 2       | Global state management  |
| Framer Motion              | 12      | Animations & transitions |
| Tailwind CSS               | 3       | Utility-first styling    |
| Lucide React               | 1.7     | Icon library             |
| Chart.js + react-chartjs-2 | 4/5     | Statistics bar chart     |
| @use-gesture/react         | 10      | Drag gesture for dials   |

---

## 📄 License

Private — Electromations © 2026
