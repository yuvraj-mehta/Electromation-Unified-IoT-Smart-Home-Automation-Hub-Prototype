# REPORT-CONTENT-IMPROVEMENTS

Goal:
- preserve the truthfulness gains from the recent report-cleanup passes
- focus only on the remaining non-blocking improvements

## Resolved in the Latest Passes

The following items are no longer open:
- Section 2 firmware-validation overclaim
- Section 4 real-hardware-validation overclaim
- Section 6 stack-table proof-scope problem
- Section 6 `deviceSlice` contradiction
- Section 8 flat `Pass` evidence model
- unsupported benchmark wording in abstract/results/conclusion
- certificate-title mismatch
- `\nocite{*}` bibliography issue

## Remaining Improvement Priorities

1. Bibliography quality
2. Rendered artifact sync
3. Diagram/proof framing discipline
4. LaTeX readability polish
5. Minor wording consistency

## 1. Bibliography Quality

### 1.1 Strengthen the Wipro setup reference

Current state:
- the Wipro onboarding source is still a non-archival `@misc` reference

Why it is weaker:
- it is acceptable for workflow traceability, but less academically robust than
  vendor documentation, a product manual, or official app support documentation

Best improvement:
- replace or supplement it with an official Wipro or vendor-facing onboarding source

## 2. Rendered Artifact Sync

### 2.1 Re-establish one authoritative PDF artifact

Current state:
- `main.pdf` and `build/main.pdf` currently differ
- the latest source-level verification therefore cannot treat the root PDF as the current rendered artifact

Why it matters:
- the report text may already be correct, but the submission-ready PDF path is not currently single-source-of-truth
- verification rows that depend on rendered-output parity become stale when the two PDFs diverge

Best improvement:
- rebuild the report successfully
- sync `main.pdf` from the intended authoritative artifact
- rerun `cmp main.pdf build/main.pdf` and update the verification row only after it returns `0`

## 3. Diagram and Proof Framing Discipline

### 2.1 Keep diagrams explicitly conceptual where needed

Current state:
- several diagrams are accurate enough as architecture/support visuals
- they are not the same thing as code proof

Improvement:
- where a diagram includes hardware or device-lifecycle framing, ensure nearby prose
  does not treat the diagram itself as implementation evidence

### 2.2 Keep hardware-targeted wording consistent

Current state:
- the report now uses `hardware-targeted validation environment` more consistently

Remaining improvement:
- continue preferring that exact phrase wherever hardware is mentioned
- avoid reintroducing:
  - `validated on real hardware`
  - `measured on ESP32`
  - `demonstrated on physical devices`
unless archival evidence is added later

## 4. LaTeX Readability Polish

### 3.1 Reduce remaining table density

Current state:
- Section 8 is materially better than before
- the literature tables and some methodology/results tables still generate box warnings

Improvement options:
- shorten long cells further
- split very dense tables into two smaller ones
- use slightly narrower wording in captions and evidence-basis cells

### 3.2 Do a PDF-focused polish pass

Suggested targets:
- `sec3-literature-survey.tex`
- `sec6-proposed-methodology.tex`
- `sec8-experimental-results.tex`

Purpose:
- reduce underfull/overfull warnings
- improve page balance and table readability
- keep content unchanged while polishing layout

## 5. Minor Wording Consistency

### 4.1 Prefer one evidence phrase family

Recommended defaults:
- `repository-backed`
- `implemented`
- `interface-inferred`
- `hardware-targeted validation environment`

Avoid mixing these with stronger verbs unless proof actually exists:
- `validated`
- `benchmarked`
- `demonstrated`
- `proven on hardware`

### 4.2 Keep the abstract, introduction, methodology, and conclusion aligned

Current state:
- these sections are now much closer in proof level

Remaining improvement:
- when future edits happen, recheck them together so one section does not drift back into stronger wording than the others

## Recommended Next Pass

If one more pass is done, it should be a polish-only pass in this order:

1. `references.bib` source-quality improvement if a better Wipro source exists
2. `pages/sec3-literature-survey.tex` layout cleanup
3. `pages/sec6-proposed-methodology.tex` table-layout cleanup
4. `pages/sec8-experimental-results.tex` final layout cleanup

That pass should improve presentation quality without reopening the resolved
truthfulness issues.
