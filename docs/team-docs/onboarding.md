# Onboarding Guide: Electromation Development

Welcome to the **Electromation Hub** engineering team. This guide will take you from a fresh clone to your first hardware-synced feature.

---

## 🏗️ 1. Environment Baseline
Every workstation must match these versions exactly to avoid "Works on my machine" syndrome:

- **Node.js**: `v20.x`+ (LTS)
- **C++ Compiler**: `clang` (Mac) or `gcc` (Linux) — required for Matter SDK compilation.
- **Matter SDK**: `connectedhomeip` (synced via git submodules).

### Setup Command
```bash
# Clone and initialize
git clone https://github.com/yuvraj-mehta/electromation-hub.git
cd electromation-hub

# Install all sub-projects
npm install --prefix electromation-server
npm install --prefix electromation-dashboard
```

---

## 📡 2. The Local Development Loop
To develop features, you need three parallel processes running:

1. **Backend**: `npm run dev` in `electromation-server`. (Port 5002)
2. **Frontend**: `npm run dev` in `electromation-dashboard`. (Port 5173)
3. **Firmware (Optional)**: If testing hardware, use `idf.py build flash monitor` in `esp-firmware/dimmable_light`.

---

## 🛤️ 3. Creating a New Feature
Follow the **Parity First** protocol for every new device/feature:

### Step A: Model the Data
Add the new cluster mapping in `electromation-server/src/db/schema.js`. Ensure you define the `min_value`, `max_value`, and `unit` for the feature.

### Step B: Wiring the Logic
1. **Service**: Add a handler in `device.service.js` to process the incoming UI command.
2. **Controller**: Map the internal command to the Matter bridge in `src/matter/modules/*`.
3. **Redux**: Update the dashboard `deviceApiSlice.ts` to include the new feature type.

---

## 🚨 4. Common Pitfalls
- **Matter Initialization**: The server takes ~8s to boot. If the UI shows "No Devices," check the backend logs for `✅ [Matter] SDK Ready`.
- **WebSocket Auth**: If real-time updates fail, check that your `localStorage` contains a valid `accessToken`. The WS gateway rejects unauthenticated connections immediately.

---
**Prepared by**: Yuvraj Mehta (System Architect)
