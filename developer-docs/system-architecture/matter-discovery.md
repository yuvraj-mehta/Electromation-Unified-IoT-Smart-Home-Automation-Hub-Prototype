# Design: Matter Probing & Feature Discovery

This document explains the Hub's specialized logic for identifying and filtering Matter device features (clusters) in a way that remains accurate even across multiple endpoints.

## 🛡️ The "Wait and Probe" Strategy

Matter devices (especially ESP32 nodes) often announce their presence on the network before their internal "application endpoints" are fully populated with clusters.

To prevent "Ghost Features" (e.g., showing a Brightness dial on a simple Power switch), the Hub implements a **10-retry (5 second) probing loop**:

-   It connects to the node.
-   It waits for the node to report its device list.
-   It specifically checks for endpoints with a number **greater than 0**.

## 🚫 Endpoint 0 Exclusion

In the Matter specification, **Endpoint 0** is the "Root Node." It contains diagnostic clusters (Basic Information, Network Commissioning) but does **not** contain functional light or switch controls.

Previously, the Hub was scanning Endpoint 0, seeing no light controls, and defaulting to a "full-featured" light template because it assumed the device was "unknown." **The Hub now explicitly skips Endpoint 0 during feature detection.**

## 🔍 Cluster Verification

We only assign a UI feature (Brightness, Color, etc.) if the corresponding cluster is verified on an application endpoint:

-   **OnOff (0x06)** -> "Power" Toggle
-   **LevelControl (0x08)** -> "Brightness" Dial
-   **ColorControl (0x0300)** -> "Color" Picker
-   **FanControl (0x0202)** -> "Speed" Dial

## 🔄 Safe Mode Fallback

If the Hub completes its 5-second probe and still cannot definitively identify any application clusters, it defaults to a **Safe Fallback**:

-   It assigns only the **OnOff (Power)** template.
-   This ensures the device is still functional as a basic switch while preventing a "buggy" UI with unsupported sliders.
