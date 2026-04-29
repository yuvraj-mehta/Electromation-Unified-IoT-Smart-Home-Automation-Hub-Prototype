# Panel Questions for Tomorrow's PPT

## How to use this file

- Memorize the `Short Answer` first. That is the version to speak in the room.
- Use `Backup Notes` only if a professor asks a follow-up.
- Do not assume the report will be visible during the viva. Your first answer should always stand on the PPT plus your team’s understanding.
- Keep these scope boundaries clear:
  - Core implemented and validated scope: login, JWT-based authentication, room management, Matter commissioning, live device control, WebSocket updates, notifications, schedule-based automation, and ESP32 validation for the dimmable light and fan paths.
  - Implemented support paths but not core live-benchmarked in the final validation: `DoorLock`, `WindowCovering`, `BooleanState`, and the motion-sensor pipeline.
  - Future scope: event-driven automation, AI or preference-learning automation, mobile app, Zigbee bridge, remote cloud sync, and multi-hub coordination.

## Project Overview and Motivation

### Q01. In one line, what is your project?
**Short Answer:** Our project is a local-first smart home hub that commissions and controls Matter devices through a single dashboard without mandatory cloud dependency.

**Backup Notes:** The system has three layers: a React dashboard, a Node/Express hub server with embedded Matter control, and ESP32 Matter firmware used as the hardware testing harness.

**Where this comes from:** `PPT: Introduction, Proposed Methodology: Architecture`; `Report: sec2-introduction.tex, sec6-proposed-methodology.tex`

### Q02. What real problem are you solving?
**Short Answer:** We are solving fragmentation in smart homes, where devices from different vendors often need separate apps, cloud accounts, and control paths.

**Backup Notes:** The report also frames cloud dependency, privacy risk, latency, and outage dependence as part of the problem, not just vendor incompatibility.

**Where this comes from:** `PPT: Motivation behind the work, Problem Statement & Objectives`; `Report: sec1-motivation.tex, sec5-problem-objectives.tex`

### Q03. Why did you choose a local-first approach?
**Short Answer:** We chose a local-first design to reduce cloud dependency, improve privacy, reduce latency, and keep the system usable even if the internet or vendor cloud is unavailable.

**Backup Notes:** The report repeatedly contrasts local control with vendor-cloud routing. The architecture also stores state locally in SQLite and runs control logic inside the hub server.

**Where this comes from:** `PPT: Motivation behind the work, Proposed Methodology`; `Report: sec1-motivation.tex, sec6-proposed-methodology.tex`; `Code: electromation-server/src/server.js, electromation-server/src/config/db.js`

## Matter, Interoperability, and Protocol Choices

### Q04. What is Matter in simple terms?
**Short Answer:** Matter is a smart-home interoperability standard that gives different devices a common application layer so they can be commissioned and controlled across compatible ecosystems.

**Backup Notes:** In our framing, Matter runs over IP transports like Wi-Fi and Thread, while BLE is used during commissioning.

**Where this comes from:** `PPT: Introduction`; `Report: sec2-introduction.tex`

### Q05. Why did you choose Matter instead of staying with proprietary ecosystems?
**Short Answer:** We chose Matter because it directly addresses interoperability, which is the main problem in fragmented smart-home environments.

**Backup Notes:** It is also industry-backed by the Connectivity Standards Alliance and supported by major ecosystem players, which makes it a stronger long-term standard than isolated vendor stacks.

**Where this comes from:** `PPT: Introduction, Research Gap`; `Report: sec2-introduction.tex, sec4-research-gap.tex`

### Q06. What role does BLE play in your system?
**Short Answer:** BLE is used during device commissioning, meaning the onboarding phase, while normal operation happens over the local IP network.

**Backup Notes:** After commissioning, the hub communicates with the device through the Matter-over-IP path rather than through BLE.

**Where this comes from:** `PPT: Introduction, Proposed Methodology`; `Report: sec2-introduction.tex, sec6-proposed-methodology.tex`; `Code: electromation-server/src/matter/matterController.js`

### Q07. What do you mean by device attestation in Matter?
**Short Answer:** Device attestation means the hub verifies that the device is authentic before onboarding it into the system.

**Backup Notes:** In the report, this is part of why Matter is presented as a stronger open standard for secure interoperability, not just for connectivity.

**Where this comes from:** `PPT: Introduction`; `Report: sec2-introduction.tex`

### Q08. What is the meaning of the cluster-based capability model?
**Short Answer:** It means device features are exposed through standard functional blocks such as `OnOff`, `LevelControl`, and `FanControl`, so the hub can work with device capabilities in a structured way.

**Backup Notes:** Our implementation builds on that by mapping these clusters into a trait-based feature model for the dashboard.

**Where this comes from:** `PPT: Introduction, Contributions`; `Report: sec2-introduction.tex, sec6-proposed-methodology.tex`; `Code: electromation-server/src/services/device.service.js`

## Literature Survey, Research Gap, and References

### Q09. What kind of literature did you review before designing the system?
**Short Answer:** We reviewed literature on Matter interoperability, local smart-home hub design, token-security issues, access control, and real-time smart-home automation mechanisms.

**Backup Notes:** The survey was not just generic IoT theory. It was used to justify design choices around interoperability, local control, security, and deployability.

**Where this comes from:** `PPT: Literature Survey`; `Report: sec3-literature-survey.tex`

### Q10. How will you defend your references if the panel asks?
**Short Answer:** Our references are recent and directly tied to the design decisions in the project, especially interoperability through Matter, local deployment, token security, access control, and smart-home automation.

**Backup Notes:** The literature survey and references slide are not generic IoT citations. Most cited works are from 2023 to 2026, and they were selected because they justify specific choices in interoperability, security, deployability, and future automation scope.

**Where this comes from:** `PPT: Literature Survey, References`; `Report: sec3-literature-survey.tex`

### Q11. What exactly is the research gap you identified?
**Short Answer:** The gap is that fully documented, locally deployable Matter hubs that span the dashboard, the controller/server, and the hardware test harness are still scarce.

**Backup Notes:** Our work tries to close that gap by combining browser UI, local control server, and open ESP32 firmware in one reproducible stack.

**Where this comes from:** `PPT: Research Gap`; `Report: sec4-research-gap.tex`

## Problem Statement, Objectives, and Requirements

### Q12. What is your problem statement in one answer?
**Short Answer:** The problem is that current smart-home ecosystems are fragmented, cloud-dependent, and not ideal for secure unified local control across diverse devices.

**Backup Notes:** The problem statement in the report also names privacy risk, outage dependence, and access-token vulnerabilities as part of the same broader problem.

**Where this comes from:** `PPT: Problem Statement & Objectives`; `Report: sec5-problem-objectives.tex`

### Q13. What were your main project objectives?
**Short Answer:** Our main objectives were to build a centralized Matter-based hub, provide unified local control through one dashboard, support real-time monitoring, secure multi-user access, and validate the system with a custom ESP32 testing harness.

**Backup Notes:** Extensibility was also an objective, meaning the system should support adding new Matter device types later without redesigning the core server.

**Where this comes from:** `PPT: Problem Statement & Objectives`; `Report: sec5-problem-objectives.tex`

### Q14. What were your important functional requirements?
**Short Answer:** The key functional requirements were signup and login, Matter device commissioning, live state display, feature control, room organization, real-time WebSocket updates, and notification retention.

**Backup Notes:** In the report these are captured as FR-01 to FR-09, and the PPT results matrix is organized around the same requirement IDs.

**Where this comes from:** `PPT: Problem Statement & Objectives: Requirements, Experimental Results`; `Report: sec5-problem-objectives.tex, sec8-experimental-results.tex`

### Q15. What were your important non-functional requirements?
**Short Answer:** The main non-functional requirements were fast UI feedback, quick Matter discovery, secure token handling, immediate API availability on boot, and extensibility for future device types.

**Backup Notes:** The PPT mentions concrete targets such as under-50 ms optimistic UI updates, 15-minute access-token expiry, and background Matter initialization.

**Where this comes from:** `PPT: Problem Statement & Objectives: Requirements, Experimental Results: Benchmarks and Stability`; `Report: sec5-problem-objectives.tex, sec8-experimental-results.tex`

## Proposed Methodology and Architecture

### Q16. What is your high-level architecture?
**Short Answer:** The system follows a three-tier architecture: client dashboard, hub server, and testing device layer.

**Backup Notes:** The client is the React dashboard, the hub server is a Node/Express controller with persistence and WebSocket support, and the testing layer uses ESP32 Matter firmware.

**Where this comes from:** `PPT: Proposed Methodology: Architecture`; `Report: sec6-proposed-methodology.tex`

### Q17. Why did you choose React for the dashboard?
**Short Answer:** React gave us a component-based frontend that fit well with interactive device controls, route-based views, and centralized state management.

**Backup Notes:** In the current repo, the dashboard uses React, Redux Toolkit, React Router, and Framer Motion for stateful and responsive UI behavior.

**Where this comes from:** `PPT: Proposed Methodology: Implementation and Validation`; `Report: sec6-proposed-methodology.tex`; `Code: electromation-dashboard/package.json, electromation-dashboard/src/App.tsx`

### Q18. Why did you choose Node.js and Express for the server?
**Short Answer:** Node.js and Express were suitable because the hub server needed to combine REST APIs, WebSocket handling, scheduling, and Matter integration in one event-driven local service.

**Backup Notes:** The same server process exposes auth, room, device, Matter, notification, and automation routes while also starting the WebSocket gateway and the background scheduler.

**Where this comes from:** `PPT: Proposed Methodology: Implementation and Validation`; `Report: sec6-proposed-methodology.tex`; `Code: electromation-server/src/server.js`

### Q19. What is the parallel boot sequence and why is it useful?
**Short Answer:** The parallel boot sequence means the API and WebSocket layers become available immediately while the Matter stack initializes in the background.

**Backup Notes:** This prevents the whole hub from being blocked at startup. Device-control routes wait behind readiness checks, but non-device routes can still respond quickly.

**Where this comes from:** `PPT: Proposed Methodology: Architecture, Contributions`; `Report: sec6-proposed-methodology.tex, sec7-contributions.tex`; `Code: electromation-server/src/server.js`

### Q20. What do you mean by trait-based hardware abstraction?
**Short Answer:** It means the dashboard works with logical features such as power, brightness, and speed instead of directly dealing with raw Matter clusters.

**Backup Notes:** The server maps those feature writes to the correct Matter cluster commands. That keeps the UI more stable when new device types are added.

**Where this comes from:** `PPT: Contributions`; `Report: sec6-proposed-methodology.tex, sec7-contributions.tex`; `Code: electromation-server/src/services/device.service.js`

### Q21. Why did you use SQLite for persistence?
**Short Answer:** SQLite matched our local single-hub deployment because it keeps the stack lightweight while still giving persistent storage and transactional behavior.

**Backup Notes:** In code we store users, sessions, rooms, devices, features, notifications, schedules, and the job queue in SQLite, and the schema enables WAL mode for better local concurrency behavior.

**Where this comes from:** `PPT: Proposed Methodology: Architecture, Proposed Methodology: Implementation and Validation`; `Report: sec6-proposed-methodology.tex`; `Code: electromation-server/src/db/schema.js`

## Authentication, Security, Database, and WebSocket Design

### Q22. How does authentication work in your system?
**Short Answer:** Users log in with email and password, the server verifies the credentials, and then it returns an access token and a refresh token.

**Backup Notes:** Passwords are stored as hashes, sessions are recorded in the `sessions` table, and the frontend keeps using the access token for protected API calls.

**Where this comes from:** `PPT: Proposed Methodology: Implementation and Validation`; `Report: sec6-proposed-methodology.tex`; `Code: electromation-server/src/services/auth.service.js, electromation-dashboard/src/pages/Login.tsx`

### Q23. Why did you use a two-token JWT strategy?
**Short Answer:** We used a short-lived access token plus a long-lived refresh token to reduce the impact of token leakage while still allowing a practical user session experience.

**Backup Notes:** In the current implementation the access token defaults to 15 minutes and the refresh token defaults to 365 days. Refresh-token rotation is used during renewal.

**Where this comes from:** `PPT: Proposed Methodology: Implementation and Validation, Experimental Results: Benchmarks and Stability`; `Report: sec6-proposed-methodology.tex, sec8-experimental-results.tex`; `Code: electromation-server/src/utils/jwt.js, electromation-server/src/services/auth.service.js`

### Q24. How are sessions stored securely?
**Short Answer:** Sessions are stored in the database, and the refresh token itself is not stored in raw form. Only a hashed form is stored on the server side.

**Backup Notes:** The sessions table keeps expiry, revocation status, and user-agent information. During refresh, the server matches the presented refresh token against stored hashes.

**Where this comes from:** `Report: sec6-proposed-methodology.tex`; `Code: electromation-server/src/db/schema.js, electromation-server/src/services/auth.service.js`

### Q25. Why did you use WebSocket if REST APIs already exist?
**Short Answer:** REST is used for request-response actions, while WebSocket is needed for real-time push updates so all connected dashboards stay synchronized immediately.

**Backup Notes:** This is how device state changes, notifications, and schedule-fired events are pushed to clients without waiting for polling.

**Where this comes from:** `PPT: Proposed Methodology: Implementation and Validation, Experimental Results`; `Report: sec6-proposed-methodology.tex`; `Code: electromation-dashboard/src/App.tsx, electromation-server/src/websocket/gateway.js`

### Q26. What security measures did you add around WebSocket?
**Short Answer:** We require an access token during the WebSocket handshake, isolate events per user, cap payload size, and clean up dead connections with heartbeat checks.

**Backup Notes:** The code accepts WebSocket connections only on `/ws`, limits payloads to 10 KB, and redacts token values from HTTP request logs.

**Where this comes from:** `PPT: Contributions`; `Report: sec6-proposed-methodology.tex, sec7-contributions.tex`; `Code: electromation-server/src/websocket/gateway.js, electromation-server/src/server.js`

### Q27. What is stored in your database?
**Short Answer:** The database stores users, sessions, rooms, devices, device features, notifications, schedules, and queued automation jobs.

**Backup Notes:** Device features are important because they represent controllable capabilities like power, brightness, speed, and sensor values.

**Where this comes from:** `PPT: Proposed Methodology: Architecture`; `Report: sec6-proposed-methodology.tex`; `Code: electromation-server/src/db/schema.js`

## Room Management, Device Control, Automation, and ESP32 Validation

### Q28. Explain the login flow end to end.
**Short Answer:** The user enters email and password in the dashboard, the frontend dispatches the login request, the server validates the credentials, creates a session, and returns tokens for authenticated use.

**Backup Notes:** After authentication, the dashboard loads devices, rooms, and schedules and connects the WebSocket client so the main UI becomes live.

**Where this comes from:** `PPT: Experimental Results`; `Report: sec6-proposed-methodology.tex`; `Code: electromation-dashboard/src/pages/Login.tsx, electromation-dashboard/src/App.tsx, electromation-server/src/services/auth.service.js`

### Q29. Explain the room-creation flow.
**Short Answer:** The user creates a room from the dashboard, the request goes to the room API, the server validates the room name, creates a UUID-based room record in SQLite, and the updated room list appears in the UI.

**Backup Notes:** The frontend uses the `createRoom` thunk, while the backend service inserts the room with creator information and timestamps.

**Where this comes from:** `PPT: Experimental Results`; `Report: sec6-proposed-methodology.tex`; `Code: electromation-dashboard/src/pages/add/AddRoom.tsx, electromation-dashboard/src/store/roomSlice.ts, electromation-server/src/services/room.service.js`

### Q30. Explain the device commissioning flow.
**Short Answer:** The user enters the Matter pairing code, the hub server runs the commissioning process, receives the node ID, probes the device’s supported capabilities, and then the device can be finalized into the dashboard.

**Backup Notes:** The client no longer manually chooses the device type. The server infers device type and features from the Matter cluster manifest.

**Where this comes from:** `PPT: Proposed Methodology: Implementation and Validation, Experimental Results`; `Report: sec6-proposed-methodology.tex`; `Code: electromation-dashboard/src/pages/add/AddDevice.tsx, electromation-server/src/api/routes/matter.routes.js, electromation-server/src/matter/matterController.js`

### Q31. Explain the live device-control flow.
**Short Answer:** A dashboard action sends a feature update to the server, the server maps that request to the correct Matter cluster command, updates persistence, and then broadcasts the state change back to connected dashboards.

**Backup Notes:** This is how the same action supports both device actuation and multi-tab real-time synchronization.

**Where this comes from:** `PPT: Proposed Methodology: Implementation and Validation, Experimental Results`; `Report: sec6-proposed-methodology.tex, sec8-experimental-results.tex`; `Code: electromation-server/src/services/device.service.js, electromation-server/src/matter/matterController.js`

### Q32. How does schedule-based automation work in your project?
**Short Answer:** Users create a schedule through the dashboard, the schedule is stored in the database, the scheduler checks active rules, and pending executions are processed through the local job queue.

**Backup Notes:** The automation engine supports time-based, sunrise, sunset, and timer-type scheduling in code. The final PPT only claims schedule-based automation as implemented, not event-driven automation.

**Where this comes from:** `PPT: Proposed Methodology: Implementation and Validation, Experimental Results: Supplemental Validation`; `Report: sec6-proposed-methodology.tex, sec8-experimental-results.tex`; `Code: electromation-server/src/services/automation.service.js`

### Q33. Why did you build custom ESP32 firmware instead of only using software simulation?
**Short Answer:** We built custom ESP32 firmware because the project needed real hardware-backed validation, not only software-side assumptions.

**Backup Notes:** The custom harness lets us test actual Matter device behavior for the dimmable light and fan paths and observe commissioning, state updates, and device control on real nodes.

**Where this comes from:** `PPT: Motivation behind the work, Contributions`; `Report: sec1-motivation.tex, sec7-contributions.tex`; `Code: esp-firmware/dimmable_light, esp-firmware/fan`

### Q34. Which device types were actually validated on hardware?
**Short Answer:** The primary hardware validation path was the Matter dimmable light and Matter fan implemented on ESP32.

**Backup Notes:** The motion-sensor path and extended cluster support exist in the repository, but they are not part of the core live-benchmarked final validation claim.

**Where this comes from:** `PPT: Experimental Results, Conclusion`; `Report: sec8-experimental-results.tex, sec9-conclusion.tex`

## Experimental Results, Limitations, Comparison, and Future Scope

### Q35. What exactly do your results prove?
**Short Answer:** The results prove that the core workflow works end to end: authentication, commissioning, live dashboard updates, device control, room assignment, notifications, and schedule-based automation persistence.

**Backup Notes:** The PPT results matrix covers FR-01 to FR-09, while the supplemental validation slide covers schedule-based automation and clearly separates observed constraints from successful paths.

**Where this comes from:** `PPT: Experimental Results, Experimental Results: Supplemental Validation`; `Report: sec8-experimental-results.tex`

### Q36. How did you prove real-time behavior?
**Short Answer:** We proved real-time behavior through WebSocket-backed device updates, including the test where a device change from one tab was reflected in another tab in real time.

**Backup Notes:** The report treats this as FR-07, and the dashboard app wires WebSocket events into Redux to update device state, notifications, and schedule-fire events.

**Where this comes from:** `PPT: Experimental Results`; `Report: sec8-experimental-results.tex`; `Code: electromation-dashboard/src/App.tsx, electromation-server/src/websocket/gateway.js`

### Q37. How does your system compare with existing smart-home systems?
**Short Answer:** Our proposed hub is positioned as cloud-free, open source, Matter-capable, custom-UI based, and backed by open firmware, which is a stronger full-stack openness claim than many existing systems.

**Backup Notes:** In the report comparison table, commercial ecosystems are not open source, while Home Assistant is open but not presented there as full open-firmware Matter validation in the same way.

**Where this comes from:** `Report: sec8-experimental-results.tex`; `PPT: Contributions, Conclusion`

### Q38. What limitations should you admit honestly if asked?
**Short Answer:** The core validation was focused on selected device paths, and not every implemented support path was fully live-benchmarked in the final evaluation.

**Backup Notes:** The report specifically marks the extended cluster paths as implemented but not benchmarked, and one supplemental automation execution case was recorded as an observed runtime constraint rather than a clean pass.

**Where this comes from:** `PPT: Experimental Results: Supplemental Validation`; `Report: sec8-experimental-results.tex`

### Q39. Is event-driven automation implemented right now?
**Short Answer:** No. Event-driven automation is future scope. What is implemented right now is schedule-based automation.

**Backup Notes:** This distinction is important. Do not say both are implemented. The PPT future-scope slide explicitly places event-driven automation in future work.

**Where this comes from:** `PPT: Experimental Results: Supplemental Validation, Conclusion: Future Scope`; `Report: sec8-experimental-results.tex, sec9-conclusion.tex`

### Q40. What is the most important future scope after this work?
**Short Answer:** A major next step is event-driven automation, because it would allow reactive behavior such as sensor-triggered actions instead of only scheduled routines.

**Backup Notes:** Other future-scope items include role-based access control, mobile application support, Zigbee bridging, opt-in remote cloud sync, energy monitoring, and multi-hub coordination.

**Where this comes from:** `PPT: Conclusion: Future Scope`; `Report: sec9-conclusion.tex`
