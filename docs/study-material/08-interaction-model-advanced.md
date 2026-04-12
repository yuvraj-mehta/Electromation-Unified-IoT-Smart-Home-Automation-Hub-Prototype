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

**Go Back to**: [Course Overview](file:///Users/yuvrajmehta/Desktop/home-automation-matter/docs/study-material/01-matter-fundamentals.md)

---

### 📚 Further Reading & Citations
- **Deep Dive**: [Matter Interaction Model Overview](https://github.com/project-chip/connectedhomeip/blob/master/docs/concepts/interaction_model.md)
- **Technical Explainer**: [Google Home: Scenes & Groups in Matter](https://developers.home.google.com/matter/guide/scenes-groups)
- **Official Specification**: [Matter Common Interaction Model](https://csa-iot.org/developer-resource/matter-interaction-model/)
- **Advanced Guide**: [Silicon Labs: Implementing Groups and Scenes](https://www.silabs.com/whitepapers/matter-groups-and-scenes)
