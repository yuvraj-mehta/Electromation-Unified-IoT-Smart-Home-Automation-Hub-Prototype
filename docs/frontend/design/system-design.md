# Electromation Dashboard — System Design

> **Branch:** `feat/express-backend`
> **Last Updated:** 2026-04-07
> **Status:** Phase 1 wired ✅ — Phase 2 planned

---

## Overview

The `electromation-dashboard` is a **React + Vite + TypeScript** single-page application (SPA) that serves as the primary control interface for the Electromation smart home hub. It runs on port **5173** (Vite default) and communicates with the `electromation-server` backend on port **5002**.

The dashboard was originally built with a fully mocked Redux store (static device data, hardcoded `TEST_USER`). The Phase 1 wiring replaces all mocks with real API calls while preserving the existing UI completely.

---

## Architecture

```
electromation-dashboard/
├── src/
│   ├── api/                   ← NEW: HTTP + WebSocket client layer
│   │   ├── client.ts          ← Central fetch wrapper, token store, auto-refresh
│   │   ├── types.ts           ← TypeScript types mirroring server responses
│   │   ├── auth.api.ts        ← /auth/* endpoints
│   │   ├── user.api.ts        ← /me/* endpoints
│   │   ├── room.api.ts        ← /rooms/* endpoints
│   │   ├── device.api.ts      ← /devices/* endpoints + setFeature
│   │   └── websocket.ts       ← Singleton WS client with auto-reconnect
│   │
│   ├── store/                 ← Redux slices
│   │   ├── deviceSlice.ts     ← LEGACY: notifications, statistics (Phase 2 will replace)
│   │   ├── authSlice.ts       ← NEW: login/signup/logout state
│   │   ├── deviceApiSlice.ts  ← NEW: live devices from server
│   │   ├── roomSlice.ts       ← NEW: rooms from server
│   │   └── store.ts           ← Root store (all slices combined)
│   │
│   ├── pages/                 ← Route-level page components
│   ├── components/            ← Shared UI components
│   ├── layouts/               ← Layout wrappers (MainLayout, etc.)
│   └── App.tsx                ← Router + WS listener + data pre-load
```

---

## Data Flow

```
User Action (e.g. toggle power)
    │
    ▼
React Component (Home.tsx / Light.tsx)
    │  dispatch(setFeatureValue(...))
    ▼
Redux Thunk (deviceApiSlice.ts)
    │  deviceApi.setFeature(deviceId, featureId, value)
    ▼
API Layer (device.api.ts)
    │  POST /api/v1/devices/:id/features/:featureId/value
    ▼
electromation-server (port 5002)
    │  → proxies to matter-server if device has matter_node_id
    │  → updates DB
    │  → broadcasts DEVICE_STATE_CHANGED via WebSocket
    ▼
WebSocket Client (websocket.ts)
    │  wsUpdateDevice({ deviceId, features })
    ▼
Redux Store (deviceApiSlice)
    │
    ▼
UI re-renders with updated state
```

---

## Authentication Flow

1. User visits `/login` → `Login.tsx` renders
2. On submit → `loginThunk` dispatched → `POST /auth/login`
3. Server returns `{ access_token, refresh_token, ...user }`
4. Tokens stored in `localStorage` via `tokenStore`
5. User object stored in `localStorage` + Redux `auth.user`
6. `App.tsx` detects `isAuthenticated = true` → pre-loads rooms + devices
7. WebSocket connects with `?token=<access_token>` query param
8. On 401 responses, `client.ts` auto-refreshes the access token silently

---

## State Architecture

### Legacy slice (still active)
| Slice | State | Source |
|---|---|---|
| `app` (deviceSlice) | `notifications`, `statistics` | Mock — Phase 2 will wire to server |

### New server-wired slices
| Slice | State | Source |
|---|---|---|
| `auth` | `user`, `isAuthenticated`, `loading`, `error` | `POST /auth/login` |
| `deviceApi` | `devices` (Record<id, Device>) | `GET /devices`, WS push |
| `rooms` | `rooms[]` | `GET /rooms` |

---

## Technology Stack

| Layer | Tech |
|---|---|
| Framework | React 18 + Vite |
| Language | TypeScript |
| State | Redux Toolkit |
| Routing | React Router v6 |
| Styling | Tailwind CSS |
| Animation | Framer Motion |
| Charts | (planned Phase 2) |
| HTTP Client | Native `fetch` (wrapped in `api/client.ts`) |
| WebSocket | Native `WebSocket` (wrapped in `api/websocket.ts`) |

---

## Environment Variables

```env
VITE_API_URL=http://localhost:5002/api/v1   # electromation-server base URL
VITE_WS_URL=ws://localhost:5002/ws          # WebSocket endpoint
```

---

## Phase 1 — What's Wired (LIVE)

| Feature | File | API Call |
|---|---|---|
| Login | `Login.tsx` → `loginThunk` | `POST /auth/login` |
| Signup | `Signup.tsx` → `signupThunk` | `POST /auth/signup` |
| Logout | (menu) → `logoutThunk` | `POST /auth/logout` |
| Dashboard home | `Home.tsx` | `GET /devices`, `GET /rooms` |
| Room tabs | `Home.tsx` | derived from `rooms` store |
| Device card power | `Home.tsx` | `POST /devices/:id/features/:fid/value` |
| Light power | `PowerSwitchCard` | `POST /devices/:id/features/:fid/value` |
| Light brightness | `BrightnessDial` | `POST /devices/:id/features/:fid/value` |
| Light scene presets | `Light.tsx` | `POST /devices/:id/features/:fid/value` |
| Real-time updates | `App.tsx` + `wsClient` | WebSocket `DEVICE_STATE_CHANGED` |
| User name/avatar | `Home.tsx` | `auth.user` from store |

---

## Phase 2 — Future Work

| Feature | File(s) to update | Server endpoint |
|---|---|---|
| Color picker (Light) | `Light.tsx` — UI component needed | Already exists: `color` feature |
| Fan device page | `Fan.tsx` | Phase 2 server type |
| TV device page | `TV.tsx` | Phase 2 server type |
| Lock device page | `Lock.tsx` | Phase 2 server type |
| Curtains device page | `Curtains.tsx` | Phase 2 server type |
| Router device page | `Router.tsx` | Phase 2 server type |
| Sprinkler device page | `Sprinkler.tsx` | Phase 2 server type |
| CCTV device page | `CCTV.tsx` | Phase 2 server type |
| Switches device page | `Switches.tsx` | Phase 2 server type |
| Notifications from server | `Notifications.tsx` | `GET /notifications` (Phase 2) |
| Statistics charts | `Statistics.tsx` | `GET /statistics` (Phase 2) |
| Profile picture upload | `ProfileIndex.tsx` | `PATCH /me/picture` |
| Password change | `ChangePassword.tsx` | `PATCH /me/password` |
| Secondary emails | `SecondaryEmails.tsx` | `GET/POST/DELETE /me/emails` |
| Sessions list | `SecuritySettings.tsx` | `GET /auth/sessions` |
| Add Device flow | `AddDevice.tsx` | `POST /devices` |
| Add Room flow | `AddRoom.tsx` | `POST /rooms` |
| Room Manager | `RoomManager.tsx` | `PATCH/DELETE /rooms/:id` |
