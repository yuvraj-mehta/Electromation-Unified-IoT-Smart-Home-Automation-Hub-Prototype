# 07. ProMESh: A Proactive Multi-Level Elastic Framework for Smart Homes

**Full Title:** ProMESh: A Proactive Multi-Level Elastic Framework for Smart Homes
**BibTeX Key:** `promesh_framework`
**PDF (local):** [Open PDF](../research-paper-Iot/ProMESh%20A%20Proactive%20Multi-Level%20Elastic%20Framework%20for%20Smart%20Homes.pdf)

---

## Reading Status
- [ ] Not Started
- [ ] Reading
- [ ] Extraction Complete

---

## What This Paper Is About
Proposes ProMESh — a multi-level elastic resource management framework that proactively
scales compute resources across heterogeneous smart home workloads. Useful for validating
our modular, layered architecture and the rationale behind our Phase A/B boot sequence.

## Section-by-Section Reading Guide

| Section | Action | What to Look For |
|:--------|:------:|:-----------------|
| **Abstract** | ✅ READ | Their core idea: proactive elasticity for smart home workloads |
| **I. Introduction** | ✅ READ | Why reactive resource handling is insufficient for smart homes |
| **II. Related Work** | ❌ SKIP | |
| **III. ProMESh Architecture** | ✅ READ | ⭐ Multi-layer architecture diagram — compare each layer with our 3-tier design |
| **IV. Proactive Resource Management** | ⏩ SKIM | How they predict load — note the proactive vs reactive distinction for Ch4 |
| **V. Service Availability** | ✅ READ | ⭐ How they guarantee API uptime — connects directly to our Phase A/B boot + readiness middleware |
| **VI. Evaluation** | ⏩ SKIM | Scale of infrastructure needed — use the limitation in Ch2 table |
| **VII. Conclusion** | ✅ READ | Why their approach needs heavy infra — justifies our lightweight single-server choice |
| **References** | ❌ SKIP | |

---

## Extraction Notes (by chapter)

### → Chapter 2 (Literature Review)
- [ ] Method: Proactive resource elasticity for heterogeneous smart home workloads
- [ ] Key Contribution: Multi-level framework for dynamic workload handling at home scale
- [ ] Limitation: Significant infrastructure needed; not suited for consumer deployment
- [ ] Relevance: Validates modular architecture; motivates Phase A/B boot design

### → Chapter 4 (System Design)
- [ ] Multi-layer design reference for our 3-tier architecture justification
- [ ] Availability guarantee pattern → our readiness middleware

---

## Notable Quotes (with page numbers)
> *(fill after reading)*

---

## Additional Sources to Study

| Source | What to Study | Link |
|:-------|:--------------|:-----|
| **12-Factor App (Heroku)** | Principles of modern, resilient server design — context for our boot sequence | [12factor.net](https://12factor.net/) |
| **Node.js Event Loop (Official)** | How the event loop works — why blocking boot is bad | [nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick) |
| **Express.js Middleware Guide** | How middleware chains work — context for our readiness check | [expressjs.com/guide/using-middleware](https://expressjs.com/en/guide/using-middleware.html) |
| **Microservices vs Monolith (Martin Fowler)** | Architecture tradeoffs relevant to our single-server design | [martinfowler.com/articles/microservices](https://martinfowler.com/articles/microservices.html) |
