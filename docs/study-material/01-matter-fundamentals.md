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

**Next Steps**: [02: Hub Architecture](file:///Users/yuvrajmehta/Desktop/home-automation-matter/docs/study-material/02-hub-architecture.md)

---

### 📚 Further Reading & Citations
- **Official Specification**: [CSA: Matter Technical Overview](https://csa-iot.org/all-solutions/matter/faq/)
- **Core Concepts**: [Google Home: Matter Data Model](https://developers.home.google.com/matter/guide/data-model)
- **Deep Dive**: [Nordic Semiconductor: Matter Basics](https://docs.nordicsemi.com/bundle/nrf-connect-sdk-doc/page/nrf/ug_matter_testing.html)
- **Official Repository**: [ConnectedHomeIP GitHub (Project CHIP)](https://github.com/project-chip/connectedhomeip)
