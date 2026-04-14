# 06. H-SecNet: Lightweight and Adaptable Security Framework for IoT-Integrated Consumer Electronics

**Full Title:** H-SecNet: Lightweight and Adaptable Security Framework for IoT-Integrated Consumer Electronics
**BibTeX Key:** `hsecnet_security`
**PDF (local):** [Open PDF](../research-paper-Iot/H-SecNet%20Lightweight%20and%20Adaptable%20Security%20Framework%20for%20IoT-Integrated%20Consumer%20Electronics.pdf)

---

## Reading Status
- [ ] Not Started
- [ ] Reading
- [ ] Extraction Complete

---

## What This Paper Is About
Proposes H-SecNet — a lightweight, TLS-variant security framework for resource-constrained
IoT consumer electronics (low CPU/RAM). Relevant for benchmarking our WebSocket 10 KB cap
and understanding security overhead on embedded devices like the ESP32.

## Section-by-Section Reading Guide

| Section | Action | What to Look For |
|:--------|:------:|:-----------------|
| **Abstract** | ✅ READ | What "lightweight" means here — reduced handshake, smaller cert, etc. |
| **I. Introduction** | ✅ READ | IoT threat landscape; why standard TLS is too heavy for consumer devices |
| **II. Background / TLS Review** | ⏩ SKIM | How standard TLS works — skim if you already know TLS basics |
| **III. H-SecNet Design** | ✅ READ | ⭐ Their lightweight approach — what they removed from TLS; note which attack vectors persist |
| **IV. Key Exchange Mechanism** | ⏩ SKIM | Cryptographic details — skim unless you want the math; note any overhead figures |
| **V. Implementation** | ⏩ SKIM | Hardware tested — check if ESP32-class MCU is included |
| **VI. Performance Evaluation** | ✅ READ | ⭐ CPU overhead %, latency added, memory usage — use in Ch4 to justify our 10 KB WS cap |
| **VII. Security Analysis** | ✅ READ | Attack categories addressed — compare with our threat model in Ch4 |
| **VIII. Conclusion** | ✅ READ | Hardware limitations — note for Ch2 limitation column |
| **References** | ❌ SKIP | |

---

## Extraction Notes (by chapter)

### → Chapter 2 (Literature Review)
- [ ] Method: Lightweight TLS variant for IoT consumer electronics
- [ ] Key Contribution: Adaptable security for resource-constrained devices
- [ ] Limitation: Tested on specific hardware; key exchange overhead present
- [ ] Relevance: Benchmarks our 10 KB WS payload cap and JWT token strategy

### → Chapter 4 (System Design)
- [ ] Security overhead numbers — justify our design constants
- [ ] Threat categories they identify that we also address

### → Chapter 6 (Results)
- [ ] Any security overhead measurement to reference in our comparison

---

## Notable Quotes (with page numbers)
> *(fill after reading)*

---

## Additional Sources to Study

| Source | What to Study | Link |
|:-------|:--------------|:-----|
| **TLS 1.3 Overview (Cloudflare)** | How modern TLS works — background for understanding H-SecNet | [cloudflare.com/learning/ssl/tls-1-3](https://www.cloudflare.com/learning/ssl/tls-1-3/) |
| **Matter Security Model (CSA Whitepaper)** | How Matter uses PASE + CASE for commissioning security | [csa-iot.org/developer-resource](https://csa-iot.org/developer-resource/specifications-download-request/) |
| **OWASP IoT Attack Surface** | IoT-specific threat categories | [owasp.org/www-project-iot](https://owasp.org/www-project-internet-of-things/) |
| **ESP32 Security Features (Espressif)** | Secure boot, flash encryption on our firmware hardware | [docs.espressif.com/esp32/security](https://docs.espressif.com/projects/esp-idf/en/stable/esp32/security/index.html) |
| **ws library (Node.js WebSocket)** | Our WebSocket implementation — payload handling internals | [github.com/websockets/ws](https://github.com/websockets/ws) |
