# Matter Fan Firmware

Professional firmware for an ESP32-based fan controller with native Matter support. This device implements the standard Matter Fan device type with discrete speed control and power management.

## 🛠 Technical Specifications

### Hardware Mapping
| Component | GPIO | Details |
|-----------|------|---------|
| PWM Output| Pin 2 | Drives the fan/LED for speed demonstration |
| Button    | Boot | Configured for factory reset / local toggle |
| Status LED| N/A  | PWM Output doubles as status indicator |

### PWM Configuration
- **Frequency**: 5000Hz (Configurable via Kconfig)
- **Resolution**: 8-bit (0-255)
- **Active Level**: High

### Matter Data Model
- **Device Type**: Fan (0x002B)
- **Endpoint ID**: 1
- **Supported Clusters**:
    - **OnOff (0x0006)**: Global power control.
    - **FanControl (0x0202)**: Native speed control (Multi-speed support).
- **Key Attributes**:
    - `PercentSetting` (0x0002): Accepts values 0-100 to set fan speed.

## 🚀 Getting Started

### Prerequisites
- ESP-IDF v5.1.x
- ESP-Matter SDK

### Build and Flash
```bash
# Export environments
. $HOME/esp-idf/export.sh
. $HOME/esp-matter/export.sh

# Build, Erase, Flash, and Monitor
idf.py build erase-flash flash monitor
```

## 🔋 Commissioning
Use the Electromation Hub or any Matter-enabled controller to commission the device.

- **Setup Passcode**: `20202021`
- **Discriminator**: `3840` (0xF00)
- **Pairing Code**: `06491170201` (Manual)

## 🔄 Operation
- **Power**: Toggling the dashboard button will enable/disable the PWM output.
- **Speed**: Adjusting the dial (0-100%) will change the PWM duty cycle accordingly.
- **Auto-Power**: Setting a speed > 0% while the fan is "Off" will automatically turn the fan "On".
