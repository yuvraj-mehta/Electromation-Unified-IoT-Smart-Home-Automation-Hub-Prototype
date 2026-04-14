# 04. Real-Time Intelligent Control Systems for Energy Efficiency in Smart Homes Using IoT Sensors

**Full Title:** Real-Time Intelligent Control Systems for Energy Efficiency in Smart Homes Using IoT Sensors
**BibTeX Key:** `realtime_energy_iot`
**PDF (local):** [Open PDF](../research-paper-Iot/Real-Time%20Intelligent%20Control%20Systems%20for%20Energy%20Efficiency%20in%20Smart%20Homes%20Using%20IoT%20Sensors.pdf)

---

## Reading Status
- [ ] Not Started
- [ ] Reading
- [ ] Extraction Complete

---

## What This Paper Is About
Proposes a real-time IoT sensor-driven system with edge ML inference for intelligent energy
management in smart homes. Key for our Ch6 comparison table and Ch7 Phase 3 future scope
(energy monitoring + intelligent actuator scheduling).

## Section-by-Section Reading Guide

| Section | Action | What to Look For |
|:--------|:------:|:-----------------|
| **Abstract** | ✅ READ | Core claim: real-time sensor-driven energy control |
| **I. Introduction** | ✅ READ | Smart home energy waste statistics — cite in Ch1 background |
| **II. Related Work** | ❌ SKIP | |
| **III. System Architecture** | ✅ READ | Sensor → inference → actuator pipeline — compare timing with our WebSocket event loop |
| **IV. Energy Profiling Methodology** | ⏩ SKIM | How they measure per-device energy — note the approach for Ch7 Phase 3 future scope |
| **V. ML / Inference Model** | ⏩ SKIM | What model they use; hardware requirements — note infra cost as limitation |
| **VI. Results** | ✅ READ | ⭐ Response time (ms), energy savings (%) — copy exact numbers for Ch6 comparison table |
| **VII. Conclusion & Future Work** | ✅ READ | ⭐ Their future directions align with our Phase 3 energy monitoring roadmap — cite in Ch7 |
| **References** | ❌ SKIP | |

---

## Extraction Notes (by chapter)

### → Chapter 1 (Introduction)
- [ ] IoT sensor market growth statistics

### → Chapter 2 (Literature Review)
- [ ] Method: IoT sensors + ML inference at edge
- [ ] Key Contribution: Real-time energy profiling with intelligent actuator scheduling
- [ ] Limitation: Requires dedicated edge ML hardware; high setup cost
- [ ] Relevance: Informs Phase 3 future scope; validates edge-first processing

### → Chapter 6 (Results)
- [ ] Their measured control-loop latency — note for comparison table

### → Chapter 7 (Future Scope)
- [ ] Cite as motivation for Phase 3 energy optimization extension

---

## Notable Quotes (with page numbers)
> *(fill after reading — look for ms-level latency values)*

---

## Additional Sources to Study

| Source | What to Study | Link |
|:-------|:--------------|:-----|
| **TensorFlow Lite for Microcontrollers** | Edge ML on ESP32 — relevant for Phase 3 | [tensorflow.org/lite/microcontrollers](https://www.tensorflow.org/lite/microcontrollers) |
| **Matter Energy Cluster Spec** | `ElectricalMeasurement` cluster (0x0B04) for future energy monitoring | [csa-iot.org spec](https://csa-iot.org/developer-resource/specifications-download-request/) |
| **Home Assistant Energy Dashboard** | What a production energy monitoring UX looks like | [home-assistant.io/docs/energy](https://www.home-assistant.io/docs/energy/) |
| **IoT Analytics (Market Research)** | Smart home IoT statistics for Ch1 background | [iot-analytics.com](https://iot-analytics.com/) |
