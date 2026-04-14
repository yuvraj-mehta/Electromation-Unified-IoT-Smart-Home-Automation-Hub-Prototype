# 05. Firmware Guide — `esp-firmware`

> **This guide is primarily for Sachin.** You need a physical ESP32 DevKit board and a Mac/Linux machine.

---

## What's in This Folder

```
esp-firmware/
├── dimmable_light/     ← Matter light firmware (power + brightness + color)
├── fan/                ← Matter fan firmware (power + speed presets)
└── switch_copy/        ← Simple OnOff reference project (learn from this first)
```

---

## Prerequisites

You need the **Espressif IoT Development Framework (ESP-IDF)** installed.

### Install ESP-IDF (Mac)

```bash
# 1. Install prerequisites via Homebrew
brew install cmake ninja dfu-util python3

# 2. Clone ESP-IDF v5.x (the version this firmware uses)
mkdir -p ~/esp
cd ~/esp
git clone --recursive https://github.com/espressif/esp-idf.git
cd esp-idf
git checkout v5.1     # or latest v5.x stable

# 3. Run the install script (installs toolchain and Matter SDK components)
./install.sh esp32

# 4. Set up environment variables (run this in every new terminal)
. ~/esp/esp-idf/export.sh
```

> **Tip:** Add `. ~/esp/esp-idf/export.sh` to your `~/.zshrc` so you don't have to run it every time.

---

## Understanding the Firmware Structure

Each project (e.g., `dimmable_light/`) has this standard ESP-IDF layout:

```
dimmable_light/
├── main/
│   ├── CMakeLists.txt          ← Lists which .cpp files to compile
│   └── app_main.cpp            ← YOUR CODE STARTS HERE
├── CMakeLists.txt              ← Top-level build config
├── partitions.csv              ← Flash memory partition layout
└── sdkconfig                  ← Build-time configuration (chip, flash size, Matter settings)
```

---

## How the Firmware Works

### The Matter Device Loop

```
ESP32 boots
    │
    ▼
Matter SDK initialises (reads credentials from flash)
    │
    ├── First boot (no credentials stored)?
    │       │
    │       ▼
    │   Starts BLE advertising with the pairing code
    │   Waits for the hub to commission it...
    │       │
    │       ▼
    │   Hub performs PASE → CASE handshake (automatic)
    │   Device receives Wi-Fi credentials + operational certificate
    │   Switches from BLE to Wi-Fi
    │   Joins the Matter fabric
    │
    └── Subsequent boots (credentials in flash)?
            │
            ▼
        Connects directly to Wi-Fi + Matter fabric
        Starts responding to cluster commands
```

### Matter Clusters Used

**dimmable_light:**
| Cluster | Cluster ID | What it controls |
|:--------|:-----------|:-----------------|
| `OnOff` | 0x0006 | Power on/off |
| `LevelControl` | 0x0008 | Brightness (0–254) |
| `ColorControl` | 0x0300 | Hue + Saturation (RGB color) |

**fan:**
| Cluster | Cluster ID | What it controls |
|:--------|:-----------|:-----------------|
| `OnOff` | 0x0006 | Power on/off |
| `FanControl` | 0x0202 | Speed (Low/Med/High) |

---

## Building and Flashing

```bash
# 1. Set up ESP-IDF environment (in every new terminal)
. ~/esp/esp-idf/export.sh

# 2. Navigate to the firmware project
cd esp-firmware/dimmable_light    # or /fan

# 3. Set the target chip
idf.py set-target esp32

# 4. (Optional) Configure settings
idf.py menuconfig
# Navigate to: Component config → CHIP_DEVICE_CONFIG_USE_TEST_SETUP_PIN_CODE
# Set the pairing code (default: 20202021)

# 5. Build the firmware
idf.py build

# 6. Flash to ESP32 (replace /dev/cu.usbserial-XXX with your actual port)
idf.py -p /dev/cu.usbserial-XXX flash

# 7. Monitor serial output (for debugging)
idf.py -p /dev/cu.usbserial-XXX monitor
```

### Finding Your ESP32 Port (Mac)
```bash
ls /dev/cu.*
# Look for something like: /dev/cu.usbserial-0001 or /dev/cu.SLAB_USBtoUART
```

---

## Commissioning the Device (After Flashing)

Once the ESP32 is flashed and running, you need to "commission" it — pair it with the Electromation server.

1. Make sure the **server is running** (`npm run dev` in `electromation-server/`)
2. Make sure the ESP32 is powered on and advertising via BLE
3. Open the dashboard at `http://localhost:5173`
4. Click **"+" → "Add Device"**
5. Enter the **pairing code** (default: `20202021` — change this in `menuconfig` for production)
6. The server will discover the device via BLE, complete the handshake, and register it

After commissioning, the device appears in the dashboard and can be controlled.

---

## Monitoring Serial Output

When debugging, the serial monitor shows what the ESP32 is doing:
```bash
idf.py -p /dev/cu.usbserial-XXX monitor
```

Look for:
- `I (xxx) esp_matter: Initializing Matter` — SDK starting
- `I (xxx) chip[BLE]: BLE advertising started` — ready to commission
- `I (xxx) chip[ZCL]: received command: OnOff::On` — receiving a command from the server
- `I (xxx) chip[ZCL]: LevelControl::MoveToLevel: level=200` — receiving brightness command

Press **Ctrl+]** to exit the monitor.

---

## Resetting a Device (Clear Commission Credentials)

If you want to recommission a device (or it's stuck):
```bash
# Erase all flash memory (removes stored credentials)
idf.py -p /dev/cu.usbserial-XXX erase-flash

# Then re-flash the firmware
idf.py -p /dev/cu.usbserial-XXX flash
```

You can also do a factory reset from the server dashboard: go to the device → Settings → Remove Device.

---

## Common Firmware Problems

| Problem | Fix |
|:--------|:----|
| BLE advertising not starting | Check `idf.py monitor` for errors; try erasing flash and re-flashing |
| Commission fails midway | Ensure both ESP32 and server machine are on the same Wi-Fi network |
| Device shows offline in dashboard after reboot | Normal — the device will reconnect within ~10 seconds |
| `idf.py: command not found` | Run `. ~/esp/esp-idf/export.sh` first |
| Build errors about missing components | Re-run `idf.py` from inside the project folder |
