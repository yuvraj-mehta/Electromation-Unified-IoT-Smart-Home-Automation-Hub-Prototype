# 05. SAAC: Secure Access Control Management Framework for Multi-User Smart Home Systems

**Full Title:** SAAC: Secure Access Control Management Framework for Multi-User Smart Home Systems
**BibTeX Key:** `saac_security`
**PDF (local):** [Open PDF](../research-paper-Iot/SAAC%20Secure%20Access%20Control%20Management%20Framework%20for%20Multi-User%20Smart%20Home%20Systems.pdf)

---

## Reading Status
- [ ] Not Started
- [ ] Reading
- [ ] Extraction Complete

---

## What This Paper Is About
Proposes SAAC — an Attribute-Based Access Control (ABAC) framework for fine-grained,
per-user device permission management in a multi-member household. Directly motivates our
JWT-based multi-user auth strategy and per-user WebSocket isolation.

## Section-by-Section Reading Guide

| Section | Action | What to Look For |
|:--------|:------:|:-----------------|
| **Abstract** | ✅ READ | Core claim: ABAC for multi-user smart homes |
| **I. Introduction** | ✅ READ | Multi-user access control problem — real households have guests, kids, owners — cite in Ch3 |
| **II. Related Work** | ❌ SKIP | |
| **III. SAAC Framework Design** | ✅ READ | ⭐ ABAC policy model — how roles/attributes map to device permissions; compare with our JWT user-scoping |
| **IV. Access Control Policy** | ✅ READ | Policy rules structure — note any token or session management recommendations |
| **V. Security Analysis** | ✅ READ | ⭐ What attacks it prevents — map each to our JWT 15-min expiry and per-user WS isolation |
| **VI. Evaluation** | ⏩ SKIM | Performance overhead; scalability limits — use as Ch2 limitation |
| **VII. Conclusion** | ✅ READ | Future work — note any token rotation recommendations |
| **References** | ❌ SKIP | |

---

## Extraction Notes (by chapter)

### → Chapter 2 (Literature Review)
- [ ] Method: Attribute-Based Access Control (ABAC) framework
- [ ] Key Contribution: Fine-grained per-member device access management
- [ ] Limitation: Complex policy administration; limited scalability for large homes
- [ ] Relevance: Informs our JWT-based multi-user auth + per-user WebSocket isolation

### → Chapter 3 (Problem Definition)
- [ ] Evidence of multi-user access control as a real smart home security problem

### → Chapter 4 (System Design)
- [ ] ABAC role model → map to our simpler JWT user-scoped model
- [ ] Any token duration or invalidation recommendation

---

## Notable Quotes (with page numbers)
> *(fill after reading)*

---

## Additional Sources to Study

| Source | What to Study | Link |
|:-------|:--------------|:-----|
| **JWT.io Introduction** | How JSON Web Tokens work — our auth mechanism | [jwt.io/introduction](https://jwt.io/introduction/) |
| **OWASP JWT Cheatsheet** | JWT security best practices (token expiry, rotation) | [cheatsheetseries.owasp.org](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html) |
| **NIST ABAC Guide (SP 800-162)** | Official ABAC specification — background for understanding this paper | [nvlpubs.nist.gov](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-162.pdf) |
| **Auth0 Blog: Access Control** | RBAC vs ABAC explained simply | [auth0.com/blog](https://auth0.com/blog/role-based-access-control-rbac-and-rich-authorization-requests/) |
| **Passport.js Docs** | Node.js auth middleware pattern (context for our implementation) | [passportjs.org](https://www.passportjs.org/) |
