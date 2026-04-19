# Matter Protocol: Key Terminology

A quick-reference guide for the core concepts used in the Electromation Matter implementation.

| Term | Definition |
| :--- | :--- |
| **Node** | A single physical device (e.g., a smart light or a hub) on the Matter network. Identified by a unique `NodeId`. |
| **Endpoint** | A logical component within a node. For example, a single multi-gang switch is one node with multiple endpoints (one for each switch). |
| **Cluster** | A specific capability of a device (e.g., `OnOff` for switching, `LevelControl` for dimming). |
| **Attribute** | A piece of state within a cluster (e.g., `OnOff` status, `CurrentLevel` percentage). |
| **Commissioning** | The process of securely adding a new device to the Matter fabric (pairing). |
| **Fabric** | A group of devices and controllers that share a common root of trust. |

## 🔑 Common Cluster IDs
Quick-reference for the hex identifiers used in the Electromation Hub implementation.

| Cluster Name | ID | Dashboard Category |
| :--- | :--- | :--- |
| **OnOff** | `0x06` | Power |
| **LevelControl** | `0x08` | Brightness / Speed |
| **ColorControl** | `0x0300` | Color |
| **FanControl** | `0x0202` | Fan Speed |
