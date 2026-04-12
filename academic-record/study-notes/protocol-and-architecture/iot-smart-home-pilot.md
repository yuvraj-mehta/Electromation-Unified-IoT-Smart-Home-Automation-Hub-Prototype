# 02. Design and Implementation of a Pilot Model for IoT Smart Home Networks

**Full Title:** Design and Implementation of a Pilot Model for IoT Smart Home Networks
**BibTeX Key:** `iot_smart_home_pilot`
**PDF (local):** [Open PDF](../research-paper-Iot/Design%20and%20Implementation%20of%20a%20Pilot%20Model%20for%20IoT%20Smart%20Home%20Networks.pdf)

---

## Reading Status
- [ ] Not Started
- [ ] Reading
- [ ] Extraction Complete

---

## What This Paper Is About
A hands-on pilot implementation of a local IoT smart home network using a Raspberry Pi hub
and MQTT message broker. Good direct comparison point for our architecture — they do what
we do, but with an older, less secure protocol stack.

## Section-by-Section Reading Guide

| Section | Action | What to Look For |
|:--------|:------:|:-----------------|
| **Abstract** | ✅ READ | Their one-line claim; note the hardware they used (Pi, Arduino, etc.) |
| **I. Introduction** | ✅ READ | IoT smart home background stats; problem statement — cite intro stats in Ch1 |
| **II. Related Work** | ❌ SKIP | We write our own literature review |
| **III. System Architecture** | ✅ READ | ⭐ Their architecture diagram — compare each layer with our 3-tier architecture |
| **IV. Communication Protocol (MQTT)** | ✅ READ | How MQTT works; why it lacks end-to-end security — contrast with Matter in Ch3 |
| **V. Hardware Setup / Implementation** | ⏩ SKIM | Devices used; any wiring or GPIO details |
| **VI. Results** | ✅ READ | ⭐ Latency and reliability numbers — copy for Ch6 comparison table |
| **VII. Conclusion & Limitations** | ✅ READ | ⭐ Their admitted limitations = our problem statement in Ch3 |
| **References** | ❌ SKIP | |

---

## Extraction Notes (by chapter)

### → Chapter 1 (Introduction)
- [ ] Background statistics on IoT smart home deployments
- [ ] Why a local hub is preferred over cloud

### → Chapter 2 (Literature Review)
- [ ] Method: Raspberry Pi hub + MQTT broker
- [ ] Key Contribution: Pilot model for local-network device management
- [ ] Limitation: MQTT lacks end-to-end security; proprietary device pairing
- [ ] Relevance: Motivates local-first hub design; Matter improves on MQTT's security

### → Chapter 3 (Problem Definition)
- [ ] Key limitation of their system that our system explicitly addresses

---

## Notable Quotes (with page numbers)
> *(fill after reading — look for latency numbers)*

---

## Additional Sources to Study

| Source | What to Study | Link |
|:-------|:--------------|:-----|
| **MQTT v5.0 Spec (OASIS)** | How MQTT works — to understand why Matter is better | [mqtt.org/mqtt-specification](https://mqtt.org/mqtt-specification/) |
| **Raspberry Pi IoT Tutorial** | Setting up a Pi as a local hub — context for this paper | [raspberrypi.com/tutorials](https://www.raspberrypi.com/tutorials/) |
| **MQTT vs Matter (Blog)** | Side-by-side comparison of the two protocols | Search "MQTT vs Matter protocol comparison 2024" |
| **Node-RED** | Visual IoT automation tool often used with MQTT-based hubs | [nodered.org](https://nodered.org/) |
| **Home Assistant MQTT Docs** | How a real system uses MQTT — comparison reference | [home-assistant.io/integrations/mqtt](https://www.home-assistant.io/integrations/mqtt/) |
