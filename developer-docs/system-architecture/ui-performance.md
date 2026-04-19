# UI & Performance Architecture: Electromation Dashboard

### 🎨 Design System (CSS)
The dashboard follows a strict "premium" design system defined in `src/index.css`.

#### Design Tokens
- **Brand Blue**: `#2e5bf0` — Used for active states, primary buttons, and the hub logo.
- **Card Radius**: `24px` (rounded-3xl).
- **Shadow**: `rgba(0,0,0,0.06)` (soft-shadow).
- **Typography**: Uses modern sans-serif. Sizes are rem-based (e.g., `1.1875rem` for page titles).

#### Component Classes
- `.app-card`: White background, 24px radius, soft shadow, 20px padding.
- `.app-icon-bubble`: 44x44px circular container for Lucide icons.
- `.app-header-icon-btn`: 40x40px translucent white circle used for back/action buttons in the blue header.

---

### ⚛️ State Management (Redux Toolkit)
The dashboard uses Redux as the single source of truth for device states, notifications, and settings.

#### Major Slices
1. **authSlice**: Manages JWT tokens, user profile, and authentication state (persists to localStorage).
2. **deviceApiSlice**: Manages the registry of Matter devices. Integrates with the WebSocket gateway to receive live state updates.
3. **notificationSlice**: Handles real-time alert history.

#### The Real-time Loop
1. **Dispatch**: Action is fired (e.g., `togglePower`).
2. **Optimistic Update**: Redux updates the UI immediately.
3. **API Call**: Axios sends the command to the Node.js server.
4. **Matter SDK**: Server interacts with hardware via IPv6.
5. **WS Broadcast**: Server broadcasts the confirmed state back to all clients.
6. **Redux Sync**: `deviceApiSlice` updates based on the WebSocket `DEVICE_STATE_CHANGED` event.

---

### 🚄 Performance Optimization
- **Framer Motion**: Used for staged entrance animations and fluid tab transitions (via `layoutId`).
- **Axios Interceptors**: Automatic JWT refresh handling ensures zero session downtime.
- **WebSocket Reconnection**: The `api/websocket.ts` client handles automatic binary-exponential backoff for reconnection.
