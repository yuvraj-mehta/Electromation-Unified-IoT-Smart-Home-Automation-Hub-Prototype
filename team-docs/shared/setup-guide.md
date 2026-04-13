# Setup Guide — Getting the Project Running
> **For: Priya & Sachin** — This guide covers the server and dashboard only.
> ESP32 firmware setup → see [`../yuvraj-matter-firmware/firmware-guide.md`](../yuvraj-matter-firmware/firmware-guide.md) (Yuvraj handles this).

## Prerequisites
Install these once on your machine before anything else.

| Tool | Version Needed | Install |
|:-----|:---------------|:--------|
| **Node.js** | 18 or higher | [nodejs.org](https://nodejs.org) — download LTS |
| **npm** | comes with Node.js | — |
| **Git** | any recent version | [git-scm.com](https://git-scm.com) |

Check your versions:
```bash
node --version    # should say v18.x.x or higher
npm --version     # should say 9.x or higher
```

> **That's it for Priya and Sachin.** No other tools needed.
> Yuvraj additionally needs ESP-IDF — see `yuvraj-matter-firmware/firmware-guide.md`.

---

## Step 1 — Get the Code

```bash
# Clone the repository (ask Yuvraj for the repo link)
git clone <repository-url>
cd home-automation-matter
```

Or, if Yuvraj shared a zip, just extract it. The folder should look like:
```
home-automation-matter/
├── electromation-server/
├── electromation-dashboard/
├── esp-firmware/
├── team-docs/
└── academic-record/
```

---

## Step 2 — Set Up the Server

```bash
cd electromation-server

# 1. Install dependencies
npm install

# 2. Create your environment file (MUST do this before running)
cp .env.example .env
```

Open `.env` in any text editor. It looks like this:
```env
PORT=5002
NODE_ENV=development
JWT_SECRET=change-me-to-a-long-random-secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=365d
SQLITE_PATH=./data/electromation.db
UPLOADS_DIR=./uploads
MATTER_SERVER_URL=http://localhost:5001
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```

**You must change `JWT_SECRET`** to any long random string (e.g. `mySuperSecretKey12345`).
Everything else can stay as-is for development.

```bash
# 3. Start the server
npm run dev
```

You should see:
```
✅ Electromation API Server running on port 5002
   REST:      http://localhost:5002/api/v1
   WebSocket: ws://localhost:5002/ws?token=<access_token>
[Matter] Starting Matter stack in background…
✅ [DB] Schema initialized
```

**Test it:** Open `http://localhost:5002/api/v1/ping` in your browser. You should see `{"status":"ok"}`.

---

## Step 3 — Set Up the Dashboard

Open a **new terminal** (keep the server running):

```bash
cd electromation-dashboard

# 1. Install dependencies
npm install

# 2. Start the dashboard
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in XXX ms

  ➜  Local:   http://localhost:5173/
```

Open `http://localhost:5173` in your browser. You should see the Electromation login page.

---

## Step 4 — Create Your Account

1. Click **"Sign Up"** on the login page
2. Fill in your name, email, and password
3. You'll be redirected to the home dashboard

> **Note:** Each teammate should create their own account. Accounts are stored in the local SQLite database on whoever's machine the server is running.

---

## Common Problems & Fixes

### `npm install` fails
```bash
# Clear npm cache and try again
npm cache clean --force
npm install
```

### `Cannot find module` error on server start
Make sure you're in the right folder (`electromation-server`) and ran `npm install` first.

### Dashboard shows "Connection Error"
- Make sure the **server is running** in another terminal on port 5002
- Check that `.env` has `CORS_ORIGINS=http://localhost:5173`

### Database error on first boot
The `data/` folder and database file are created automatically. If you see a DB error, check that the `data/` folder exists:
```bash
mkdir -p electromation-server/data
```

### Matter says it failed to initialize
This is normal if you don't have an ESP32 connected. The rest of the system (login, rooms, notifications) still works fully. Device control endpoints will return `503 Matter not ready` until an ESP32 is commissioned.

---

## File You Should NEVER Edit
- `electromation-server/data/electromation.db` — the live database (modify only through the app/API)
- `electromation-server/.env` — contains your secrets, never commit this to Git
- `node_modules/` — managed by npm, never touch manually
