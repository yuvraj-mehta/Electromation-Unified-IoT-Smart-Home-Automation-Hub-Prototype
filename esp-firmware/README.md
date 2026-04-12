# Electromation Hardware: ESP32 Matter Firmware

This directory contains the source code for the Matter-compatible hardware devices used with the Electromation Hub. All projects are built using **ESP-IDF** and the **ESP-Matter SDK**.

## 🏗️ Core Architecture (The "App" Pattern)
Every firmware project follows a standardized structural pattern to ensure code reuse and clarity:

-   **`main/app_main.cpp`**: The Matter entry point. It creates the **Matter Node**, provisions **Endpoints**, and registers the **Attribute Callback**.
-   **`main/app_driver.cpp`**: The hardware abstraction layer. It initializes peripherals (GPIO, PWM, ADC) and maps Matter commands to physical outputs.
-   **`main/app_priv.h`**: Shared private definitions, default configurations, and function prototypes.

## 📁 Projects Index

| Project Name | Device Type | Matter ID | Key Features |
|:---|:---|:---|:---|
| **[fan](file:///Users/yuvrajmehta/Desktop/home-automation-matter/esp-firmware/fan/)** | Fan | `0x002B` | 8-bit PWM speed control, Multi-speed support. |
| **[dimmable_light](file:///Users/yuvrajmehta/Desktop/home-automation-matter/esp-firmware/dimmable_light/)** | Dimmable Light | `0x0101` | OnOff + LevelControl, PWM dimming resolution. |

## 🛠️ Global Prerequisites
To develop or build any of these projects, your environment must have:
1.  **ESP-IDF v5.1.x**: The official Espressif IoT Development Framework.
2.  **ESP-Matter SDK**: The layer that provides Matter protocol bindings for ESP32.

### Environment Setup
```bash
# Export IDF (Change path to your location)
. $HOME/esp-idf/export.sh

# Export Matter SDK (Change path to your location)
. $HOME/esp-matter/export.sh
```

## ⚙️ Shared Kconfig Settings
We use Kconfig to customize hardware without changing source code. Look for these in `idf.py menuconfig`:
*   `CONFIG_FAN_PWM_GPIO`: Target pin for fan/light output.
*   `CONFIG_FAN_PWM_FREQUENCY_HZ`: Frequency for the PWM driver.
*   `CONFIG_ENABLE_CHIP_SHELL`: Enables the Matter CLI for debugging over serial.

---
**Next Step**: Read the specific README for your target device (e.g., [fan/README.md](file:///Users/yuvrajmehta/Desktop/home-automation-matter/esp-firmware/fan/README.md)) or check the **[Firmware Architecture Deep-Dive](file:///Users/yuvrajmehta/Desktop/home-automation-matter/docs/study-material/09-firmware-architecture.md)**.
