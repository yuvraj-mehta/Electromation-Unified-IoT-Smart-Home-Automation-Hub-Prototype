# ESP Firmware Build System

## Firmware Workspace Layout

Root firmware workspace: `esp-firmware/`

Main app variants:

- `dimmable_light/`
- `fan/`
- `motion_sensor/`

Each variant includes:

- `CMakeLists.txt`
- `main/` source directory
- `partitions.csv`
- `sdkconfig`
- many `sdkconfig.defaults.*` profiles

## Build Profile Matrix

Available defaults indicate multi-target and connectivity profile support, including:

- `sdkconfig.defaults.c5_thread`
- `sdkconfig.defaults.c5_wifi_thread`
- `sdkconfig.defaults.c6_thread`
- `sdkconfig.defaults.c6_wifi_thread`
- `sdkconfig.defaults.esp32c2`
- `sdkconfig.defaults.esp32c3`
- `sdkconfig.defaults.esp32c5`
- `sdkconfig.defaults.esp32c6`
- `sdkconfig.defaults.esp32h2`
- `sdkconfig.defaults.esp32s3`

These files represent board/chip plus Thread/Wi-Fi commissioning profile variants.

## Runtime Driver Patterns

From current firmware driver implementations:

- Dimmable light maps Matter level `0-254` into driver brightness `0-100`.
- Fan uses LEDC PWM with configurable GPIO/frequency and power-gated speed output.
- Motion sensor project currently simulates occupancy state from button press callbacks.

## Cluster Coverage in Firmware Code

- Dimmable Light: OnOff, LevelControl.
- Fan: OnOff, FanControl PercentSetting.
- Motion Sensor: OccupancySensing.

## Partitioning and Factory Data

- `partitions.csv` exists per variant and should be preserved in sync with feature growth.
- `factory_data/` and `flash_factory.sh` support factory provisioning workflows.

## Build And Flash Guidance

General lifecycle:

1. Select target project variant.
2. Select matching sdkconfig defaults profile.
3. Build with ESP-IDF toolchain.
4. Flash and monitor serial logs.
5. Commission via backend Matter endpoint.

## Troubleshooting Signals

- PWM not changing: validate GPIO and timer resolution settings in driver.
- Occupancy not updating: verify callback registration and attribute update path.
- Commissioning mismatch: verify selected sdkconfig profile matches transport expectations.

## Related References

- `esp-firmware/dimmable_light/main/app_driver.cpp`
- `esp-firmware/fan/main/app_driver.cpp`
- `esp-firmware/motion_sensor/main/app_driver.cpp`
- `developer-docs/operations/matter-onboarding.md`
- `developer-docs/operations/firmware-guide.md`
