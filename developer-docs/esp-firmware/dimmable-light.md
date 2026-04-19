# Matter Dimmable Light Firmware

Professional firmware for an ESP32-based light controller with native Matter support. This device implements the standard Matter Dimmable Light device type with power and brightness control.

## 🛠 Technical Specifications

### Hardware Mapping

| Component  | GPIO  | Details                                     |
| ---------- | ----- | ------------------------------------------- |
| PWM Output | Pin 2 | Drives the LED for dimming demonstration    |
| Button     | Boot  | Configured for factory reset / local toggle |

### PWM Configuration

- **Frequency**: 5000Hz (Configurable via Kconfig)
- **Resolution**: 8-bit (0-255)
- **Active Level**: High

### Matter Data Model

- **Device Type**: Dimmable Light (0x0101)
- **Endpoint ID**: 1
- **Supported Clusters**:
  - **OnOff (0x0006)**: Global power control.
  - **LevelControl (0x0008)**: Brightness control.
- **Key Attributes**:
  - `OnOff` (0x0000): Boolean (ON/OFF).
  - `CurrentLevel` (0x0000): 0-254 scaled to PWM duty cycle.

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
- **Brightness**: Adjusting the dial (0-100%) will change the PWM duty cycle accordingly (remapped from Matter's 0-254 range).
- **Auto-Power**: Like standard smart bulbs, setting a brightness > 0% while the light is "Off" will automatically turn the light "On."

---

**Main Documentation**: [Firmware Guide](../operations/firmware-guide.md)
