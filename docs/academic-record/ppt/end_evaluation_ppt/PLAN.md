# Implementation Plan: End-Semester PPT Complete Rewrite

## Objective
Replace the entire content of `docs/academic-record/ppt/end_evaluation_ppt/main.tex` by
rewriting it from scratch using:
- **Format source**: `ppt-template/main.tex` (Madrid theme, exact section order and table layout)
- **Content source**: Finalized project report in `docs/academic-record/project-report/pages/`

The project report must NOT be touched. Only the PPT file changes.

---

## Source Analysis

### Template Section Order (`ppt-template/main.tex`)
The template defines the canonical section order — the new PPT must follow it exactly:
1. Introduction
2. Literature Review *(as a 5-column table: Author | Year | Method | Key Contribution | Limitations)*
3. Problem Statement
4. Objectives
5. Proposed Methodology
6. System Architecture
7. Implementation
8. Results and Discussion
9. Applications
10. Conclusion
11. Future Work
12. References

### Content Mapping from Project Report

| PPT Section | Source in Report |
|---|---|
| Introduction | `ch1-introduction.tex` → Background, Matter Protocol, Project Overview |
| Literature Review | `ch2-literature-review.tex` → 4 representative papers with method + limitations |
| Problem Statement | `ch1-introduction.tex` → Motivation subsection |
| Objectives | `ch1-introduction.tex` → Objectives subsection (6 items) |
| Proposed Methodology | `ch5-implementation.tex` → Parallel boot, Matter SDK embedding, optimistic UI |
| System Architecture | `ch4-system-design.tex` → 3-tier description (Client / Hub / Device) |
| Implementation | `ch5-implementation.tex` → Frontend, Backend, Firmware, Communication |
| Results and Discussion | `ch6-results.tex` → Functional testing table (9 rows) + perf benchmarks |
| Applications | `ch1-introduction.tex` scope + `ch7-conclusion.tex` contributions |
| Conclusion | `ch7-conclusion.tex` → Conclusion subsection (6 achieved objectives) |
| Future Work | `ch7-conclusion.tex` → All 3 future scope subsections |
| References | `references.bib` → 4–5 most cited papers |

### Strict Content Rules (from report decisions)
- **NO** `ColorPicker`, `ColorControl`, HSL wheel, `setMatterColor` — FR-06 was removed
- **YES** Event-Driven Automation in Future Work
- **YES** Opt-In Remote Cloud Sync in Future Work
- ESP32 firmware = **testing harness**, not a core project deliverable
- Multi-user auth is claimed: JWT, 15-min access, 365-day refresh, per-user WS isolation

---

## Task Breakdown

### Task 1: Rewrite Preamble & Title Slide
**File**: `docs/academic-record/ppt/end_evaluation_ppt/main.tex`
**Action**:
- Copy the exact preamble structure from `ppt-template/main.tex` (packages, theme, `\AtBeginSection`)
- Set `\title`, `\subtitle` (End Semester Evaluation), `\author` with the three correct students, `\institute`
- Use `\includegraphics[scale=0.13]{logo.jpg}` (same scale as template)

### Task 2: Write Slides 1–6 (Introduction → System Architecture)
**Sections**: Introduction, Literature Review, Problem Statement, Objectives, Proposed Methodology, System Architecture
**Key rules**:
- Literature Review **must** use the 5-column `tabular` from the template (not bullet points)
- Use 4 papers: Zhou 2024, Kumar 2022, Ding 2023, Hsieh 2023
- Problem Statement: 4 bullets mapping cloud dependency, latency, security flaws, local need
- Objectives: exactly 6 bullets matching report Chapter 1
- System Architecture: 3-tier description (no image dependency — use text bullets)

### Task 3: Write Slides 7–12 (Implementation → References)
**Sections**: Implementation, Results and Discussion, Applications, Conclusion, Future Work, References
**Key rules**:
- Implementation: 4 bullets (Frontend / Backend / Firmware / Communication) — **no ColorControl**
- Results: 9-row functional testing table matching `ch6-results.tex` FR-01 to FR-09
- Future Work: Must include **Event-Driven Automation** and **Opt-In Remote Cloud Sync**
- References: 4 papers with author, year, title, venue
- Thank You frame at the end

---

## Verification Criteria
After writing, the file must satisfy all of the following:

- [ ] Line 1 is `\documentclass{beamer}` with `\usetheme{Madrid}`
- [ ] Sections appear in exact template order (Introduction → References)
- [ ] Literature Review uses a `tabular` table, NOT `\begin{itemize}`
- [ ] Zero mentions of: `ColorPicker`, `ColorControl`, `HSL`, `setMatterColor`
- [ ] Future Work contains "Event-Driven Automation" and "Opt-In Remote Cloud Sync"
- [ ] Results table has exactly 9 rows (FR-01 to FR-09)
- [ ] File compiles without errors with `tectonic main.tex` (or pdflatex locally)

---

## Files Touched
| File | Action |
|---|---|
| `docs/academic-record/ppt/end_evaluation_ppt/main.tex` | **Full overwrite** |
| `docs/academic-record/ppt/end_evaluation_ppt/logo.jpg` | Keep as-is (already present) |
| Anything in `project-report/` | **DO NOT TOUCH** |
