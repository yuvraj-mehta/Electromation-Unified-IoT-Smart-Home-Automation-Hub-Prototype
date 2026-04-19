# Guide: ESP32 Light Firmware

This guide describes how to build and flash the Matter-compatible light firmware projects provided in this repository.

## 💡 Benchmark Projects

### 1. `switch_copy` (On/Off Switch)

- **Capabilities**: Power Only (True/False).
- **Matter Cluster**: OnOff (0x06).
- **Dashboard Feature**: A simple toggle switch.
- **Best For**: Simple smart switches or basic lights.

### 2. `dimmable_light` (Dimmable Light)

- **Capabilities**: Power + Brightness (0-100%).
- **Matter Clusters**: OnOff, LevelControl (0x08).
- **Dashboard Feature**: A circular brightness dial.
- **Note on Color**: This specific example firmware does **not** support RGB/ColorControl. The Hub's color picker will remain visible but will have no effect on this specific hardware.
- **Implementation Note**: Uses a remapping logic to translate Matter's 0-254 scale into the ESP32's internal 0-100 PWM scale.

### 3. `fan` (PWM Fan Controller)

- **Capabilities**: Power + Speed (0-100%).
- **Matter Clusters**: OnOff, LevelControl (0x08).
- **Mapping**: The Hub identifies this as a Fan and maps the `LevelControl` cluster to the `SpeedDial` presets.
- **Dashboard Feature**: Power switch + fan speed dial.
- **Implementation Note**: Drives an external motor controller using ESP32 LEDC PWM. Default boot state is off for safety.

### 4. `motion_sensor` (PIR Occupancy Sensor)

- **Capabilities**: Read-only occupancy state reporting.
- **Matter Device Type**: Occupancy Sensor (0x0107).
- **Matter Cluster**: OccupancySensing (0x0406).
- **Mapping**: The Hub maps this to sensor `motion` feature semantics (`ON/OFF` -> `Occupied/Clear`).
- **Dashboard Feature**: Dedicated PIR sensor page with occupancy-first status cards.
- **Implementation Note**: Uses a simulated PIR trigger via the boot button for local testing.

### 5. `lock` (Matter Door Lock)

- **Capabilities**: Lock/Unlock state + latch control.
- **Matter Cluster**: DoorLock (0x0101).
- **Dashboard Feature**: Security-first lock toggle with biometric confirmation prompt.
- **Implementation Note**: Drives a high-torque servo motor. Uses a 2-second pulse to ensure latch engagement before entering low-power sleep.

---

## 🔌 Hardware Pinout Configuration (Default)

The following GPIO assignments are optimized for the **ESP32-DevKitC**. Verify your schematic before flashing.

| Component | Function | GPIO | Logic |
|:---|:---|:---|:---|
| **Status LED** | System Boot/Pairing Indicator | 2 | Active High |
| **Reset Button** | Factory Reset (Hold 5s) | 0 | Pull-up |
| **Light PWM** | LED Dimming Output | 5 | Active High |
| **Fan PWM** | Motor Speed Control | 18 | Active High |
| **PIR Input** | Motion Detection (Digital) | 27 | Interrupt Driven |
| **Lock Servo** | PWM Signal (50Hz) | 13 | Pulse-coded |

---

## 🛠️ Flashing Instructions

### Prerequisites

- ESP-IDF (v5.1+ recommended).
- `esp-matter` SDK.

### Step 1: Set Your Target Chip

You MUST set the target based on the chip you are actually using:

- **Classic ESP32**: `idf.py set-target esp32`
- **ESP32-C3**: `idf.py set-target esp32c3`

### Step 2: Build & Flash

Run the following command in the project directory:

```bash
idf.py build erase-flash flash monitor
```

> [!TIP]
> Always use `erase-flash` if you are re-pairing the device to ensure old Matter fabric data is cleared from the NVS (Non-volatile storage).

> [!NOTE]
> For `motion_sensor`, commissioning is fail-safe sensitive. If pairing appears to succeed and then rolls back after ~60 seconds, reset/re-pair after clearing prior fabric state and verify the controller completes the full commissioning flow.

---

## ⚙️ Technical Internal Logic

### Driver Scaling (Matter to Hardware)

Matter uses a **0-254** range for brightness/speed. Most ESP32 drivers (PWM) use a bit-depth (e.g., 8-bit = 0-255).
The Electromation firmware uses a `REMAP_TO_RANGE` macro to ensure exact precision:

- **0% Matter** (0) -> **0% PWM** (0)
- **100% Matter** (254) -> **100% PWM** (255)

### Safe-Boot Defaults

For safety (especially with Fans), the firmware defaults to **OFF** upon boot, regardless of the last saved state in NVS. This prevents high-current devices from starting unexpectedly after a power outage.

### PIR Occupancy Semantics

- `OccupancySensing.Occupancy = 1` is treated as `ON` at transport level and rendered as `Occupied` in the dashboard.
- `OccupancySensing.Occupancy = 0` is treated as `OFF` and rendered as `Clear`.
- PIR motion firmware uses occupancy reporting only (no writable power/brightness attributes).

## 🛠️ Debugging & Troubleshooting Flow

If a device fails to appear on the Dashboard after flashing, follow this systematic audit:

### 1. UART Console Audit
Monitor the output (`idf.py monitor`) and look for the following "Hot" messages:
- `E (xxx) CHIP: Secure Session establishment failed`: This indicates an old commission attempt exists. **Fix**: Run `idf.py erase-flash`.
- `I (xxx) CHIP-ID: Found device in NVS`: Device successfully loaded previous Wi-Fi credentials.
- `I (xxx) CHIP-DL: BLE advertisement started`: Device is waiting for the Hub to initiate commissioning.

### 2. mDNS Discovery Check
The Hub uses mDNS to find commissioned devices.
- Run `avahi-browse -rt _matter._tcp` on the Hub console.
- If the device is not listed, verify it is on the **same 2.4GHz SSID** as the Hub.

### 3. Verification Commands (CLI)
Once paired, you can ping the device using its Matter Node ID via the Hub's terminal:
```bash
# Get node status
matter-tool status --node-id 3
```

---

**Next Step**: Learn how the firmware bridges Matter to hardware in the **[Matter Onboarding Guide](matter-onboarding.md)**.
