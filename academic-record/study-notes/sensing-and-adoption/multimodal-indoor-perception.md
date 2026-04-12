# 10. Through Diverse Lenses: Multimodal Collaborative Perception for Indoor Scenes in Smart Home Systems

**Full Title:** Through Diverse Lenses: Multimodal Collaborative Perception for Indoor Scenes in Smart Home Systems
**BibTeX Key:** `multimodal_indoor`
**PDF (local):** [Open PDF](../research-paper-Iot/Through%20Diverse%20Lenses%20Multimodal%20Collaborative%20Perception%20for%20Indoor%20Scenes%20in%20Smart%20Home%20Systems.pdf)

---

## Reading Status
- [ ] Not Started
- [ ] Reading
- [ ] Extraction Complete

---

## What This Paper Is About
Proposes a multimodal sensor fusion approach (camera + depth sensors) for room-level
context awareness in smart homes. Tangential to our project but supports our room-based
device organisation and motivates future Phase 5 sensor integration work.

## ⬇ LOW PRIORITY — Abstract + Conclusion only. ~15 minutes total.

## Section-by-Section Reading Guide

| Section | Action | What to Look For |
|:--------|:------:|:-----------------|
| **Abstract** | ✅ READ | 2-sentence summary; note their hardware setup (camera + depth sensor) |
| **I. Introduction** | ⏩ SKIM | Room-level context motivation — 1-paragraph read only |
| **II–IV. Technical Methods** | ❌ SKIP | Very deep CV/ML — not needed for our report |
| **V. Privacy & Ethics** | ✅ READ | ⭐ Camera-based privacy concerns — cite as limitation; justifies our no-camera approach |
| **VI. Room-Based Context Model** | ✅ READ | How rooms are modelled — validates our room-based device grouping in the DB schema |
| **VII. Results** | ❌ SKIP | |
| **VIII. Conclusion** | ✅ READ | Future sensor integration directions — cite in Ch7 Phase 5 multi-sensor roadmap |
| **References** | ❌ SKIP | |

---

## Extraction Notes (by chapter)

### → Chapter 2 (Literature Review)
- [ ] Method: Multimodal sensor fusion (camera + depth)
- [ ] Key Contribution: Collaborative perception for room-level context awareness
- [ ] Limitation: High compute requirements; camera-based privacy concerns
- [ ] Relevance: Motivates room-based device organisation; future sensor extension

### → Chapter 7 (Future Scope)
- [ ] Reference for Phase 5 multi-sensor integration long-term roadmap

---

## Notable Quotes (with page numbers)
> *(skim only — note the privacy limitation statement if present)*

---

## Additional Sources to Study

| Source | What to Study | Link |
|:-------|:--------------|:-----|
| **OpenCV Python Tutorial** | Computer vision basics — background for understanding sensor fusion | [docs.opencv.org/4.x/d6/d00/tutorial_py_root](https://docs.opencv.org/4.x/d6/d00/tutorial_py_root.html) |
| **Matter Occupancy Sensing Cluster** | `OccupancySensing` (0x0406) — the Matter way to do room detection | [csa-iot.org spec](https://csa-iot.org/developer-resource/specifications-download-request/) |
| **Apple HomeKit Room API** | How commercial systems implement room grouping — compare with our DB design | [developer.apple.com/homekit](https://developer.apple.com/homekit/) |
