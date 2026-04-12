# 08. Uncovering Access Token Security Flaws in Multiuser Scenario of Smart Home Platforms

**Full Title:** Uncovering Access Token Security Flaws in Multiuser Scenario of Smart Home Platforms
**BibTeX Key:** `token_security_flaws`
**PDF (local):** [Open PDF](../research-paper-Iot/Uncovering%20Access%20Token%20Security%20Flaws%20in%20Multiuser%20Scenario%20of%20Smart%20Home%20Platforms.pdf)

---

## Reading Status
- [ ] Not Started
- [ ] Reading
- [ ] Extraction Complete

---

## What This Paper Is About
A black-box security audit of major commercial smart home platforms (likely Alexa, Google Home,
SmartThings) that uncovers specific token reuse, infinite validity, and revocation failure
vulnerabilities. **This is the most critical paper for justifying our security design.**

## ⭐ HIGH PRIORITY — Read this before writing Ch3 and Ch4.

## Section-by-Section Reading Guide

| Section | Action | What to Look For |
|:--------|:------:|:-----------------|
| **Abstract** | ✅ READ | Core claim: which platforms are vulnerable, what was found |
| **I. Introduction** | ✅ READ | ⭐ Why token security matters; impact of stolen/reused tokens — quote this in Ch3 |
| **II. Background (JWT / OAuth / Smart Home Auth)** | ✅ READ | How smart home auth is supposed to work — establishes baseline |
| **III. Vulnerability Analysis / Methodology** | ✅ READ | ⭐ How they discovered flaws (black-box testing); which platforms were tested — name them in Ch3 |
| **IV. Identified Flaws** | ✅ READ | ⭐⭐ CRITICAL — List every flaw type found (reuse, no expiry, no revocation, shared tokens) |
| **V. Attack Scenarios** | ✅ READ | ⭐ Concrete attacks — map each to our mitigation in Ch4 security design |
| **VI. Mitigation / Recommendations** | ✅ READ | ⭐ Their recommended fixes — confirm our JWT expiry + rotation implements them |
| **VII. Evaluation** | ⏩ SKIM | How many platforms affected; severity ratings |
| **VIII. Conclusion** | ✅ READ | Summary of findings — paraphrase in Ch3 problem statement |
| **References** | ⏩ SKIM | Look for RFC 6750, RFC 7519 citations — confirms standard references |

---

## Extraction Notes (by chapter)

### → Chapter 2 (Literature Review)
- [ ] Method: Black-box analysis of commercial smart home platform tokens
- [ ] Key Contribution: Exposed token reuse and revocation failures in major platforms
- [ ] Limitation: Only tested platforms; no fix proposed; findings may be patched since
- [ ] Relevance: Directly motivated our 15-min access token expiry + refresh-token rotation

### → Chapter 3 (Problem Definition)
- [ ] Name the specific vulnerability types found (cite in Section 3.2.3: Security Vulnerabilities)
- [ ] Which platforms were affected — justifies that even large players get this wrong

### → Chapter 4 (System Design)
- [ ] Create a table: [Their Vulnerability] → [Our Mitigation] (e.g., infinite token → 15-min expiry)

---

## Notable Quotes (with page numbers)
> *(PRIORITY — this paper likely has very quotable findings; note page numbers carefully)*

---

## Additional Sources to Study

| Source | What to Study | Link |
|:-------|:--------------|:-----|
| **OWASP API Security Top 10** | Broken auth + improper token handling (directly relevant) | [owasp.org/API-Security](https://owasp.org/www-project-api-security/) |
| **RFC 6750 — Bearer Token Usage** | The official spec for how Bearer tokens should be used in HTTP | [datatracker.ietf.org/doc/html/rfc6750](https://datatracker.ietf.org/doc/html/rfc6750) |
| **RFC 7519 — JWT Standard** | The formal JWT specification — understand the claims our tokens use | [datatracker.ietf.org/doc/html/rfc7519](https://datatracker.ietf.org/doc/html/rfc7519) |
| **Auth0: Refresh Token Rotation** | How and why to rotate refresh tokens (our implementation pattern) | [auth0.com/docs/secure/tokens/refresh-tokens/refresh-token-rotation](https://auth0.com/docs/secure/tokens/refresh-tokens/refresh-token-rotation) |
| **Have I Been Pwned (Research Context)** | Real-world impact of token leaks — useful for report background | [haveibeenpwned.com](https://haveibeenpwned.com/) |
