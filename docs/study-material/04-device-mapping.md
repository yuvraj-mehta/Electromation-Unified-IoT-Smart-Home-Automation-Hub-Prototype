# 04: Device Mapping — Clusters to UI

How does the Hub know that a Matter device should have a "Brightness Dial" or a "Color Picker"? This is handled by **Cluster Mapping**.

## 1. Supported Clusters
Electromation targets the following core clusters from the Matter Specification:

| Cluster Name | ID (Hex) | Electromation Feature | UI Component |
| :--- | :--- | :--- | :--- |
| **OnOff** | `0x06` | `power` | `PowerSwitch` (Toggle) |
| **LevelControl** | `0x08` | `brightness` | `BrightnessDial` (Slider) |
| **ColorControl** | `0x0300` | `color` | `ColorPicker` (Wheel) |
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

**Next Steps**: [05: Practical Guide](file:///Users/yuvrajmehta/Desktop/home-automation-matter/docs/study-material/05-practical-guide.md)

---

### 📚 Further Reading & Citations
- **Official Specification**: [Matter Interaction Model (Cluster Definitions)](https://github.com/project-chip/connectedhomeip/blob/master/docs/concepts/interaction_model.md)
- **Cluster Repository**: [Project CHIP: List of All Application Clusters](https://github.com/project-chip/connectedhomeip/tree/master/src/app/clusters)
- **Technical Guide**: [Silicon Labs: Exploring Matter Clusters](https://www.silabs.com/dev-tools/matter)
- **Reference**: [ZCL (Zigbee/Matter) Cluster Library Spec](https://csa-iot.org/developer-resource/zigbee-cluster-library/)
