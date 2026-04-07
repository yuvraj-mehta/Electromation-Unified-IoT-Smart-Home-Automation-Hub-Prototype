# Electromation Dashboard

React + Vite + Redux Toolkit dashboard for the Electromation smart home hub.  
Talks to `electromation-server` (port `5002`) via REST + WebSocket.

---

## Tech Stack

| Layer | Library |
|---|---|
| **Framework** | React 18 + Vite |
| **State** | Redux Toolkit (`@reduxjs/toolkit`) |
| **Routing** | React Router v6 |
| **Styling** | Tailwind CSS v3 |
| **Animations** | Framer Motion |
| **Icons** | Lucide React |
| **HTTP** | Native `fetch` (custom `src/api/client.ts`) |
| **WebSocket** | Native WebSocket (`src/api/websocket.ts`) |

---

## Environment Variables

Create `.env.local` in this directory:

```
VITE_API_URL=http://localhost:5002/api/v1
VITE_WS_URL=ws://localhost:5002/ws
```

---

## Running Locally

```bash
npm install
npm run dev          # Development server on http://localhost:5173
npm run build        # Production build
npx tsc --noEmit     # Type check only
```

---

## Architecture

### API Layer (`src/api/`)

| File | Purpose |
|---|---|
| `client.ts` | Core `fetch` wrapper — injects Bearer token, auto-refreshes on 401 |
| `auth.api.ts` | Login, signup, logout, sessions, token refresh |
| `user.api.ts` | Profile (PATCH /me), password change, picture upload, secondary emails |
| `device.api.ts` | Device CRUD + `setFeature` (power/brightness/color) |
| `room.api.ts` | Room CRUD + `/rooms/:id/devices` |
| `websocket.ts` | Singleton WS client with auto-reconnect; dispatches `DEVICE_STATE_CHANGED` into Redux |
| `types.ts` | Shared TypeScript interfaces mirroring server response shapes |

### Redux Store (`src/store/`)

| Slice | Purpose |
|---|---|
| `authSlice` | Login/signup/logout thunks, user state, JWT token management |
| `deviceApiSlice` | Device list from REST + real-time WS updates + `setFeatureValue` + `createDevice` |
| `roomSlice` | Room list from REST with create/update/delete |
| `deviceSlice` (legacy) | Mock notifications + statistics — kept until backend implements these |

---

## API → UI Wiring Status

### ✅ Wired — Fully Connected to Server

| Screen | Server Endpoint(s) |
|---|---|
| **Login** | `POST /auth/login` |
| **Signup** | `POST /auth/signup` |
| **Logout** (Profile + Settings) | `POST /auth/logout` |
| **Home** — device grid + room tabs | `GET /devices`, `GET /rooms` |
| **Home** — power toggle | `POST /devices/:id/features/:featureId/value` |
| **Home** — greeting + avatar | `GET /me` (via auth state) |
| **Profile Layout** — name, avatar, device count | `GET /me`, `GET /devices` |
| **Profile Details** | `GET /me` (pre-fill), `PATCH /me` (save) |
| **Change Password** | `PATCH /me/password` |
| **Secondary Emails** | `GET /me/emails`, `POST /me/emails`, `DELETE /me/emails/:email` |
| **Settings** — avatar + device count | `GET /me`, `GET /devices` |
| **Room Manager** | `GET /rooms`, device count from `GET /devices` |
| **Add Room** | `POST /rooms` |
| **Add Device** | `POST /devices` |
| **WebSocket** real-time updates | `DEVICE_STATE_CHANGED` events via `ws://localhost:5002/ws` |

### 🚧 Future Update — Backend Not Yet Implemented

| Screen | Missing Backend | ETA |
|---|---|---|
| **Notifications** | `GET /notifications` endpoint | Phase 2 |
| **Statistics** / Energy chart | Analytics / energy cluster API | Phase 2 |
| **Security Settings** (2FA / Biometric) | `POST /auth/2fa` | Phase 2 |
| **Cloud Settings** | Cloud recording API | Phase 2 |
| **Subscription Settings** | Billing API | Phase 2 |
| **Device System Settings** | System/sync API | Phase 2 |
| **Profile Picture Upload** | `PATCH /me/picture` (UI upload picker) | Phase 2 |
| **Device detail UIs** (Fan/TV/Lock etc.) | Awaiting real Matter device commissioning | Phase 2 |

---

## Design System

All sizing tokens are in `src/index.css` as CSS custom properties:

```css
--fs-section      font size for section titles
--fs-item-title   font size for card titles
--fs-item-sub     font size for subtitles / body
--fs-badge        font size for badges / counts
```

**Never** use raw `px`, `vw`, or `clamp()` for font sizes — use the defined `app-*` Tailwind classes or `var(--fs-*)` directly.

**Background colour:** `#EEF0F8` — set on `body` in `index.css` and explicitly on every page root.

---

## Branch

`feat/responsive-design` — all server-wiring changes committed here.
