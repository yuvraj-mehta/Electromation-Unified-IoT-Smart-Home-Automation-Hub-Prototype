# Comprehensive Research Paper Usage & Potential Report

This document details the explicit current usage, and the theoretical potential usage (Future Scope), of every single research paper housed in the `docs/academic-record/research-paper-Iot/` directory for the Electromation Smart Hub project.

**Legend:**
*   ✅ **Implemented in Codebase**: The technical concepts from this paper are actively running in the `electromation` codebase today.
*   📄 **Mentioned in Project Report**: Explicitly cited (`\cite{}`) in the LaTeX thesis chapters.
*   📊 **Mentioned in PPT**: The core concepts/problems derived from this paper are highlighted in the End-Semester Presentation slides.

---

## Part 1: Core Protocol & Architecture Frameworks

### 1. Adaptive Energy Management for MATTER-Enabled Smart Homes (`matter_energy_2024`)
*   **Status**: ✅ Implemented | 📄 Mentioned in Report
*   **Current Usage**: Used in Ch1 & Ch2 to introduce the Matter protocol's cluster-based data model (OnOff, LevelControl). The codebase explicitly implements these Matter clusters via the `matter.js` SDK.
*   **How it CAN be used (Future)**: The paper details *adaptive energy management*. We can use this to implement "Eco-Mode" features in Phase 3, where the Matter hub automatically dims lights or lowers fan speeds during peak grid hours.

### 2. Design and Implementation of a Pilot Model for IoT Smart Home Networks (`iot_smart_home_pilot`)
*   **Status**: ✅ Implemented (as a Unified Hub) | 📄 Mentioned in Report | 📊 Mentioned in PPT
*   **Current Usage**: Cited heavily in Ch1 and Ch3, and drives the "Problem Statement" slide in the PPT. It defines the limitations of "Fragmented Ecosystems." Electromation implements the solution by providing a single unified dashboard.
*   **How it CAN be used (Future)**: We can use their network topology models to optimize the WebSocket gateway's packet routing if the Electromation hub scales to handle 100+ concurrent devices.

### 3. Information-Centric IoT-Based Smart Home Control and Monitoring System (`info_centric_iot`)
*   **Status**: ✅ Implemented | 📄 Mentioned in Report | 📊 Mentioned in PPT
*   **Current Usage**: Used in Ch3 and the PPT "Problem Statement" to prove the latency risks (200-500ms delay) of cloud-dependent hubs. It justifies Electromation's local-first architecture, which is actively implemented via LAN-only WebSockets ensuring <50ms latency.
*   **How it CAN be used (Future)**: We can use its data-caching strategies to implement offline "Scene Execution" (executing complex routines even when the ISP goes down).

### 4. ProMESh: A Proactive Multi-Level Elastic Framework for Smart Homes (`promesh_framework`)
*   **Status**: ❌ Not Implemented Yet | 📄 Mentioned in Report
*   **Current Usage**: Summarized in Ch2 (Literature Review) to contrast existing static frameworks with proactive ones.
*   **How it CAN be used (Future)**: We can use the elastic framework concepts to containerize (via Docker) the Electromation backend, allowing it to dynamically allocate more RAM when running heavy analytical queries.

---

## Part 2: Security & Authentication Models

### 5. Uncovering Access Token Security Flaws in Multiuser Scenario of Smart Home Platforms (`token_security_flaws`)
*   **Status**: ✅ Implemented | 📄 Mentioned in Report
*   **Current Usage**: Highly critical paper. Used in Ch3 to identify the danger of infinite-lifetime tokens. It directly motivated the actual codebase's implementation of 15-minute JWT Access Tokens + secure HTTP-only Refresh Tokens found in `auth.service.js`.
*   **How it CAN be used (Future)**: We can implement strict Role-Based Access Control (RBAC) across household members (Admin vs. Child) as outlined in the paper's remediation sections.

### 6. SAAC: Secure Access Control Management Framework (`saac_security`)
*   **Status**: ❌ Not Implemented Yet | 📄 Mentioned in Report
*   **Current Usage**: Paired with the paper above in Ch3 to reinforce the need for session isolation between users.
*   **How it CAN be used (Future)**: We can expand our `users` SQLite table to support multi-tenant device visibility, meaning Guest accounts can only see "Living Room" devices but not "Master Bedroom" devices.

### 7. H-SecNet: Lightweight and Adaptable Security Framework for IoT (`hsecnet_security`)
*   **Status**: ✅ Implemented (via Matter) | 📄 Mentioned in Report
*   **Current Usage**: Cited in Ch3 to highlight the "Interoperability Barrier" caused when vendors try to implement proprietary security layers. The codebase solves this by adopting the unified Matter encryption standard.
*   **How it CAN be used (Future)**: We can use their lightweight encryption algorithms to secure the local SQLite database file at rest on the Raspberry Pi.

---

## Part 3: Intelligence, ML, and Analytics

### 8. Toward Personalization of User Preferences in Partially Observable Smart Home Environments (`personalization_smarthome`)
*   **Status**: ❌ Not Implemented Yet | 📄 Mentioned in Report | 📊 Mentioned in PPT
*   **Current Usage**: Cited in Ch7 (Conclusion) and heavily featured on the "Future Work" slide in the PPT as the blueprint for the future Phase 3 "Intelligence Layer".
*   **How it CAN be used (Future)**: We can use the POMDP model to build an AI agent that automatically learns what time the user likes their lights dimmed without them manually programming a cron schedule.

### 9. A Trustable Federated Learning Framework for Rapid Fire Smoke Detection (`federated_smoke`)
*   **Status**: ❌ Not Implemented Yet | 📄 Mentioned in Report | 📊 Mentioned in PPT
*   **Current Usage**: Cited in Ch7 and the PPT "Future Work" slide to propose on-device anomaly detection without sending data to the cloud.
*   **How it CAN be used (Future)**: When integrating Matter `SmokeCOAlarm` clusters, we can use federated learning to distinguish between burnt toast and a house fire locally, sharing only the model weights with a central server.

### 10. Real-Time Intelligent Control Systems for Energy Efficiency (`realtime_energy_iot`)
*   **Status**: ❌ Not Implemented Yet | 📄 Mentioned in Report
*   **Current Usage**: Cited in Ch7 to support future energy usage analytics.
*   **How it CAN be used (Future)**: We can build a dedicated "Energy Dashboard" UI that calculates the wattage of the Matter Fan and Dimmable Light over time to show users their projected monthly electricity bill.

### 11. Streaming Processing for ADL Monitoring (`adl_streaming`)
*   **Status**: ❌ Not Implemented Yet | 📄 Mentioned in Report
*   **Current Usage**: Reviewed strictly in the Ch2 literature review.
*   **How it CAN be used (Future)**: ADL (Activities of Daily Living) monitoring can be achieved by tracking the sequence of device triggers (e.g., Motion Sensor -> Bathroom Light -> Coffee Maker) to detect elderly health anomalies.

---

## Part 4: User Experience and Adoption

### 12. Why Do Users Switch to Smart Homes: A Push-Pull-Mooring Framework (`user_adoption_smarthome`)
*   **Status**: ✅ Implemented (as UX Drivers) | 📄 Mentioned in Report
*   **Current Usage**: Cited in the opening of Ch1 to establish the macroeconomic context—why users want smart homes and the pain points that drive them away. This motivated the creation of the sleek, intuitive React Dashboard.
*   **How it CAN be used (Future)**: We can use UI/UX surveys based on this paper to refine the dashboard's "Pull" factors (making commissioning easier).

### 13. Through Diverse Lenses: Multimodal Collaborative Perception (`multimodal_indoor`)
*   **Status**: ❌ Not Implemented Yet | 📄 Mentioned in Report
*   **Current Usage**: Reviewed strictly in Ch2.
*   **How it CAN be used (Future)**: We can use this to combine data from entirely different sensor clusters (e.g., combining `IlluminanceMeasurement` with `OccupancySensing`) to make highly accurate assumptions about whether a room is in use for the Automation Engine.

---

## Part 5: Secondary/Supporting Literature (`research-paper/` Subfolder)

### 14. Investigating Messaging Protocols for IoT
*   **Status**: ✅ Implemented | ❌ Not Explicitly Cited
*   **Current/Future Usage**: Theoretically validates the choice of using WebSockets for the UI-to-Server communication layer due to its bi-directional streaming superiority over HTTP polling.

### 15. Matter Protocol Academic Deep Dives (2 Papers)
*   **Status**: ✅ Implemented | ❌ Not Explicitly Cited
*   **Current/Future Usage**: These pre-prints serve as definitive technical documentation verifying our usage of the `matter.js` SDK and guiding future implementations of bridging non-Matter Zigbee devices.
