# 12. A Trustable Federated Learning Framework for Rapid Fire Smoke Detection at the Edge in Smart Home Environments

**Full Title:** A Trustable Federated Learning Framework for Rapid Fire Smoke Detection at the Edge in Smart Home Environments
**BibTeX Key:** `federated_smoke`
**PDF (local):** [Open PDF](../research-paper-Iot/A%20Trustable%20Federated%20Learning%20Framework%20for%20Rapid%20Fire%20Smoke%20Detection%20at%20the%20Edge%20in%20Smart%20Home%20Environments.pdf)

---

## Reading Status
- [ ] Not Started
- [ ] Reading
- [ ] Extraction Complete

---

## What This Paper Is About
Proposes a federated learning framework where fire/smoke detection models are trained
locally on smart home sensor data — raw data never leaves the device. Strong validation
of the local-first, privacy-preserving architecture paradigm our project follows.

## Section-by-Section Reading Guide

| Section | Action | What to Look For |
|:--------|:------:|:-----------------|
| **Abstract** | ✅ READ | Core claim: federated learning for privacy-preserving on-device smoke detection |
| **I. Introduction** | ✅ READ | Why raw data leaving the device is a privacy problem — cite in Ch1 / Ch7 |
| **II. Federated Learning Background** | ✅ READ | What FL is: local training + aggregate updates — understand the 2-paragraph version |
| **III. System Architecture** | ✅ READ | ⭐ Edge model training pipeline — compare privacy model with our local-first approach |
| **IV. Trust Mechanism** | ⏩ SKIM | How they ensure federated updates are not poisoned — interesting but not core for our report |
| **V. Implementation** | ⏩ SKIM | Hardware and framework used; check model size vs ESP32 constraints |
| **VI. Results** | ✅ READ | ⭐ Detection accuracy, inference latency — cite in Ch7 as evidence that edge AI is viable |
| **VII. Communication Overhead** | ✅ READ | Cost of model update rounds — compare with our 30s heartbeat as design tradeoff reference |
| **VIII. Conclusion** | ✅ READ | Future directions for FL in smart homes — cite in Ch7 Phase 5 |
| **References** | ❌ SKIP | |

---

## Extraction Notes (by chapter)

### → Chapter 2 (Literature Review)
- [ ] Method: Federated Learning + edge inference on smart home sensors
- [ ] Key Contribution: Privacy-preserving detection without raw data leaving the device
- [ ] Limitation: Communication overhead for model updates; hardware constraints
- [ ] Relevance: Validates local-first processing; motivates our cloud-free architecture

### → Chapter 5 (Implementation)
- [ ] Edge-side processing as parallel to our on-device Matter firmware — reference as related approach

### → Chapter 7 (Future Scope)
- [ ] Cite for "Federated Privacy" Phase 5 bullet — on-device anomaly detection

---

## Notable Quotes (with page numbers)
> *(fill after reading — note the privacy preservation statement)*

---

## Additional Sources to Study

| Source | What to Study | Link |
|:-------|:--------------|:-----|
| **Google's Federated Learning Blog** | Accessible explanation of federated learning | [ai.googleblog.com/federated-learning](https://ai.googleblog.com/2017/04/federated-learning-collaborative.html) |
| **TensorFlow Federated (TFF)** | Framework for federated learning — what this paper likely uses | [tensorflow.org/federated](https://www.tensorflow.org/federated) |
| **TensorFlow Lite for ESP32** | Running ML models on our exact hardware | [github.com/espressif/esp-tflite-micro](https://github.com/espressif/esp-tflite-micro) |
| **PySyft (OpenMined)** | Privacy-preserving ML framework — alternative to TFF | [github.com/OpenMined/PySyft](https://github.com/OpenMined/PySyft) |
| **Matter Smoke CO Alarm Cluster** | `SmokeCoAlarm` (0x005C) — how Matter handles smoke detection natively | [csa-iot.org spec](https://csa-iot.org/developer-resource/specifications-download-request/) |
