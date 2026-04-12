# Guide: ESP32 Light Firmware

This guide describes how to build and flash the Matter-compatible light firmware projects provided in this repository.

## 💡 Benchmark Projects

### 1. `switch_copy` (On/Off Switch)
-   **Capabilities**: Power Only (True/False).
-   **Matter Cluster**: OnOff (0x06).
-   **Dashboard Feature**: A simple toggle switch.
-   **Best For**: Simple smart switches or basic lights.

### 2. `dimmable_light` (Dimmable Light)
-   **Capabilities**: Power + Brightness (0-100%).
-   **Matter Clusters**: OnOff, LevelControl (0x08).
-   **Dashboard Feature**: A circular brightness dial.
-   **Note on Color**: This specific example firmware does **not** support RGB/ColorControl. The Hub's color picker will remain visible but will have no effect on this specific hardware.
-   **Implementation Note**: Uses a remapping logic to translate Matter's 0-254 scale into the ESP32's internal 0-100 PWM scale.

### 3. `fan` (PWM Fan Controller)
-   **Capabilities**: Power + Speed (0-100%).
-   **Matter Clusters**: OnOff, LevelControl (0x08). 
-   **Mapping**: The Hub identifies this as a Fan and maps the `LevelControl` cluster to the `SpeedDial` presets.
-   **Dashboard Feature**: Power switch + fan speed dial.
-   **Implementation Note**: Drives an external motor controller using ESP32 LEDC PWM. Default boot state is off for safety.

---

## 🛠️ Flashing Instructions

### Prerequisites
-   ESP-IDF (v5.1+ recommended).
-   `esp-matter` SDK.

### Step 1: Set Your Target Chip
You MUST set the target based on the chip you are actually using:

-   **Classic ESP32**: `idf.py set-target esp32`
-   **ESP32-C3**: `idf.py set-target esp32c3`

### Step 2: Build & Flash
Run the following command in the project directory:

```bash
idf.py build erase-flash flash monitor
```

> [!TIP]
> Always use `erase-flash` if you are re-pairing the device to ensure old Matter fabric data is cleared from the NVS (Non-volatile storage).

---

## ⚙️ Technical Internal Logic

### Driver Scaling (Matter to Hardware)
Matter uses a **0-254** range for brightness/speed. Most ESP32 drivers (PWM) use a bit-depth (e.g., 8-bit = 0-255).
The Electromation firmware uses a `REMAP_TO_RANGE` macro to ensure exact precision:
- **0% Matter** (0) -> **0% PWM** (0)
- **100% Matter** (254) -> **100% PWM** (255)

### Safe-Boot Defaults
For safety (especially with Fans), the firmware defaults to **OFF** upon boot, regardless of the last saved state in NVS. This prevents high-current devices from starting unexpectedly after a power outage.

## 🛠️ Kconfig Customization
Use `idf.py menuconfig` to customize the behavior without modifying code. Key options are under **"Electromation Configuration"**:

| Option | Default | Description |
|:---|:---|:---|
| `CONFIG_FAN_PWM_GPIO` | 2 | The GPIO pin for PWM output. |
| `CONFIG_FAN_PWM_FREQ` | 5000 | PWM frequency in Hz. |
| `CONFIG_FAN_ACTIVE_HIGH`| True | Set to false for active-low drivers. |
| `CONFIG_RESET_BTN_GPIO`| 0 | GPIO for the factory reset button. |

---
**Next Step**: Learn how the firmware bridges Matter to hardware in the **[Firmware Architecture Deep-Dive](file:///Users/yuvrajmehta/Desktop/home-automation-matter/docs/study-material/09-firmware-architecture.md)**.
