# 11. Toward Personalization of User Preferences in Partially Observable Smart Home Environments

**Full Title:** Toward Personalization of User Preferences in Partially Observable Smart Home Environments
**BibTeX Key:** `personalization_smarthome`
**PDF (local):** [Open PDF](../research-paper-Iot/Toward%20Personalization%20of%20User%20Preferences%20in%20Partially%20Observable%20Smart%20Home%20Environments.pdf)

---

## Reading Status
- [ ] Not Started
- [ ] Reading
- [ ] Extraction Complete

---

## What This Paper Is About
Proposes a Partially Observable Markov Decision Process (POMDP) model to automatically
learn user device preferences from incomplete observations in smart homes. Directly relevant
to our Phase 3 future scope (preference-aware automation layer).

## Section-by-Section Reading Guide

| Section | Action | What to Look For |
|:--------|:------:|:-----------------|
| **Abstract** | ✅ READ | Core claim: POMDP for learning preferences from partial observations |
| **I. Introduction** | ✅ READ | Why user preference automation matters — use in Ch7 Phase 3 motivation |
| **II. POMDP Background** | ⏩ SKIM | What a POMDP is (State, Action, Observation, Reward, Transition) — skim if unfamiliar, note the definition |
| **III. Problem Formulation** | ✅ READ | ⭐ How they model home state as partially observable — quote the formulation in Ch7 |
| **IV. Preference Learning Algorithm** | ⏩ SKIM | The learning procedure; cold-start mitigation strategy |
| **V. Cold-Start Problem** | ✅ READ | ⭐ Why you need usage history first — use as limitation in Ch2 and Ch7 caveat |
| **VI. Evaluation** | ✅ READ | Accuracy improvement over baseline with usage data — supports Phase 3 value claim |
| **VII. Conclusion** | ✅ READ | Future directions — align with our Phase 3 intelligence layer description |
| **References** | ❌ SKIP | |

---

## Extraction Notes (by chapter)

### → Chapter 2 (Literature Review)
- [ ] Method: POMDP for learning preferences from partial observations
- [ ] Key Contribution: Automated user preference learning for device automation triggers
- [ ] Limitation: Cold-start problem; requires significant usage history to be useful
- [ ] Relevance: Motivates Phase 3 preference-aware automation in roadmap

### → Chapter 7 (Future Scope)
- [ ] Cite as motivation for "Preference Learning" bullet in Phase 3
- [ ] POMDP as the algorithm we would use in future implementation

---

## Notable Quotes (with page numbers)
> *(fill after reading — note the POMDP definition and cold-start problem statement)*

---

## Additional Sources to Study

| Source | What to Study | Link |
|:-------|:--------------|:-----|
| **POMDP Tutorial (Cornell)** | What POMDPs are — understand the math referenced in this paper | [cs.cornell.edu/courses/cs4780](http://www.cs.cornell.edu/courses/cs4780/) |
| **Reinforcement Learning (Sutton & Barto)** | Free textbook — Ch17 covers POMDPs | [incompleteideas.net/book/the-book-2nd.html](http://incompleteideas.net/book/the-book-2nd.html) |
| **Google Home Routines** | What a commercial preference/automation system looks like to end users | [support.google.com/googlenest/answer](https://support.google.com/googlenest/answer/9267625) |
| **Apple Shortcuts + HomeKit Automation** | Another real-world example of preference-based smart home automation | [support.apple.com/guide/shortcuts](https://support.apple.com/guide/shortcuts) |
