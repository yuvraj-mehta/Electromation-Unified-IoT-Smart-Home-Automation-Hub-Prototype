# PIR Sensor Firmware

Professional firmware for an ESP32-based PIR occupancy sensor with native Matter support. This device implements the Matter OccupancySensing device type and reports occupancy changes over Matter.

## 🛠 Technical Specifications

### Hardware Mapping

| Component         | GPIO | Details                                       |
| ----------------- | ---- | --------------------------------------------- |
| PIR trigger input | Boot | Simulated occupancy trigger for local testing |
| Boot button       | Boot | Configured for factory reset                  |

### Matter Data Model

- **Device Type**: Occupancy Sensor (0x0107)
- **Endpoint ID**: 1
- **Supported Clusters**:
  - **OccupancySensing (0x0406)**: Occupancy state reporting.
- **Key Attributes**:
  - `Occupancy` (0x0000): Boolean occupancy state.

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

- **Occupancy**: Pressing the physical button toggles the simulated PIR occupancy state between occupied and unoccupied.
- **Matter state**: The device reports occupancy through the Matter `OccupancySensing` cluster.
- **Commissioning**: Use a Matter controller or the Electromation Hub to commission the device and observe occupancy updates.

---

**Main Documentation**: [Firmware Guide](file:///Users/yuvrajmehta/Desktop/home-automation-matter/docs/operations/firmware-guide.md)
