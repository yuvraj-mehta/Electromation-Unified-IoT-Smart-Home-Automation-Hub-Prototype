# 09. Streaming Processing for ADL Monitoring in Smart Home Environments

**Full Title:** Streaming Processing for ADL Monitoring in Smart Home Environments
**BibTeX Key:** `adl_streaming`
**PDF (local):** [Open PDF](../research-paper-Iot/Streaming%20Processing%20for%20ADL%20Monitoring%20in%20Smart%20Home%20Environments.pdf)

---

## Reading Status
- [ ] Not Started
- [ ] Reading
- [ ] Extraction Complete

---

## What This Paper Is About
Proposes a low-latency stream processing pipeline for detecting Activities of Daily Living
(ADL) — walking, sitting, cooking, etc. — using smart home sensors. Validates real-time event
streaming as an architecture pattern; our WebSocket gateway achieves the same goal.

## Section-by-Section Reading Guide

| Section | Action | What to Look For |
|:--------|:------:|:-----------------|
| **Abstract** | ✅ READ | Core claim: stream processing for ADL monitoring |
| **I. Introduction** | ✅ READ | Why real-time processing matters for smart home monitoring — cite in Ch1 |
| **II. Related Work** | ❌ SKIP | |
| **III. Streaming Architecture** | ✅ READ | ⭐ Pipeline diagram: sensor → stream processor → subscriber — compare with our WS gateway |
| **IV. Event Filtering & Routing** | ✅ READ | How events are dispatched to correct subscribers — compare with our sendToUser() pattern |
| **V. Implementation** | ⏩ SKIM | Sensor hardware and stream platform used (Kafka? Flink?) |
| **VI. Results** | ✅ READ | ⭐ Event detection latency (ms) — note for Ch6 table; compare with our <50ms target |
| **VII. Conclusion** | ✅ READ | Limitations (dense sensor requirement) — use in Ch2 limitation column |
| **References** | ❌ SKIP | |

---

## Extraction Notes (by chapter)

### → Chapter 2 (Literature Review)
- [ ] Method: Stream processing on heterogeneous smart home sensor events
- [ ] Key Contribution: Low-latency ADL event detection pipeline
- [ ] Limitation: Requires dense multi-sensor deployment
- [ ] Relevance: Validates our WebSocket streaming architecture for real-time event delivery

### → Chapter 5 (Implementation)
- [ ] Streaming event dispatch pattern — reference as related work context

---

## Notable Quotes (with page numbers)
> *(fill after reading — note any sub-100ms latency claims)*

---

## Additional Sources to Study

| Source | What to Study | Link |
|:-------|:--------------|:-----|
| **Apache Kafka (Concepts)** | Industry-standard stream processing — understand the paradigm | [kafka.apache.org/intro](https://kafka.apache.org/intro) |
| **WebSocket API (MDN)** | Client-side WebSocket API — how browsers receive our streamed events | [developer.mozilla.org/WebSocket](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket) |
| **Redis Pub/Sub** | Alternative pattern for event streaming — context for our ws approach | [redis.io/docs/manual/pubsub](https://redis.io/docs/latest/develop/interact/pubsub/) |
| **Server-Sent Events vs WebSocket** | Trade-off analysis — why we chose WebSocket | [developer.mozilla.org/en-US/docs/Web/API/Server-sent_events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events) |
