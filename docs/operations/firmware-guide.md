# Guide: ESP32 Bulb Firmware

This guide describes how to build and flash the Matter-compatible light bulb firmware projects provided in this repository.

## 💡 Benchmark Projects

### 1. `light_copy` (On/Off Bulb)
-   **Capabilities**: Power Only (True/False).
-   **Matter Cluster**: OnOff (0x06).
-   **Dashboard Feature**: A simple toggle switch.
-   **Best For**: Simple smart switches or basic bulbs.

### 2. `dimmable_light` (Dimmable Bulb)
-   **Capabilities**: Power + Brightness (0-100%).
-   **Matter Clusters**: OnOff, LevelControl (0x08).
-   **Dashboard Feature**: A circular brightness dial.
-   **Implementation Note**: Uses a remapping logic to translate Matter's 0-254 scale into the ESP32's internal 0-100 PWM scale.

### 3. `fan` (PWM Fan Controller)
-   **Capabilities**: Power + Speed (0-100%).
-   **Matter Clusters**: OnOff, LevelControl (0x08).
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

## ⚙️ Customizing the GPIO
If your LED or fan driver is connected to a different pin, you can change it in project configuration. For the fan firmware, use the Kconfig options in **`main/Kconfig.projbuild`**:

```cpp
CONFIG_FAN_PWM_GPIO
CONFIG_FAN_PWM_FREQUENCY_HZ
CONFIG_FAN_PWM_ACTIVE_HIGH
```
