# Comprehensive Matter Onboarding Guide

# 01: Matter Fundamentals — The Data Model

To understand how the Electromation Hub communicates with hardware, you must first understand the **Matter Data Model**. Matter organizes information in a hierarchical structure:

## 1. The Hierarchy
Matter devices are structured in a tree-like hierarchy:

- **Node**: A physical device (e.g., an ESP32 light light or this Hub). Each node has a unique `NodeID`.
- **Endpoint**: A logical component within a node. 
    - *Example*: A multi-gang switch is **one Node** with **multiple Endpoints** (EP1, EP2, etc.).
    - **Endpoint 0** is special: It is the "Root Node" used for diagnostics and networking. The Hub skips this for UI controls.
- **Cluster**: A specific "capability" or service (e.g., `OnOff`, `LevelControl`). Clusters live on Endpoints.
- **Attribute**: A piece of state inside a cluster (e.g., the `OnOff` attribute is either `true` or `false`).
- **Command**: An action you can tell a cluster to perform (e.g., the `toggle()` command).

## 2. Interaction Model
How does the Hub talk to a device? Matter uses four primary interactions:

1. **Read**: Ask for the current value of an attribute (e.g., "Is the light on?").
2. **Write**: Directly set an attribute value (used for configuration).
3. **Invoke**: Call a command (e.g., "Turn the light OFF").
4. **Subscribe**: Ask the device to push updates whenever an attribute changes. **The Electromation Hub uses this for real-time state syncing.**

## 3. The Fabric
A **Fabric** is a virtual private network of Matter devices that share a common "Root of Trust" (security certificates).
- The Electromation Hub acts as the **Controller** of the fabric.
- When you "Commission" a device, you are adding it to the Hub's fabric.

---

### Key Takeaway for Developers:
In the Electromation codebase, we map these concepts to a **Trait Model**:
- **Device (Node)** maps to the `devices` table.
- **Endpoint + Cluster** maps to the `device_features` table.

> [!TIP]
> Always think in terms of Cluster IDs. For example, `0x06` is the universal ID for `OnOff`.

**Next Steps**: ***02: Hub Architecture***

---

### 📚 Further Reading & Citations
- **Official Specification**: [CSA: Matter Technical Overview](https://csa-iot.org/all-solutions/matter/faq/)
- **Core Concepts**: [Google Home: Matter Data Model](https://developers.home.google.com/matter/guide/data-model)
- **Deep Dive**: [Nordic Semiconductor: Matter Basics](https://docs.nordicsemi.com/bundle/nrf-connect-sdk-doc/page/nrf/ug_matter_testing.html)
- **Official Repository**: [ConnectedHomeIP GitHub (Project CHIP)](https://github.com/project-chip/connectedhomeip)


---

# 02: Hub Architecture — Inside the Matter Modules

The Electromation Hub uses the **Matter.js** (Project CHIP) library to provide an embedded Matter stack. Current runtime logic is split across `electromation-server/src/matter/modules/*` and re-exported from `src/matter/index.js`.

## 1. The Lifecycle

### Initialization (`initMatter`)
When the server starts:
1. It loads necessary Matter modules (Lazy loading to save memory).
2. It sets up a **StorageService** backed by SQLite `matter_storage` to persist fabric information (so devices stay paired after a restart).
3. It starts a `CommissioningController`.
4. It calls `handleNode()` for every device that was previously paired.

### Node Connectivity (`handleNode`)
Connecting to a device involves:
- **Binding**: Creating a secure connection (CASE) to the device's Node ID.
- **Discovery**: Asking the device for its list of Endpoints and Clusters.
- **Syncing**: Calling `syncInitialState()` to fetch current values (Is it ON? What's the brightness?).

## 2. Event-Driven State Flow

The Hub doesn't constantly poll devices. Instead, it **subscribes** to changes:

```mermaid
sequenceDiagram
    participant HW as Hardware (Matter Node)
    participant SDK as MatterController.js
    participant DB as SQLite (DB)
    participant WS as WebSocket Gateway
    participant Dashboard as React UI

    HW->>SDK: Attribute Update (e.g. OnOff changed to ON)
    SDK->>SDK: processStateUpdate()
    SDK->>DB: UPDATE device_features SET value = 'ON'
    SDK->>WS: Broadcast DEVICE_STATE_CHANGED
    WS->>Dashboard: Incoming Redux Update
```

## 3. The Threading / Process Model
Electromation runs the Matter stack in the **same process** as the Express server. While convenient, this is why we use **debouncing** on the frontend for sliders. High-frequency Matter updates can saturate the Node.js event loop if not handled carefully.

---

### Key Takeaway for Developers:
If you need to add a new device type, you will likely need to:
1. Add the Cluster definition to the `loadMatterModules` function.
2. Update `listenToStateChange` to handle the new cluster's attributes.

**Next Steps**: ***03: Commissioning Flow***

---

### 📚 Further Reading & Citations
- **SDK Component**: [Matter.js GitHub Repository](https://github.com/project-chip/matter.js)
- **API Reference**: [Matter.js API Documentation](https://github.com/project-chip/matter.js/tree/main/packages/matter.js)
- **Architecture**: [Google Home: Controllers & Ecosystems](https://developers.home.google.com/matter/guide/architecture)
- **Case Study**: [Building a Matter Controller with Node.js](https://github.com/project-chip/matter.js/tree/main/packages/matter.js-examples)


---

# 03: Commissioning Flow — Adding Devices

"Commissioning" is the Matter term for **Pairing**. It is a multi-step security handshake that ensures only authorized users can control a device.

## 1. The 11-Digit Pairing Code
Devices often provide an **11-digit manual code** (or a QR code). 
- *Electromation implementation*: We take this code in the `commissionDevice(pairingCode)` function.
- The Hub decodes this to find the **Discriminator** (used to find the device on the network) and the **Passcode** (used for security).

## 2. Discovery Methods
Matter devices can be discovered via:
- **Bluetooth (BLE)**: Used for initial setup. Most ESP32-based hardware starts in BLE mode.
- **DNS-SD (IP)**: Used if the device is already on the Wi-Fi network but not yet commissioned to this specific Hub.

**Electromation Strategy**: The Hub first tries to pair over **BLE**. If that fails (e.g., the server laptop doesn't have Bluetooth enabled or the device is out of range), it automatically falls back to **IP-based discovery**.

## 3. The Security Handshake (PASE)
Once discovered, the Hub and Device perform **PASE** (Password Authenticated Session Establishment).
1. The Hub sends a random challenge.
2. The Device proves it knows the Passcode (from the pairing code).
3. Encryption keys are exchanged.

## 4. The Certificate Exchange
The Hub assigns a unique **Operational Node ID** and gives the device a certificate. From this point on, the device is part of the "Electromation Fabric" and no longer needs the 11-digit code to talk to the Hub.

## 5. Probing (The Electromation "Secret Sauce")
After pairing, the Hub doesn't immediately know what the device is. It performs a **"Wait and Probe"** loop:
- It connects to the Node.
- It scans all endpoints.
- It **skips Endpoint 0** (diagnostics).
- It looks for functional clusters (like `OnOff`).
- **Discovery Delay**: We wait 5 seconds because some hardware takes time to "boot up" its list of application clusters after a fresh pairing.

---

### Key Takeaway for Developers:
The commissioning flow is the most fragile part of the system. If it fails, check:
1. Is the device in pairing mode? (Usually a blinking LED).
2. Is the 11-digit code exactly correct?
3. Is your Hub's Bluetooth or network accessible?

**Next Steps**: ***04: Device Mapping***

---

### 📚 Further Reading & Citations
- **Vendor Guide**: [Espressif: Commissioning a Matter Device](https://docs.espressif.com/projects/esp-matter/en/latest/esp32/developing.html#commissioning-a-device)
- **Security Concept**: [CSA: Matter Security](https://csa-iot.org/resources/matter-security/)
- **Technical Explainer**: [Google Home: PASE & CASE Principles](https://developers.home.google.com/matter/guide/security)
- **Official Specification**: [Matter Commissioning Sequence](https://github.com/project-chip/connectedhomeip/blob/master/docs/concepts/commissioning.md)


---

# 04: Device Mapping — Clusters to UI

How does the Hub know that a Matter device should have a "Brightness Dial" or a "Color Picker"? This is handled by **Cluster Mapping**.

## 1. Supported Clusters
Electromation targets the following core clusters from the Matter Specification:

| Cluster Name | ID (Hex) | Electromation Feature | UI Component |
| :--- | :--- | :--- | :--- |
| **OnOff** | `0x06` | `power` | `PowerSwitchCard` (Toggle) |
| **LevelControl** | `0x08` | `brightness` | `BrightnessDial` (Slider) |
| **ColorControl** | `0x0300` | `color` | `ColorPickerCard` (Wheel) |
| **FanControl** | `0x0202` | `speed` | `SpeedDial` (Steps) |

## 2. Scaling Factors
Matter cluster attributes often use different ranges than our UI (which prefers 0-100% or Hex colors). The Hub handles the math:

- **Brightness**: Matter `LevelControl` uses **0-254**. 
    - *Mapping*: `Percentage = (MatterValue / 254) * 100`
- **Color**: Matter `ColorControl` uses **Hue/Saturation (0-254)**.
    - *Mapping*: The Hub converts these to **Hex codes** (`#ffffff`) for the CSS-based UI.
- **Fan Speed**: Matter `FanControl` uses **PercentSetting (0-100)**.
    - *Mapping*: This maps 1:1 with our UI.

## 3. Handling Multi-Endpoint Devices
A complex device (like a 4-gang switch) will have multiple `OnOff` clusters on different endpoints.
- **Endpoint 1**: Switch 1 (`OnOff` cluster)
- **Endpoint 2**: Switch 2 (`OnOff` cluster)

The Electromation database (`device_features` table) stores the exact **Endpoint ID** for every feature. When you click "OFF" on Switch 2, the Hub sends the command specifically to Endpoint 2.

---

### Key Takeaway for Developers:
When inspecting a new device, look at the logs. The Hub logs all Cluster IDs found during discovery. If you see a cluster ID that isn't in the table above, it means the device has capabilities the Hub doesn't yet support!

**Next Steps**: ***05: Practical Guide***

---

### 📚 Further Reading & Citations
- **Official Specification**: [Matter Interaction Model (Cluster Definitions)](https://github.com/project-chip/connectedhomeip/blob/master/docs/concepts/interaction_model.md)
- **Cluster Repository**: [Project CHIP: List of All Application Clusters](https://github.com/project-chip/connectedhomeip/tree/master/src/app/clusters)
- **Technical Guide**: [Silicon Labs: Exploring Matter Clusters](https://www.silabs.com/dev-tools/matter)
- **Reference**: [ZCL (Zigbee/Matter) Cluster Library Spec](https://csa-iot.org/developer-resource/zigbee-cluster-library/)


---

# 05: Practical Guide — Debugging & Extending

This guide provides actionable tips for working with Matter in the Electromation ecosystem.

## 1. How to Debug a Device
If a device isn't responding or showing up correctly:
1. **Check the Server Logs**: Look for `[Matter]` tags. We log every discovery attempt and every attribute update.
2. **Inspect the DB**: Open the SQLite database and check the `devices` and `device_features` tables. 
    - Is the `matter_node_id` correct?
    - Does the feature have the right `endpoint_id`?
3. **Use the "Discovery Retry" Loop**: If a device is partially missing features, it might be an ESP32 timing issue. You can tune the retry loop in `src/matter/modules/commissioning.js`.

## 2. Adding a New Cluster (e.g., Temperature Sensor)
To support a new Matter cluster:
1. **Identify the Cluster**: Find its ID in the Matter Spec (e.g., `TemperatureMeasurement` is `0x402`).
2. **Load the Module**: Update `loadMatterModules()` in `src/matter/modules/loader.js` to include the cluster.
3. **Add a Listener**: In `listenToStateChange()`, add a listener for the new attribute (e.g., `MeasuredValue`).
4. **Sync state**: Update `syncInitialState()` to fetch the value on startup.
5. **Update Cluster Mapping**: Ensure `CLUSTER_FEATURE_MAP` in `device.service.js` knows about this type so it can provision the device correctly during pairing.

## 3. Dealing with "Ghost Features"
If a device shows a control it doesn't have (e.g., a "Color" picker on a white-only light):
- Matter devices often report **supported features** inside a cluster. 
- In `src/matter/modules/listeners.js`, check `color.supportedFeatures`. We use this to decide whether to listen for Hue/Saturation vs. Color Temperature.

## 4. Resetting the Stack
If the Matter data becomes corrupted:
1. Stop the server.
2. Inspect or clear the relevant SQLite `matter_storage` rows only when you intentionally want to force recommissioning.
3. **Caution**: This will require you to re-pair ALL devices.

---

### Ready for More?
You've completed the base Matter Protocol course for Electromation. Now, explore advanced networking and administration.

**Next Steps**: ***06: Thread vs. Wi-Fi***

---

### 📚 Further Reading & Citations
- **Debugging Reference**: [Nordic Semiconductor: Matter Testing and Debugging](https://docs.nordicsemi.com/bundle/nrf-connect-sdk-doc/page/nrf/ug_matter_testing.html)
- **Developer Guide**: [Espressif: Matter Device Development](https://docs.espressif.com/projects/esp-matter/en/latest/esp32/developing.html)
- **Troubleshooting**: [Silicon Labs: Matter Support & Community](https://community.silabs.com/s/topic/0TO8Y000000W4f0WAC/matter)
- **Log Analysis**: [Project CHIP: Common Error Codes & Meanings](https://github.com/project-chip/connectedhomeip/blob/master/docs/guides/error_codes.md)


---

# 06: Matter over Thread vs. Wi-Fi

One of Matter's core innovations is its **Transport Agnosticism**. Matter doesn't care if you use Wi-Fi, Ethernet, or Thread—as long as the network supports **IPv6**.

## 1. Matter over Wi-Fi (802.11)
Most early Matter development (including this Hub) uses Wi-Fi.
- **Pros**: High bandwidth (great for CCTV), widespread availability, no extra hardware.
- **Cons**: High power consumption (not suitable for battery sensors), limited mesh capability.
- **Hub Usage**: The Electromation Hub communicates with ESP32 devices via standard Wi-Fi.

## 2. Matter over Thread (802.15.4)
Thread is a low-power, self-healing mesh network specifically designed for the smart home.
- **Pros**: Extremely low power (years of battery life for sensors), no single point of failure (mesh), fast response times.
- **Cons**: Requires a **Border Router**.
- **The Mesh**: If a Thread light is too far from the Hub, it can hop through another Thread light to reach its destination.

## 3. The Role of the "Border Router"
Unlike a traditional hub, a **Thread Border Router** (like an Apple HomePod, Google Nest Hub, or a Raspberry Pi with a radio) doesn't "own" the devices. It simply bridges the Thread network to your home Wi-Fi/Ethernet network.
- **IPv6 Convergence**: Because both Wi-Fi and Thread use IPv6, a Matter controller can talk to a Thread device as if it were on the same Wi-Fi network.

---

### Key Takeaway for Developers:
You can mix and match! A single Matter Fabric can contain a high-resolution Wi-Fi camera and a low-power Thread contact sensor. They all use the same **Cluster Model** (0x06 for OnOff) regardless of the radio they use.

**Next Steps**: ***07: Multi-Admin***

---

### 📚 Further Reading & Citations
- **Technology Overview**: [Thread Group: What is Thread?](https://www.threadgroup.org/What-is-Thread)
- **Wi-Fi Alliance**: [Wi-Fi CERTIFIED Matter Background](https://www.wi-fi.org/discover-wi-fi/wi-fi-certified-matter)
- **Technical Whitepaper**: [Thread: IPv6-Based Mesh Networking](https://www.threadgroup.org/Portals/0/documents/whitepapers/Thread%20Network%20Fundamentals%20White%20Paper.pdf)
- **Comparison**: [Silicon Labs: Thread vs. Wi-Fi for Matter](https://www.silabs.com/wireless/matter)


---

# 07: Multi-Admin Capabilities — Sharing Devices

The most powerful feature of Matter is **Multi-Admin**. It eliminates one of the biggest problems in smart home history—the need for a single, proprietary app to control a device.

## 1. Fabric Isolation
Each controller (e.g., Apple Home, Google Home, or this Electromation Hub) creates its own **Fabric**.
- One device can be a member of **multiple Fabrics** at once.
- The device stores independent sets of credentials for each controller.
- *Privacy*: None of the controllers can see each other's data (like names, scenes, or logs).

## 2. Enhanced Commissioning Mode (ECM)
To share a device from one Hub to another, you put the device in **ECM**.
1. You use the "Primary Hub" (the one it's already paired to) to generate a new temporary pairing code.
2. The device opens a **commissioning window** for a limited time (usually 5 minutes).
3. You enter the new code into the "Secondary Hub."

## 3. The Administrator Role
A device can have one **Administrator** on each fabric. 
- *The Electromation Hub* acts as an Administrator on its own fabric.
- It can read current states and send commands (OnOff, LevelControl).
- If you use Apple Home to turn off a light, your Electromation Hub will **instantly see the state change** because it's subscribed to the node's attributes on its own fabric.

---

### Key Takeaway for Developers:
Multi-admin ensures that if your custom Hub crashes, you can still control your home via a phone. It's the ultimate fail-safe for DIY smart home systems.

**Next Steps**: ***08: Advanced Interactions***

---

### 📚 Further Reading & Citations
- **Core Concept**: [Matter: Multi-Admin and Shared Devices](https://csa-iot.org/developer-resource/matter-multi-admin/)
- **Technical Explainer**: [Google Home: Joining Multiple Fabrics](https://developers.home.google.com/matter/guide/fabrics)
- **Official Specification**: [Matter Operational Certificates & Fabrics](https://github.com/project-chip/connectedhomeip/blob/master/docs/concepts/fabric.md)
- **Case Study**: [Silicon Labs: Implementing Multi-Admin in Matter](https://www.silabs.com/whitepapers/matter-multi-admin)


---

# 08: Advanced Interactions — Events & Scenes

Beyond basic **Attributes** (state) and **Commands** (actions), Matter uses **Events** and **Scenes** to handle complex automation and stateless interactions.

## 1. Interaction Model: Events
An **Event** is a one-way message from a device to a controller. Unlike an attribute, it doesn't represent a persistent state.
- **Example**: Pressing a button on a remote.
    - *Attribute*: No persistent state (the button isn't "pressed" forever).
    - *Event*: A `ButtonDown` event is emitted.
- **Why use Events?** 
    - **Statelessness**: They are perfect for actions that don't change a value (like "Double Click").
    - **History**: Events can be stored in an event log to see a history of interactions.

## 2. Interaction Model: Scenes
A **Scene** is a way to store a group of states (e.g., "Cinema Mode" = Light Off + Blinds Closed) directly on the device.
- **Scene Storage**: The "Scene Table" lives on the device, not the Hub.
- **Execution**: The Hub sends a single `RecallScene` command. 
- **Effect**: All devices in that scene transition to their predefined states simultaneously and instantly. 
- **Why use Scenes?**
    - **Performance**: High speed and reliability (no need for the Hub to send 50 individual commands).
    - **Offline Mode**: Scenes work even if the Hub is offline (if triggered by a physical remote).

## 3. Interaction Model: Groups
Scenes often work with **Groups**. You can assign multiple lights to a **Group ID**.
- The Hub can broadcast a single command to the Group ID.
- Every light in that group responds at the exact same time (eliminating the "popcorn effect" where lights turn on one by one).

---

### Key Takeaway for Developers:
If you want to build a "Smart Button" feature or an "Instant Mood" feature for your Hub, you'll need to implement support for the **Scenes** (`0x05`) and **Groups** (`0x04`) clusters.

**Go Back to**: ***Course Overview***

---

### 📚 Further Reading & Citations
- **Deep Dive**: [Matter Interaction Model Overview](https://github.com/project-chip/connectedhomeip/blob/master/docs/concepts/interaction_model.md)
- **Technical Explainer**: [Google Home: Scenes & Groups in Matter](https://developers.home.google.com/matter/guide/scenes-groups)
- **Official Specification**: [Matter Common Interaction Model](https://csa-iot.org/developer-resource/matter-interaction-model/)
- **Advanced Guide**: [Silicon Labs: Implementing Groups and Scenes](https://www.silabs.com/whitepapers/matter-groups-and-scenes)


---

# 09: Firmware Architecture — Inside the Node

While the Hub (Node.js) acts as the **Controller**, the ESP32 acts as the **Node** (the device). To understand the firmware, you must understand the **ESP-Matter Node Tree**.

## 1. The Node Tree (In `app_main.cpp`)
When the ESP32 boots, it constructs its internal identity using a tree of objects:

- **`node::create(...)`**: The root of the tree.
- **`endpoint::create(...)`**: A logical device on the node (e.g., Fan Endpoint).
- **`cluster::create(...)`**: Adding capabilities (OnOff, LevelControl) to the endpoint.
- **`attribute::create(...)`**: Adding specific data points to the clusters.

## 2. The Bridge: `app_attribute_update_cb`
This is the most important function in the firmware. It's a **callback** that Matter triggers whenever the Hub sends a command.

```cpp
static esp_err_t app_attribute_update_cb(attribute::callback_type_t type, uint16_t endpoint_id,
                                          uint32_t cluster_id, uint32_t attribute_id,
                                          esp_matter_attr_val_t *val, void *priv_data) {
    if (type == PRE_UPDATE) {
        // 1. Matter says: "Update Attribute X to Value Y"
        // 2. We pass this to app_driver.cpp
        app_driver_attribute_update(priv_data, endpoint_id, cluster_id, attribute_id, val);
    }
    return ESP_OK;
}
```

## 3. The Driver: `app_driver.cpp`
This is where the high-level Matter command meets the low-level hardware.
- **LEDC Driver**: Used for PWM (Pulse Width Modulation).
- **REMAP Macro**: Matter uses **0-254** for levels, but the ESP32 LEDC driver uses a **configured duty cycle (e.g., 0-100 or 0-255)**.
- **Task Management**: Simple drivers update the PWM duty cycle immediately. More complex drivers (like for sensors) might spawn a separate FreeRTOS task.

## 4. Operational Credentials & NVS
Matter stores its pairing data (Fabrics, Case keys) in the ESP32's **NVS (Non-Volatile Storage)** partition.
- **Factory Reset**: If you hold the BOOT button, the firmware calls `nvs_flash_erase()`, which clears all Matter data and puts the device back into pairing mode.

---

### Key Takeaway for Developers:
The firmware is **Decoupled**. 
- `app_main.cpp` **ONLY** cares about the Matter Protocol.
- `app_driver.cpp` **ONLY** cares about GPIOs and PWM.
- The `app_attribute_update_cb` is the **only bridge** between them.

**Next Step**: Read the *****Further Reading & Citations***** or go back to the *****Main README*****.


---
