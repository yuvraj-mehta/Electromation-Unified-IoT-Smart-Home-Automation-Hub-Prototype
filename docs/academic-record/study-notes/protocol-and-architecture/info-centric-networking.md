# 03. Information-Centric IoT-Based Smart Home Control and Monitoring System

**Full Title:** Information-Centric IoT-Based Smart Home Control and Monitoring System
**BibTeX Key:** `info_centric_iot`
**PDF (local):** [Open PDF](../research-paper-Iot/Information-Centric%20IoT-Based%20Smart%20Home%20Control%20and%20Monitoring%20System.pdf)

---

## Reading Status
- [ ] Not Started
- [ ] Reading
- [ ] Extraction Complete

---

## What This Paper Is About
Proposes using Information-Centric Networking (ICN / Named Data Networking) as the transport
for smart home device control, eliminating cloud routers by naming data rather than endpoints.
Validates the cloud-free local control paradigm — a core goal of Electromation.

## Section-by-Section Reading Guide

| Section | Action | What to Look For |
|:--------|:------:|:-----------------|
| **Abstract** | ✅ READ | Core claim: local ICN vs cloud; note it |
| **I. Introduction** | ✅ READ | ⭐ Their cloud-dependency problem statement — quote this verbatim in Ch1 / Ch3 |
| **II. ICN / NDN Background** | ⏩ SKIM | What Named Data Networking is; you don't need to understand it deeply |
| **III. Proposed System Architecture** | ✅ READ | Their real-time monitoring architecture — compare data flow with our WebSocket pipeline |
| **IV. Device Control Mechanism** | ⏩ SKIM | How they send commands locally; contrast with our REST + WS approach |
| **V. Implementation** | ❌ SKIP | Very specific to their ICN setup |
| **VI. Results** | ✅ READ | ⭐ Any latency numbers (cloud vs local) — cite in Ch3 / Ch6 |
| **VII. Conclusion** | ✅ READ | Limitations of ICN deployment — use to justify our mainstream Node.js approach |
| **References** | ❌ SKIP | |

---

## Extraction Notes (by chapter)

### → Chapter 1 (Introduction)
- [ ] Use their cloud-dependency problem statement: privacy risks + latency (cite in Ch1.3)

### → Chapter 2 (Literature Review)
- [ ] Method: Information-Centric Networking (ICN / NDN)
- [ ] Key Contribution: Named-data approach for device discovery without cloud
- [ ] Limitation: ICN ecosystem adoption nascent; complex deployment
- [ ] Relevance: Validates our local-network paradigm; WebSocket achieves similar goals

### → Chapter 3 (Problem Definition)
- [ ] Evidence that cloud dependency is a real, documented problem

---

## Notable Quotes (with page numbers)
> *(fill after reading — look for their cloud latency claim)*

---

## Additional Sources to Study

| Source | What to Study | Link |
|:-------|:--------------|:-----|
| **Named Data Networking (NDN) Project** | What ICN/NDN is — background for understanding this paper | [named-data.net](https://named-data.net/) |
| **WebSocket vs REST (MDN)** | Why we use WebSocket for real-time — contrast with ICN | [developer.mozilla.org/WebSockets](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API) |
| **Cloud vs Local Smart Home (Article)** | Practical arguments for local processing | Search "local smart home vs cloud 2024 privacy" |
| **Express.js Docs** | Our REST API framework — the mainstream alternative to ICN | [expressjs.com](https://expressjs.com/) |
