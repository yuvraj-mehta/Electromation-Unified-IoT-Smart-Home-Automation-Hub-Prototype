# 02: Hub Architecture — Inside `matterController.js`

The Electromation Hub uses the **Matter.js** (Project CHIP) library to provide an embedded Matter stack. All heavy lifting happens in `electromation-server/src/matter/matterController.js`.

## 1. The Lifecycle

### Initialization (`initMatter`)
When the server starts:
1. It loads necessary Matter modules (Lazy loading to save memory).
2. It sets up a **StorageService** in `./data/matter` to persist fabric information (so devices stay paired after a restart).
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

**Next Steps**: [03: Commissioning Flow](file:///Users/yuvrajmehta/Desktop/home-automation-matter/docs/study-material/03-commissioning-flow.md)

---

### 📚 Further Reading & Citations
- **SDK Component**: [Matter.js GitHub Repository](https://github.com/project-chip/matter.js)
- **API Reference**: [Matter.js API Documentation](https://github.com/project-chip/matter.js/tree/main/packages/matter.js)
- **Architecture**: [Google Home: Controllers & Ecosystems](https://developers.home.google.com/matter/guide/architecture)
- **Case Study**: [Building a Matter Controller with Node.js](https://github.com/project-chip/matter.js/tree/main/packages/matter.js-examples)
