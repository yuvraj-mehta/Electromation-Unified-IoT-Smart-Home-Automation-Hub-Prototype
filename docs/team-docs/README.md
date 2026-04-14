# Electromation — Team Onboarding Hub
### B.Tech. Minor Project · NIT Patna · CSE 6th Sem · May 2026

---

## 👥 Team & Ownership

| Person | Roll No. | Owns | Folder to Read |
|:-------|:---------|:-----|:---------------|
| **Yuvraj Mehta** | 2306123 | ESP32 Firmware · Matter SDK · Device Commissioning · `matterController.js` | `shared/` → `yuvraj-matter-firmware/` |
| **Priya Kumari** | 2306142 | React Dashboard · Redux · WebSocket Client · UI Components | `shared/` → `priya-dashboard/` |
| **Sachin Singh** | 2306114 | Node.js Server · REST API · SQLite · WebSocket Gateway | `shared/` → `sachin-server/` |

**Supervisor:** Dr. Bhaskar Mondal, Assistant Professor, Dept. of CSE

---

## 📁 Folder Structure

```
team-docs/
│
├── shared/                        ← 📖 EVERYONE reads this first
│   ├── project-overview.md        ← What the project is and how the 3 parts connect
│   ├── setup-guide.md             ← Getting the server + dashboard running (Priya & Sachin)
│   ├── data-flow.md               ← How data travels from browser → server → hardware
│   └── api-reference.md           ← All REST endpoints with request/response examples
│
├── priya-dashboard/               ← 🎨 Priya's domain
│   └── dashboard-guide.md        ← React, Vite, Redux, Axios, WebSocket client, components
│
├── sachin-server/                 ← 🛠️ Sachin's domain
│   └── server-guide.md           ← Express, SQLite, services, routes, WebSocket gateway
│
└── yuvraj-matter-firmware/        ← ⚡ Yuvraj's domain (others don't need to touch this)
    ├── firmware-guide.md          ← ESP-IDF setup, build/flash, commissioning ESP32
    └── matter-controller.md      ← matterController.js deep dive — Matter SDK internals
```

---

## 🚀 Where to Start (by person)

### Priya — Dashboard
1. [`shared/project-overview.md`](./shared/project-overview.md) — understand the whole system
2. [`shared/setup-guide.md`](./shared/setup-guide.md) — get the server + dashboard running
3. [`shared/api-reference.md`](./shared/api-reference.md) — know which endpoints you'll call
4. [`priya-dashboard/dashboard-guide.md`](./priya-dashboard/dashboard-guide.md) — your main reference

### Sachin — Server
1. [`shared/project-overview.md`](./shared/project-overview.md) — understand the whole system
2. [`shared/setup-guide.md`](./shared/setup-guide.md) — get the server running
3. [`shared/data-flow.md`](./shared/data-flow.md) — understand request flows
4. [`sachin-server/server-guide.md`](./sachin-server/server-guide.md) — your main reference
5. [`shared/api-reference.md`](./shared/api-reference.md) — REST API spec

### Yuvraj — Matter + Firmware
1. [`shared/project-overview.md`](./shared/project-overview.md) — overview
2. [`yuvraj-matter-firmware/firmware-guide.md`](./yuvraj-matter-firmware/firmware-guide.md) — ESP-IDF + build + flash
3. [`yuvraj-matter-firmware/matter-controller.md`](./yuvraj-matter-firmware/matter-controller.md) — matterController.js internals

---

## ⚡ Quickstart

```bash
# Terminal 1 — Server (Sachin runs and maintains this)
cd electromation-server
cp .env.example .env   # once only — set JWT_SECRET
npm install            # once only
npm run dev            # → http://localhost:5002

# Terminal 2 — Dashboard (Priya runs and maintains this)
cd electromation-dashboard
npm install            # once only
npm run dev            # → http://localhost:5173
```

> **ESP32 firmware** is Yuvraj's responsibility. Priya and Sachin do not need ESP-IDF installed.

---

## 🔑 Key Facts for Everyone

1. Server runs on **port 5002**, dashboard on **port 5173** — start both simultaneously.
2. First run creates the SQLite database automatically — no setup needed.
3. The Matter SDK initialises in the **background** (~8s after start) — device endpoints return `503` until ready. This is by design.
4. **Never commit `.env`** — it contains the `JWT_SECRET`.
5. The database file (`data/electromation.db`) is not in Git — ask Yuvraj for a seed if needed.
