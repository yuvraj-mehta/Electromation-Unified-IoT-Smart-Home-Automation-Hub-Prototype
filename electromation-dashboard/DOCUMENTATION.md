# Electromation Dashboard — Complete Technical Documentation

> **Project path:** `electromation-dashboard/`  
> **Version:** 0.0.0 (pre-release)  
> **Last updated:** 2026-04-01

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [Project Structure](#3-project-structure)
4. [Entry Points](#4-entry-points)
5. [Design System (CSS)](#5-design-system-css)
6. [Redux State Management](#6-redux-state-management)
7. [Routing Architecture](#7-routing-architecture)
8. [Layouts](#8-layouts)
9. [Shared Components](#9-shared-components)
10. [Pages — Authentication](#10-pages--authentication)
11. [Pages — Dashboard Core](#11-pages--dashboard-core)
12. [Pages — Devices](#12-pages--devices)
13. [Pages — Settings](#13-pages--settings)
14. [Pages — Profile](#14-pages--profile)
15. [Pages — Add Workflows](#15-pages--add-workflows)
16. [Pages — Utilities](#16-pages--utilities)
17. [Animation Strategy](#17-animation-strategy)
18. [Responsive Strategy](#18-responsive-strategy)
19. [Data Flow Diagrams](#19-data-flow-diagrams)
20. [Mock Data Reference](#20-mock-data-reference)
21. [Known Limitations & Future Work](#21-known-limitations--future-work)

---

## 1. Project Overview

**Electromation Dashboard** is a fully client-side, single-page React application that serves as the management dashboard for a smart home system. It allows a user ("David Johnson") to:

- View and control all smart home devices, organized by room
- Receive and manage notifications (motion alerts, firmware updates, energy alerts, etc.)
- Monitor energy statistics with live-fluctuating bar charts
- Configure cloud, subscription, device system, and security settings
- Manage their profile (personal info, secondary emails, password, 2FA, biometric)
- Add new rooms and pair new devices (4-step wizard)
- Authenticate via a hardcoded test user with persistent session (localStorage)

The app is **UI-complete and frontend-only**. No real backend or MQTT broker is contacted; all device state is managed in Redux and simulated with a `setInterval` ticker.

---

## 2. Technology Stack

| Category | Library / Tool | Version |
|---|---|---|
| UI Framework | React | ^19.2.4 |
| Build Tool | Vite | ^8.0.1 |
| Language | TypeScript | ~5.9.3 |
| Styling | TailwindCSS | ^3.4.19 |
| State Management | Redux Toolkit | ^2.11.2 |
| React-Redux binding | react-redux | ^9.2.0 |
| Routing | react-router-dom | ^7.13.2 |
| Animation | framer-motion | ^12.38.0 |
| Gesture handling | @use-gesture/react | ^10.3.1 |
| Charts | chart.js + react-chartjs-2 | ^4.5.1 / ^5.3.1 |
| Icon library | lucide-react | ^1.7.0 |
| PostCSS / Autoprefixer | postcss + autoprefixer | ^8.5.8 / ^10.4.27 |
| Linting | eslint + typescript-eslint | ^9.39.4 / ^8.57.0 |

### Build Scripts

```json
"dev":     "vite"           // dev server with HMR
"build":   "tsc -b && vite build"  // type-check then bundle
"lint":    "eslint ."
"preview": "vite preview"
```

### Vite Config
Minimal — only the `@vitejs/plugin-react` plugin is registered.

### tsconfig
Two configs: `tsconfig.json` (references `tsconfig.app.json` and `tsconfig.node.json`).  
Strict mode enabled via `tsconfig.app.json`.

---

## 3. Project Structure

```
electromation-dashboard/
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── eslint.config.js
├── public/
│   └── favicon.svg
└── src/
    ├── main.tsx                     ← App bootstrap
    ├── App.tsx                      ← Route declarations, auth guard
    ├── index.css                    ← Design tokens + Tailwind layers
    ├── assets/                      ← (static assets)
    ├── store/
    │   ├── store.ts                 ← Redux configureStore
    │   └── deviceSlice.ts           ← Single slice: devices, notifications, auth, stats
    ├── layouts/
    │   └── MainLayout.tsx           ← Sidebar + Outlet + BottomNav shell
    ├── components/
    │   ├── BottomNav.tsx            ← Mobile fixed bottom navigation
    │   ├── Sidebar.tsx              ← Desktop fixed left sidebar
    │   ├── PageHeader.tsx           ← Shared blue header strip (back btn + title)
    │   ├── Header.tsx               ← Thin wrapper around PageHeader
    │   ├── BrightnessDial.tsx       ← SVG arc dial for brightness/speed
    │   └── PowerSwitchCard.tsx      ← ON/OFF toggle card
    └── pages/
        ├── Login.tsx
        ├── Signup.tsx
        ├── Home.tsx
        ├── Notifications.tsx
        ├── Settings.tsx
        ├── NotFound.tsx
        ├── devices/
        │   ├── DeviceRouter.tsx     ← Dispatches to correct device UI by type
        │   ├── DevicePlaceholder.tsx
        │   ├── Light.tsx
        │   ├── Fan.tsx
        │   ├── TV.tsx
        │   ├── Router.tsx
        │   ├── Curtains.tsx
        │   ├── Lock.tsx
        │   ├── Sprinkler.tsx
        │   ├── CCTV.tsx
        │   ├── Switches.tsx
        │   └── Statistics.tsx
        ├── settings/
        │   ├── SettingsLayout.tsx
        │   ├── ProfileDetails.tsx
        │   ├── SecondaryEmails.tsx
        │   ├── ChangePassword.tsx
        │   ├── SecuritySettings.tsx
        │   ├── CloudSettings.tsx
        │   ├── SubscriptionSettings.tsx
        │   ├── DeviceSystem.tsx
        │   └── NotificationHealth.tsx
        ├── profile/
        │   ├── ProfileLayout.tsx
        │   ├── ProfileIndex.tsx
        │   ├── ProfileDetails.tsx
        │   ├── SecondaryEmails.tsx
        │   ├── ChangePassword.tsx
        │   └── SecuritySettings.tsx
        └── add/
            ├── AddIndex.tsx
            ├── AddDevice.tsx
            ├── RoomManager.tsx
            └── AddRoom.tsx
```

---

## 4. Entry Points

### `index.html`
Standard Vite SPA shell. Sets `lang="en"`, links `favicon.svg`, mounts `<div id="root">`, and loads `src/main.tsx` as an ES module.

### `src/main.tsx`
```
ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
)
```
- Wraps the entire tree in Redux `Provider` with the single global `store`.
- Imports `index.css` (Tailwind + design tokens).
- React StrictMode is **on** (double-invocation in dev).

### `src/App.tsx`
- Holds **all route declarations** inside `<BrowserRouter>`.
- On mount, dispatches `initiateMQTTSimulation()` — starts the statistics fluctuation interval.
- Reads `state.app.isAuthenticated` to decide whether to show auth routes or redirect to dashboard.

---

## 5. Design System (CSS)

File: `src/index.css`

### Tailwind Layers Used
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### CSS Custom Properties (`:root`)

| Token | Value | Purpose |
|---|---|---|
| `--brand` | `#2e5bf0` | Primary brand blue used everywhere |
| `--fs-page-title` | `1.1875rem` (19px) | Blue header strip title |
| `--fs-section` | `1.125rem` (18px) | Section headings |
| `--fs-item-title` | `0.9375rem` (15px) | List/card item primary labels |
| `--fs-item-sub` | `0.8125rem` (13px) | List/card subtitles |
| `--fs-badge` | `0.6875rem` (11px) | Category pills, timestamps |
| `--sz-icon-bubble` | `2.75rem` (44px) | Coloured icon circle diameter |
| `--sz-header-btn` | `2.5rem` (40px) | Back/action button in blue header |

> **Design rule:** All sizes use **rem**, never `vw` or `clamp`. This ensures identical layouts across all pages.

### Component Classes (`@layer components`)

| Class | Description |
|---|---|
| `.app-page-title` | White, 600 weight, 19px, used in `PageHeader` h1 |
| `.app-section-title` | Gray-900, 600 weight, 18px, card section headings |
| `.app-item-title` | Gray-900, 600 weight, 15px, list/card item titles |
| `.app-item-subtitle` | Gray-400, 500 weight, 13px, secondary text |
| `.app-icon-bubble` | 44×44px circle, flex center, shrink-0 — coloured icon container |
| `.app-header-icon-btn` | 40×40px circle, white/20 bg, used for back+action btns in blue header |
| `.app-card` | white bg, 24px radius, `soft-shadow`, 20px padding |
| `.app-pill-active` | Blue filled pill (active filter state) |
| `.app-pill` | White pill with soft shadow (inactive filter state) |

### Utility Classes (`@layer utilities`)

| Class | CSS |
|---|---|
| `.soft-shadow` | `box-shadow: 0px 4px 24px rgba(0,0,0,0.06)` |
| `.hide-scrollbar` | Hides scrollbar on all browsers |
| `.tap-highlight-transparent` | `-webkit-tap-highlight-color: transparent` |

### Global Body
```css
body { @apply bg-[#EEF0F8] min-h-screen text-gray-900 overflow-x-hidden; }
```
Background color `#EEF0F8` (light blue-grey) is the page background used throughout.

---

## 6. Redux State Management

### Store (`src/store/store.ts`)
```
configureStore({ reducer: { app: appReducer } })
```
- Single reducer slice keyed as `app`.
- Exports `RootState` and `AppDispatch` types.

### State Shape (`AppState`)

```typescript
interface AppState {
  devices: Record<string, DeviceData>;   // keyed by device ID string
  notifications: NotificationItem[];
  statistics: number[];                  // 8-element array, 0–100
  mqttConnected: boolean;
  isAuthenticated: boolean;             // persisted to localStorage
}
```

### `DeviceData` Interface

```typescript
interface DeviceData {
  id: string;
  type: 'light' | 'fan' | 'tv' | 'router' | 'curtains' |
        'lock' | 'sprinkler' | 'cctv' | 'switches';
  name: string;
  room: string;
  brand: string;
  isOn: boolean;
  value: number;          // brightness%, speed%, volume%, open%, etc.
  isAuto?: boolean;       // curtains: auto mode, sprinkler: scheduled watering
  isLocked?: boolean;     // lock only
  activeTab?: 'live' | 'recordings';  // cctv only
  isRecording?: boolean;  // cctv only
  isManual?: boolean;     // sprinkler only
  children?: {            // switches only — individual child switches
    id: number;
    name: string;
    isOn: boolean;
    isScheduled: boolean;
  }[];
}
```

### `NotificationItem` Interface

```typescript
interface NotificationItem {
  id: string;
  title: string;
  desc: string;
  time: string;
  icon: 'camera' | 'lock' | 'download' | 'zap' | 'wifi' | 'fan' | 'lightbulb' | 'droplets';
  color: string;   // Tailwind text class e.g. 'text-orange-500'
  bg: string;      // Tailwind bg class e.g. 'bg-orange-100'
  isRead: boolean;
  category: 'security' | 'device' | 'system' | 'energy';
}
```

### Reducers / Actions

| Action | Signature | Effect |
|---|---|---|
| `togglePower` | `(deviceId: string)` | Flips `isOn` for the given device |
| `setValue` | `({ id, val })` | Sets `value` (brightness, speed, volume, etc.) |
| `setDeviceTrait` | `({ id, trait, val })` | Sets **any** field on a device (`isLocked`, `isAuto`, `activeTab`, `children`, etc.) |
| `setMQTTStatus` | `(boolean)` | Sets `mqttConnected` flag |
| `setAuthentication` | `(boolean)` | Sets `isAuthenticated`, persists to `localStorage` key `elec_auth` |
| `fluctuateStatistics` | `()` | Adds random ±2 noise to each of the 8 statistics values |
| `markNotificationRead` | `(id: string)` | Marks one notification as read |
| `markAllNotificationsRead` | `()` | Marks all notifications as read |
| `deleteNotification` | `(id: string)` | Removes one notification |
| `clearAllNotifications` | `()` | Empties the notifications array |

### Async Thunk: `initiateMQTTSimulation`

```typescript
export const initiateMQTTSimulation = createAsyncThunk(
  'devices/simulateMQTT',
  async (_, { dispatch }) => {
    if (_mqttSimulationStarted) return;  // singleton guard
    _mqttSimulationStarted = true;
    dispatch(setMQTTStatus(true));
    setInterval(() => {
      dispatch(fluctuateStatistics());
    }, 3000);
  }
);
```

- Called once on `App` mount.
- The module-level `_mqttSimulationStarted` boolean prevents duplicate timers even under React StrictMode double-invocation.
- Every 3 seconds it dispatches `fluctuateStatistics()` which makes the bar chart in `Statistics.tsx` animate live.

### Authentication Persistence
- `isAuthenticated` is initialised from `localStorage.getItem('elec_auth') === 'true'`.
- On `setAuthentication(true)` → `localStorage.setItem('elec_auth', 'true')`.
- On `setAuthentication(false)` → `localStorage.removeItem('elec_auth')`.
- This means auth survives full page refresh.

---

## 7. Routing Architecture

All routes are declared in `App.tsx`:

```
/login              → Login.tsx           (redirects to / if already authed)
/signup             → Signup.tsx          (redirects to / if already authed)

Protected (requires auth, wrapped in MainLayout):
  /                                    → Home.tsx
  /notifications                       → Notifications.tsx
  /settings                            → Settings.tsx (list page)
  /settings/account                    → redirect → /profile
  /settings/cloud                      → CloudSettings.tsx   (inside SettingsLayout)
  /settings/subscription               → SubscriptionSettings.tsx
  /settings/device                     → DeviceSystem.tsx
  /settings/notifications              → NotificationHealth.tsx
  /profile                             → ProfileLayout (Outlet)
  /profile           (index)           → ProfileIndex.tsx
  /profile/details                     → ProfileDetails.tsx (profile ns)
  /profile/emails                      → SecondaryEmails.tsx (profile ns)
  /profile/password                    → ChangePassword.tsx (profile ns)
  /profile/security                    → SecuritySettings.tsx (profile ns)
  /add                                 → AddIndex.tsx
  /add/device                          → AddDevice.tsx
  /add/room                            → RoomManager.tsx
  /add/room-new                        → AddRoom.tsx
  /device/statistics                   → Statistics.tsx
  /device/:deviceId                    → DeviceRouter.tsx → (Light | Fan | TV | Router | Curtains | Lock | Sprinkler | CCTV | Switches)
  /device            (no id)           → redirect → /

* (catch-all)                          → NotFound.tsx
```

### Auth Guard
- Auth routes (`/login`, `/signup`): If `isAuthenticated` is true, `<Navigate to="/" replace />`.
- Protected routes: nested under `isAuthenticated ? <MainLayout /> : <Navigate to="/login" replace />`.

### Nested Layouts
- `MainLayout`: wraps all protected pages — provides `Sidebar` (desktop) + `BottomNav` (mobile) + `<main>` with `<Outlet>`.
- `SettingsLayout`: nested under `/settings`, renders its own `PageHeader` + `<Outlet>` for settings sub-pages.
- `ProfileLayout`: nested under `/profile`, renders its own `PageHeader` with greeting + `<Outlet>` for profile sub-pages.

---

## 8. Layouts

### `MainLayout.tsx`
```
<div flex min-h-screen bg-[#EEF0F8]>
  <Sidebar />           ← hidden on mobile (md:flex)
  <main flex-1 md:ml-64>
    <Outlet />
  </main>
  <div md:hidden>
    <BottomNav />       ← visible only on mobile
  </div>
</div>
```
- `md:ml-64` offsets the main content from the 256px-wide sidebar on desktop.
- On mobile: sidebar is hidden, `BottomNav` is visible.

### `SettingsLayout.tsx`
- Renders `PageHeader title="Settings"` with avatar in the right slot.
- `<Outlet>` is constrained to `max-w-3xl md:mx-auto`.
- Used for settings sub-pages: Cloud, Subscription, Device, Notifications.

### `ProfileLayout.tsx`
- Renders `PageHeader title="Profile"` with avatar in right slot.
- Inside the blue header strip: greeting "Hi, David 👋" + running device count.
- Running device count is read live from Redux `state.app.devices`.
- `<Outlet>` rendered inside padded container `px-5 md:px-10 pt-5 max-w-3xl`.

---

## 9. Shared Components

### `PageHeader.tsx`
**The canonical blue header** used by every sub-page.

Props:
```typescript
{
  title: string;
  onBack?: () => void;   // defaults to navigate(-1)
  right?: ReactNode;     // right slot (avatar, action btn); reserves space if null
  children?: ReactNode;  // content below the title row, inside the blue strip
}
```

Renders:
```
<div bg-[#2e5bf0] pt-14 md:pt-8 rounded-b-[32px] px-6 md:px-10 pb-6>
  <div max-w-3xl md:mx-auto>
    [ back-btn ]  [ h1 title ]  [ right slot ]
    { children }   ← optional extra content in blue strip
  </div>
</div>
```
- Back button uses `.app-header-icon-btn` class (white/20 translucent circle).
- Title uses `.app-page-title` class.
- `pt-14` on mobile provides space for the status bar (safe area).

### `Header.tsx`
Thin compatibility wrapper — simply renders `<PageHeader title={title} />`. Kept so device pages importing `Header` don't need to be refactored.

### `Sidebar.tsx`
Desktop-only (`hidden md:flex`). Fixed, 256px wide, full-height white sidebar.

Sections:
1. **Brand** — Lightning bolt icon + "Electromation" / "Smart Home Hub"
2. **Nav links** — Home, Notifications, Settings, Statistics; animated with `framer-motion` `layoutId="sidebar-pill"` spring highlight
3. **Add Device CTA** — dashed border link to `/add`, turns blue on hover/active
4. **User footer** — Avatar "D" + "David Johnson" / "Premium Plan" linking to `/profile`

Active state logic:
- `/` is active for `/`, `/device/*`, `/profile/*`
- All others: `pathname.startsWith(path)`

### `BottomNav.tsx`
Mobile-only. Fixed at bottom. Two-layer structure:

**Nav row** (fixed bottom-12, above brand):
- 4 tabs: Home (→`/`), Add (→`/add`), Notification (→`/notifications`), Settings (→`/settings`)
- Each tab: white card `w-16 h-16 rounded-[20px] soft-shadow`
- Active tab: `framer-motion` `layoutId="bottom-nav-active"` animates a blue background behind the icon
- Icon turns white when active, gray-900 when inactive

**Brand footer** (fixed bottom-0, 48px tall):
- Solid `#2e5bf0` strip with lightning bolt SVG + "Electromations" text

Active state: Home tab is active for `/`, `/device/*`, `/profile/*`.

### `BrightnessDial.tsx`
An interactive SVG arc dial for controlling a numeric value (0–100%) on a device. Used on **Light** (brightness) and **Fan** (speed).

**Arc geometry:**
- Center: `(100, 100)`, Radius: `78`
- Sweep: 270°, Rotation: 135° (gap at bottom — conventional knob orientation)
- Arc starts at 7:30 o'clock, sweeps clockwise to 4:30 o'clock

**SVG layers (rendered in order):**
1. Track rail — full 270° light grey arc
2. Glow behind progress — blurred, 18% opacity arc
3. Progress arc — gradient from `#818cf8` to dynamic `arcColor`
4. Knob glow halo — blurred circle at handle position
5. Knob — white circle with colored border + inner dot

**Arc color:**
- `value > 60` → `#2e5bf0` (brand blue)
- `value > 30` → `#3b82f6` (medium blue)
- else → `#60a5fa` (light blue)

**Drag interaction:**
- Uses `@use-gesture/react` `useDrag` hook
- Converts pointer position to angle relative to dial center using `Math.atan2`
- Maps angle to 0–100 value and dispatches `setValue({ id: deviceId, val })`
- `containerRef` is attached to the outer div for `getBoundingClientRect()`

**Center readout:** 
- Large bold value: `{value}%`
- Label below (e.g. "BRIGHTNESS" or "FAN SPEED") in gray uppercase

### `PowerSwitchCard.tsx`
A card showing ON/OFF state with an animated iOS-style toggle.

- Reads `device.isOn` from Redux for `deviceId` prop
- `Power` icon changes color: blue-50/blue-600 when on, gray-50/gray-400 when off
- Toggle button: `framer-motion` spring-animated inner div slides left/right
- Dispatches `togglePower(deviceId)` on click
- `whileTap={{ scale: 0.9 }}` for haptic feedback feel

---

## 10. Pages — Authentication

### `Login.tsx`

**Layout:**
- Split-panel on desktop: left blue brand panel (55%) + right form panel (45%)
- Full-screen blue on mobile with rounded-top white form sheet

**Features:**
- Email + password fields with icon prefixes
- Password toggle (Eye/EyeOff)
- "Remember me" checkbox (UI only, not wired)
- "Forgot Password?" button (UI only)
- Login/Sign Up pill toggle (Login active, Sign Up links to `/signup`)
- "Hint" chip shows test credentials
- Google + Facebook OAuth buttons (UI only, not wired)
- Terms of Service / Privacy Policy links (UI only)

**Hardcoded test user:**
```
email:    david@electromation.com
password: admin123
```

**Login flow:**
1. `e.preventDefault()`
2. 700ms simulated network delay (`await new Promise(r => setTimeout(r, 700))`)
3. If credentials match: `dispatch(setAuthentication(true))` → `navigate('/')`
4. If mismatch: shake animation on form, specific error message displayed

**Animations:**
- Error banner: `framer-motion` fade+slide in/out via `AnimatePresence`
- Form shake on error: `animate={{ x: [0, -10, 10, -8, 8, -4, 0] }}`
- Clear button on search field: scale fade-in/out
- Submit button shows `<Loader2 className="animate-spin" />` during loading

**Brand panel (desktop only):**
- Two white/5 translucent decorative circles (top-right, bottom-left)
- "Control your home, from anywhere" headline
- Feature pills: Lights, Security, Climate, Energy
- Copyright footer

### `Signup.tsx`

**Layout:** Same split-panel as Login (shared brand panel).

**Fields:**
- Full Name (User icon)
- Email Address (Mail icon)
- Phone Number (Phone icon)
- Password (Lock icon, show/hide toggle)
- Confirm Password (Lock icon, show/hide toggle)

**Signup flow:** 
- No validation — any form submission calls `dispatch(setAuthentication(true))` and `navigate('/')`.
- Effectively bypasses the auth check for demo purposes.

**Brand panel headline:** "Join the smart home revolution."  
Feature pills: Free Plan, Easy Setup, Secure, Always On.

---

## 11. Pages — Dashboard Core

### `Home.tsx`

The main dashboard. Displays all devices grouped by room.

**State:**
- `activeTab` — currently selected room (default: `'Living Room'` or `location.state?.targetRoom`)
- `searchQuery` — live search string

**Header (blue strip, custom — not using PageHeader):**
- Date: formatted `en-US` (e.g., "Apr 1, 2026")
- Greeting: "Hi, David 👋"
- Running device count: green dot + "{n} devices running"
- Avatar: links to `/profile`, has green online indicator dot
- Search bar: white card with `Search` icon, live `<input>`, animated `X` clear button

**Room Tabs:**
- 4 rooms: Living Room, Kitchen, Drawing Room, Dining Room
- Hide with `framer-motion` height animation when searching
- Active tab: blue underline with `layoutId="tab-indicator"` spring animation
- Shows devices for active room only

**Search behavior:**
- When `q.length > 0`: shows ALL devices across ALL rooms that match name, brand, type, or room
- Result count label: "N result(s) for 'query'"
- Room badge shown on each card when searching
- Empty state: search icon + "No devices match…"

**Device Grid:**
- `grid-cols-2 sm:grid-cols-3 lg:grid-cols-4` responsive grid
- `AnimatePresence mode="popLayout"` for smooth card add/remove
- Each card: `aspect-[4/5]` rounded-3xl, staggered entrance animation (50ms delay per card)
- **ON state:** blue card (`bg-[#2e5bf0]`), white text, blue shadow
- **OFF state:** white card, gray text
- Card content: device type icon (top-left), toggle switch (top-right), name + brand (bottom)
- Toggle dispatches `togglePower` with `e.preventDefault()` + `e.stopPropagation()`
- Card links to `/device/:id`

**Icon map:**
```
light → Lightbulb    fan → FanIcon     tv → Tv
router → Wifi        curtains → Settings2   lock → Lock
sprinkler → Navigation2  cctv → Camera  switches → PowerSquare
```

### `Notifications.tsx`

Notification center with filtering, marking read, and deletion.

**Header via `PageHeader`:**
- Title: "Notifications"
- Right slot: "Mark all read" button (shown only when `unreadCount > 0`)
- Inside blue strip: stats bar showing unread count with animated pulse dot

**Filter pills (horizontal scroll):**
`All | Unread | Security | Device | System | Energy`

Filtering logic:
```
All      → all notifications
Unread   → !n.isRead
Security → n.category === 'security'
Device   → n.category === 'device'
System   → n.category === 'system'
Energy   → n.category === 'energy'
```

**Notification card:**
- Unread: left blue border-4, blue dot bottom-right
- Read: border-gray-100
- Clicking an unread card: `dispatch(markNotificationRead(id))`
- Delete button (Trash2): `position: absolute top-4 right-4`, opacity-0 → 100 on `group-hover`
- Category badge with color coding: security=orange, energy=red, system=blue, device=gray
- `AnimatePresence mode="popLayout"` — cards animate out with `x: 40` slide-right when deleted

**Clear All button:** at bottom, red styled, dispatches `clearAllNotifications()`

**Empty state:** `BellOff` icon + "No notifications here" + "Try a different filter"

**Icon map for notification types:**
```
camera → Camera    lock → Lock     download → Download   zap → Zap
wifi → Wifi        fan → Wind      lightbulb → Lightbulb  droplets → Droplets
```

### `Settings.tsx` (list page, route: `/settings`)

Main settings menu — does NOT use `SettingsLayout` (it's the landing page, not a sub-page).

Uses its own `PageHeader title="Settings"` with an avatar in the right slot (from `ui-avatars.com`).

**Menu items (5):**
| ID | Icon | Title | Subtitle | Color |
|---|---|---|---|---|
| account | User | Account & Profile | Manage your profile settings | blue |
| cloud | Cloud | Cloud Setting | Cloud credentials & security | purple |
| subscription | CreditCard | Subscription & Plan | Manage your subscription | emerald |
| device | Activity | Device & System | Device management & access | orange |
| notifications | Bell | Notification & Health | Alerts and device status | yellow |

Each item: white card with `app-icon-bubble` + title/subtitle + chevron arrow. Links to `/settings/:id`.

`/settings/account` redirects → `/profile`.

**Logout button:**
- Red styled card below the grid
- `dispatch(setAuthentication(false))` + `navigate('/login')`

---

## 12. Pages — Devices

### `DeviceRouter.tsx` (route: `/device/:deviceId`)

Dynamic device dispatcher. Reads `deviceId` from URL params, looks up the device in Redux, and renders the matching component:

```typescript
const typeComponentMap = {
  light: Light,      fan: Fan,        tv: TV,
  router: RouterDevice, curtains: Curtains, lock: Lock,
  sprinkler: Sprinkler, cctv: CCTV,   switches: Switches,
};
```

Falls back to `<DevicePlaceholder />` if device not found or type not in map.

---

### `Light.tsx` (device type: `light`)

Two-column on desktop, stacked on mobile.

**Left column:**
- `<BrightnessDial deviceId={deviceId} label="Brightness" />`

**Right column:**
- `<PowerSwitchCard deviceId={deviceId} />`
- Scene Modes card — 4 presets in a 4-col grid:
  - 📖 Reading — 85%
  - 🌅 Relax — 40%
  - 🎬 Movie — 15%
  - ☀️ Bright — 100%
  - (UI only — clicking does not dispatch setValue yet)

---

### `Fan.tsx` (device type: `fan`)

Two-column on desktop, stacked on mobile.

**Left column:**
- `<BrightnessDial deviceId={deviceId} label="Fan Speed" />`

**Right column:**
- Mode card: "Auto mode active" with `AlignJustify` icon (static)
- `<PowerSwitchCard deviceId={deviceId} />`
- Speed Presets card — 4 presets in a 4-col grid:
  - Low (25%), Medium (55%), High (80%), Max (100%) — UI only

---

### `TV.tsx` (device type: `tv`)

**Power card:** Inline Tv icon + "Power On/Off" + animated toggle → `togglePower(deviceId)`

**Volume card:**
- `Volume2` icon + current volume number
- `<input type="range" min=0 max=100>` → dispatches `setValue({ id, val })`
- Disabled when `isOn === false`

**Input Source card:**
- 4 sources in 2×2 grid: HDMI 1, HDMI 2, Netflix, YouTube
- Buttons disabled + grayed when TV is off

---

### `Router.tsx` (device type: `router`)

**Status card:** Online/Offline label + toggle → `togglePower('router')`

**Network Info card:**
- Network Name: Electromations_5G
- Band: 5 GHz (Wi-Fi 6)
- IP Address: 192.168.1.1
- Connected Devices: 3 devices

**Connected Devices card:**
- 3 mock devices: David's iPhone (95%), Smart TV (80%), Laptop (70%)
- Signal dot: green if >80%, yellow otherwise

---

### `Curtains.tsx` (device type: `curtains`)

**Status card:** Shows `value`% + "Fully Closed / Partially Open / Fully Open" text

**Manual Control D-Pad:**
- Circular D-pad layout (192×192px) with Up/Down/Left/Right blue half-circle buttons + center Power button
- Up → `value + 10` (max 100), Down → `value - 10` (min 0)
- Left/Right buttons exist in UI but don't dispatch (only up/down changes `value`)
- Dispatches `setDeviceTrait({ id, trait: 'value', val })`

**Automatic Mode toggle:**
- iOS-style toggle, dispatches `setDeviceTrait({ id, trait: 'isAuto', val: !isAuto })`
- Label changes: "Manual control only" → not reflected on toggle text

**Schedule section:**
- Placeholder card (50% opacity) — not implemented

---

### `Lock.tsx` (device type: `lock`)

**Main status display:**
- Large card with color-coded background:
  - Locked: `bg-[#FFF0F0]` / `#FFE4E4` icon bg / `text-[#FF3B30]`
  - Unlocked: `bg-[#F0FFF4]` / `#E4FFE9` icon bg / `text-[#34C759]`
- `AnimatePresence mode="wait"` swaps `LockIcon ↔ UnlockIcon` with scale fade

**Remote Control:**
- Two side-by-side buttons: "Lock Door" + "Unlock Door"
- Lock Door dispatches `setDeviceTrait({ trait: 'isLocked', val: true })`, disabled when already locked
- Unlock Door dispatches `setDeviceTrait({ trait: 'isLocked', val: false })`, disabled when unlocked

**PIN Management card:**
- Static card with `KeyRound` icon — UI placeholder only

---

### `Sprinkler.tsx` (device type: `sprinkler`)

**Main Status block:**
- Blue `Droplets` icon + "Water Sprinkler" / "Garden Zone A"
- Status toggle button: On (blue) / Off (gray) → `setDeviceTrait({ trait: 'isOn', val: !isOn })`

**Manual Control toggle:**
- iOS toggle → `setDeviceTrait({ trait: 'isManual', val: !isManual })`

**Automatic Mode toggle:**
- iOS toggle → `setDeviceTrait({ trait: 'isAuto', val: !isAuto })`

---

### `CCTV.tsx` (device type: `cctv`)

**Segmented control:** Live View | Recordings
- Spring-animated `layoutId="cctv-tab-indicator"` white pill slides between tabs
- Dispatches `setDeviceTrait({ trait: 'activeTab', val: tab })`

**Live View tab:**
- Camera grid mock: dark `aspect-[4/5]` container divided into:
  - Camera 01 (top 2/3): gradient bg + Unsplash background image + timestamp + "LIVE" indicator with red pulsing dot
  - Camera 02 (bottom-left): dark green gradient + Grid button
  - Camera 03 (bottom-right): Unsplash room image at 40% opacity + Maximize2 button
- "PTZ Controls" floating label at bottom center

**Actions bar:** Record (toggles `isRecording` with pulse animation), Capture, Storage

**Recordings tab:**
- 3 mock recording items with thumbnail + "Front Door Event" title + time (Today, 11:21 AM / 12:22 AM / 1:23 AM)
- `AnimatePresence mode="wait"` for smooth tab transition

---

### `Switches.tsx` (device type: `switches`)

Lists all child switches from `device.children`.

Each switch card:
- Blue `Zap` icon bubble (filled when switch is ON)
- Switch name + ON/OFF label (green/gray)
- `Clock` icon + "Scheduled" badge if `isScheduled`
- iOS-style toggle button

`toggleSwitch(id)`:
```typescript
const updated = switches.map(s =>
  s.id === id ? { ...s, isOn: !s.isOn } : s
);
dispatch(setDeviceTrait({ id: 'switches', trait: 'children', val: updated }));
```
Note: hardcodes `id: 'switches'` instead of using the `deviceId` prop — a known limitation.

---

### `Statistics.tsx` (route: `/device/statistics`)

Energy usage dashboard with a live bar chart.

**Header:** `<Header title="Statistics" />`

**KWH summary:**
- `totalKwh = Math.round(statistics.reduce((a,b) => a+b, 0) * 0.45)`
- Label: "Electricity Usage"
- Orange `Bolt` icon badge

**Bar chart (Chart.js via react-chartjs-2):**
- Registered: `CategoryScale`, `LinearScale`, `BarElement`, `Tooltip`
- Labels: M,T,W,T,F,S,S (7 days, but there are 8 data points)
- Bar color: blue (`#3b82f6`) if `val > 80`, else light gray (`#e2e8f0`)
- Y-axis hidden, X-axis shows day letters in slate-400
- `borderRadius: 8`, `borderSkipped: false`, `barPercentage: 0.6`
- Animation duration: 500ms
- Height: `180px` mobile / `260px` desktop
- Data updates live every 3 seconds from `fluctuateStatistics()` timer

---

### `DevicePlaceholder.tsx`

Shown when a `deviceId` URL param doesn't match any known device or type.

- Reads route pathname, extracts last segment as title
- `Construction` icon in blue bubble
- Message: "Specific UI controls for this Matter device are under construction"

---

## 13. Pages — Settings

All settings sub-pages live under `/settings/:id` and are rendered inside `SettingsLayout` which provides the blue header.

Each sub-page renders its own content (no shared wrapper beyond `SettingsLayout`'s padding/`Outlet`).

### `SettingsLayout.tsx`
- Blue `PageHeader title="Settings"` with `AvatarRight` (ui-avatars.com image + green dot)
- `<Outlet>` constrained to `max-w-3xl md:mx-auto`

### `CloudSettings.tsx` (`/settings/cloud`)

3 items in a white rounded card:
1. **Cloud Credentials** — Key icon (purple) — chevron link (UI only)
2. **Security Protocol** — Shield icon (emerald) — "WPA3 / Highest Security" badge (static)
3. **Cloud Recording** — Database icon (blue) — toggle (`cloudRecording` local state)

When `cloudRecording` is on: animated "Recording Mode" section appears with two mode buttons:
- **Event-Based** vs **Schedule-Based** — local `recordingMode` state

### `SubscriptionSettings.tsx` (`/settings/subscription`)

White card with:
1. **Premium Plan banner** (blue bg): Crown icon + "$19.99/month", "Unlimited devices", "30-day storage"
2. **Next Renewal** — Calendar icon — "January 15, 2026" (static)
3. **Compare Plans** — BarChart3 icon — chevron (UI only)

### `DeviceSystem.tsx` (`/settings/device`)

White card with:
1. **Cloud Sync** — Cloud icon (emerald) — toggle (`cloudSync` local state)
   - When on: green dot + "All devices synced"
2. **Access & Sharing** — Share2 icon — chevron (UI only)
3. **Data Management** — Download icon — chevron (UI only)

### `NotificationHealth.tsx` (`/settings/notifications`)

White card with:
1. **Notification Settings** — Bell icon (orange) — chevron (UI only)
2. **Device Health** — Activity icon (emerald) — "15 devices online" (static)
3. **Firmware Updates** — Download icon (blue) — orange dot + "2 updates available"

### Settings sub-pages also accessible from `/settings/account` redirect:
`/settings/account` → `<Navigate to="/profile" replace />`

### Settings sub-pages duplicated in Profile namespace

Note: `ProfileDetails`, `SecondaryEmails`, `ChangePassword`, `SecuritySettings` each exist in **two locations**:
- `src/pages/settings/` — accessed via `SettingsLayout` (Settings header)
- `src/pages/profile/` — accessed via `ProfileLayout` (Profile header)

The routing wires `/profile/*` to the **profile namespace** components.

---

## 14. Pages — Profile

### `ProfileLayout.tsx`
Blue `PageHeader title="Profile"` with avatar (ui-avatars.com) and:
- Greeting inside header strip: "Hi, David 👋"
- Running device count from Redux (live)
- `<Outlet>` with `px-5 md:px-10 pt-5 pb-6 max-w-3xl`

### `ProfileIndex.tsx` (`/profile` index)

Grid of 4 options + Logout:
| Path | Icon | Title | Subtitle |
|---|---|---|---|
| /profile/details | User | Profile Details | View and update your info |
| /profile/emails | Mail | Secondary Emails | Manage backup emails |
| /profile/password | Lock | Change Password | Update your password |
| /profile/security | Shield | Security Settings | 2FA & biometric login |

All cards: `app-icon-bubble` blue + chevron + hover shadow.

Logout button: red styled, `dispatch(setAuthentication(false))` + `navigate('/login')`.

### `ProfileDetails.tsx` (`/profile/details`)

**Form:** Full Name, Primary Email, Phone Number — all editable inputs.
- Pre-populated: "David", "david@example.com", "+1 234 567 8900"
- Save button turns emerald + "✓ Saved!" for 2 seconds after click
- Different from settings version: no navigation on save, uses `saved` state flag

### `SecondaryEmails.tsx` (`/profile/emails`)

- Email input with regex validation (`\S+@\S+\.\S+`)
- Enter key triggers `addEmail()`
- Inline error messages: empty, invalid format, already added
- Current emails list with Remove buttons
- Pre-populated with: `['hello@gmail.com']`

### `ChangePassword.tsx` (`/profile/password`)

3 password fields (current, new, confirm) all with show/hide toggles.

Validation:
- `newPwd !== confirm` → error "New passwords don't match"
- `newPwd.length < 6` → error "Password must be at least 6 characters"
- Success: clears fields, shows "✓ Password updated successfully!" for 3 seconds

Submit button disabled unless all 3 fields have content.

States: `'idle' | 'success' | 'error'`

### `SecuritySettings.tsx` (`/profile/security`)

- **Two-Factor Authentication** toggle (Shield icon) — local `tfa` state, defaults `true`
- **Biometric Login** toggle (Fingerprint icon) — local `biometric` state, defaults `false`
- When 2FA is on: info banner "Your account is protected with two-factor authentication…"

---

## 15. Pages — Add Workflows

### `AddIndex.tsx` (`/add`)

Choice page with two options:
1. **Add New Room** → `/add/room` (DoorOpen icon)
2. **Add New Device** → `/add/device` (Smartphone icon)

Each option: `framer-motion` `whileHover` scale + shadow card with chevron.

### `AddDevice.tsx` (`/add/device`)

4-step wizard with `AnimatePresence mode="wait"` slide transitions (`x: ±50`).

**Step 1 — Choose Pairing Method:**
5 options (each advances to step 2):
- Bluetooth, Wi-Fi, LAN (Ethernet), QR Code Scan, Manual Entry

**Step 2 — Device Name:**
- "Device Name" (required) + "Device Nickname" (optional) inputs
- Continue button disabled until `deviceName` is filled
- Advances to step 3

**Step 3 — Network Setup (connecting):**
- Spinning CSS border animation (blue spinner)
- "Connecting…" + "Negotiating secure Matter commissioning protocol with {deviceName}"
- "[Mock] Force Success" button to advance to step 4 (simulates real pairing)

**Step 4 — Configure Device:**
- **Device Icon grid** (4×2): Light, Fan, Thermostat, Camera, Lock, Plug, TV, Speaker — local `selectedIcon` state
- **Assign to Room grid** (2×3): Living Room, Bedroom, Kitchen, Bathroom, Home Office, Dining Room — local `selectedRoom` state
- "Complete Setup" → `navigate('/')` (does NOT actually add device to Redux store)

Header title changes per step: "Add New Device" → "Device Name" → "Network Setup" → "Configure Device"

Back behavior: step > 1 → decrement step, step === 1 → `navigate(-1)`

### `RoomManager.tsx` (`/add/room`)

Room overview grid (2 columns).

5 pre-defined rooms with gradient backgrounds and icons:
| Room | Icon | Gradient | Color |
|---|---|---|---|
| Living Room | Sofa | amber→orange | orange-600 |
| Kitchen | ChefHat | emerald→green | emerald-600 |
| Bedroom | Bed | blue→indigo | indigo-600 |
| Bathroom | Bath | cyan→sky | sky-600 |
| Home Office | Monitor | purple→fuchsia | purple-600 |

Each card: 160px tall, gradient header with large ghost icon + small icon badge + device count.

Clicking navigates to `'/'` with `state: { targetRoom: room.name }` → `Home.tsx` picks this up and sets `activeTab`.

"+New Room" card (dashed) → `/add/room-new`

Staggered entrance animations (50ms per card delay).

### `AddRoom.tsx` (`/add/room-new`)

- Room Name input (required)
- Room Type selector — 9 types in 2-col grid: Bedroom, Kitchen, Study Room, Home Office, Children's Room, Dining Room, Drawing Room, Bathroom, Other
- "Create Room" button disabled until name filled → navigates to `'/'` with `state: { targetRoom: roomName }`
- Close (X) button in header right slot via `PageHeader right={CloseBtn}`

---

## 16. Pages — Utilities

### `NotFound.tsx` (route: `*`)

- Large `AlertTriangle` icon in orange bubble
- "404" heading + "Page Not Found" subheading
- "Go to Dashboard" button → `navigate('/', { replace: true })`

---

## 17. Animation Strategy

The app uses `framer-motion` comprehensively for:

| Pattern | Usage |
|---|---|
| `layoutId` spring | Nav active indicator (Sidebar "sidebar-pill", BottomNav "bottom-nav-active"), Room tab underline "tab-indicator", CCTV tab "cctv-tab-indicator" |
| `AnimatePresence` | Notification deletion, search results, Lock icon swap, CCTV tab content, Login error banner, Home search clear button |
| `AnimatePresence mode="popLayout"` | Home device grid, Notifications list |
| `AnimatePresence mode="wait"` | AddDevice wizard steps, CCTV live/recordings tabs |
| Page enter | `animate-in fade-in duration-300` (Tailwind animation) on page wrappers; `slide-in-from-bottom-2`, `slide-in-from-right-2` variants |
| `whileHover` / `whileTap` | Device cards (scale), Add option cards, Room cards, Power toggle buttons |
| `layout` + `animate={{ x }}` | Toggle switch thumb animation (PowerSwitchCard, inline TV/Router toggles) |
| `motion.div layout` | Curtains auto mode toggle thumb, Sprinkler toggles, iOS toggles across Settings |
| Staggered lists | AddDevice options, RoomManager cards (delay: `i * 0.05`) |
| Framer-motion `initial={false}` | Prevents animation on first render for toggle switches |

---

## 18. Responsive Strategy

| Breakpoint | Layout |
|---|---|
| Mobile (< 768px) | BottomNav visible, Sidebar hidden, `pt-14` header padding for status bar, full-width cards with `mx-6` margin |
| Desktop (≥ 768px `md:`) | Sidebar visible (w-64, fixed), `ml-64` main offset, BottomNav hidden, 2-col device layouts, wider content `md:px-10`, `max-w-3xl md:mx-auto` content centering |

Key patterns:
- `hidden md:flex` / `md:hidden` — visibility toggle
- `md:grid md:grid-cols-2 md:gap-6` — device pages go 2-col on desktop
- `grid-cols-2 sm:grid-cols-3 lg:grid-cols-4` — Home device grid
- `pt-14 md:pt-8` — blue header top padding (mobile has more for status bar)
- `pb-32 md:pb-10` — page bottom padding (mobile needs extra for BottomNav + brand strip)

---

## 19. Data Flow Diagrams

### Device Toggle Flow
```
User taps toggle on Home card
  → e.preventDefault() + e.stopPropagation()
  → dispatch(togglePower(dev.id))
    → Redux: dev.isOn = !dev.isOn
      → Home re-renders: card bg flips blue↔white
      → ProfileLayout: runningCount updates
```

### Device Value (Brightness) Flow
```
User drags BrightnessDial
  → @use-gesture useDrag fires
  → angle → mapped 0-100 value
  → dispatch(setValue({ id, val }))
    → Redux: dev.value = val
      → BrightnessDial re-renders: arc updates
      → PowerSwitchCard: no change (reads isOn)
```

### Auth Flow
```
Login form submit
  → 700ms delay
  → credentials match → dispatch(setAuthentication(true))
    → localStorage.setItem('elec_auth', 'true')
    → navigate('/')
    → App.tsx: isAuthenticated = true
      → Shows MainLayout instead of redirect
```

### Statistics Live Update
```
App mounts → dispatch(initiateMQTTSimulation())
  → singleton guard passes
  → dispatch(setMQTTStatus(true))
  → setInterval 3000ms
    → dispatch(fluctuateStatistics())
      → each value += random ±2, clamped 10-100
        → Statistics.tsx: Bar chart re-renders with animation
```

---

## 20. Mock Data Reference

### Initial Devices (14 devices across 4 rooms)

**Living Room (5 devices):**
| ID | Type | Name | Brand | isOn | value |
|---|---|---|---|---|---|
| light-living-1 | light | Ceiling Light | Philips Hue | true | 75 |
| light-living-2 | light | Floor Lamp | IKEA Tradfri | false | 40 |
| tv-living-1 | tv | Smart TV | Panasonic | true | 50 |
| curtains-living-1 | curtains | Living Curtains | Smart Engine | true | 40 |
| router-1 | router | Wi-Fi Router | TP-Link | true | 100 |

**Kitchen (2 devices):**
| ID | Type | Name | Brand | isOn | value |
|---|---|---|---|---|---|
| light-kitchen-1 | light | Kitchen Light | Philips Hue | true | 90 |
| switches-kitchen-1 | switches | Kitchen Switches | Smart Plug | true | 100 |

Kitchen Switches has 6 children:
- Switch of TV (on, scheduled), Switch of Fan (off, scheduled), Switch of Lamp (on, free), Smart Plug 1 (off, scheduled), Smart Plug 2 (on, free), Coffee Maker (off, scheduled)

**Drawing Room (3 devices):**
| ID | Type | Name | Brand | isOn | value | special |
|---|---|---|---|---|---|---|
| cctv-front-1 | cctv | Front Camera | Security 360° | true | 100 | activeTab:'live', isRecording:true |
| sprinkler-garden-1 | sprinkler | Garden Sprinkler | Orbit | false | 0 | isManual:false, isAuto:true |
| lock-front-1 | lock | Front Door Lock | August | true | 0 | isLocked:true |

**Dining Room (3 devices):**
| ID | Type | Name | Brand | isOn | value |
|---|---|---|---|---|---|
| light-dining-1 | light | Dining Light | Philips Hue | true | 80 |
| curtains-dining-1 | curtains | Dining Curtains | Smart Engine | false | 20 |
| fan-dining-1 | fan | Ceiling Fan | Havells | true | 60 |

### Initial Notifications (8 notifications)

| ID | Title | Category | isRead | Icon |
|---|---|---|---|---|
| n1 | Motion Detected | security | false | camera (orange) |
| n2 | Front Door Unlocked | security | false | lock (yellow) |
| n3 | Firmware Update Available | system | false | download (blue) |
| n4 | High Energy Usage | energy | true | zap (red) |
| n5 | Wi-Fi Router Offline | device | true | wifi (purple) |
| n6 | Ceiling Fan Scheduled | device | true | fan (teal) |
| n7 | Garden Sprinkler Active | device | true | droplets (cyan) |
| n8 | Lights Turned Off | device | true | lightbulb (amber) |

### Initial Statistics
`[40, 60, 100, 45, 75, 30, 60, 40]` — 8 values (note: chart has 7 labels M-S)

---

## 21. Known Limitations & Future Work

| Area | Limitation |
|---|---|
| **Backend** | No real backend. All device state is in-memory Redux; resets on page refresh (except auth). |
| **MQTT** | `initiateMQTTSimulation` only fluctuates statistics. No real MQTT broker connected. |
| **Auth** | Hardcoded test user. No JWT, no real login API. Signup bypasses all validation. |
| **AddDevice** | 4-step wizard is purely UI — completing it does NOT add a device to Redux state. |
| **AddRoom** | Creates no persistent room; only navigates Home with `state.targetRoom` to switch tabs. |
| **Switches** | `toggleSwitch` hardcodes `id: 'switches'` instead of using prop `deviceId`. |
| **Light/Fan scenes/presets** | Scene mode and speed preset buttons have no dispatch — they are visual only. |
| **Curtains** | Left/Right D-pad buttons render but don't dispatch any action. |
| **Lock** | PIN Management card is a static placeholder. |
| **Settings sub-pages** | Cloud Credentials, Access & Sharing, Data Management, Notification Settings, Device Health, Firmware Updates, Compare Plans all have chevrons but no navigation. |
| **Statistics** | 8 data points but chart has 7 labels (M-S) — off-by-one in data design. |
| **Profile (Settings ns)** | `settings/ProfileDetails.tsx` `handleSave` navigates to `/settings` — not the profile namespace. |
| **OAuth buttons** | Google/Facebook "Continue with" buttons are UI-only, no auth integration. |
| **Remember me / Forgot Password** | Login form UI only, no implementation. |
| **Real-time** | No WebSocket or SSE for real device state. Live updates are purely simulated. |
| **Matter integration** | The UI mentions "Matter commissioning protocol" but no real Matter SDK calls happen in the frontend. |
| **Tailwind config** | `tailwind.config.js` is minimal — no custom theme extensions documented. |
