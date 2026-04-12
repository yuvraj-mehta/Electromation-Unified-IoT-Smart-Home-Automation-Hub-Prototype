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

**Next Steps**: [08: Advanced Interactions](file:///Users/yuvrajmehta/Desktop/home-automation-matter/docs/study-material/08-interaction-model-advanced.md)

---

### 📚 Further Reading & Citations
- **Core Concept**: [Matter: Multi-Admin and Shared Devices](https://csa-iot.org/developer-resource/matter-multi-admin/)
- **Technical Explainer**: [Google Home: Joining Multiple Fabrics](https://developers.home.google.com/matter/guide/fabrics)
- **Official Specification**: [Matter Operational Certificates & Fabrics](https://github.com/project-chip/connectedhomeip/blob/master/docs/concepts/fabric.md)
- **Case Study**: [Silicon Labs: Implementing Multi-Admin in Matter](https://www.silabs.com/whitepapers/matter-multi-admin)
