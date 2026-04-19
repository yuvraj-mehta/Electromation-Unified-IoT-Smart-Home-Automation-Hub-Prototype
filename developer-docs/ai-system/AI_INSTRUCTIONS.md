# AI Instructions: Electromation Hub

This document defines the "Rules of Engagement" for AI agents working in this repository. To minimize context overhead, technical design details are stored in the `/docs` directory.

## 🚀 Workflow Standards

1.  **Docs-First Approach**: Always start by reading **`developer-docs/audit/phase-1-2-wiring-audit.md`**. This is the source of truth for project progress and pending gaps.
2.  **Parallel Documentation**: Update the relevant files in **`/developer-docs`** concurrently as you modify the codebase. Never let the documentation fall out of sync.
3.  **Frequent Commits**: Perform small, atomic Git commits as changes are made. Use descriptive messages (e.g., `feat: wire profile api`, `fix: slider debounce`).

## 🎨 Aesthetics & UI Patterns

- **Premium Look**: Always use curated HSL color palettes and modern typography. Avoid browser defaults.
- **Local State (Optimistic UI)**: For device controls, update the UI instantly via local React state (`localValue`) and handle hardware synchronization in the background.
- **Framer Motion**: Every page transition and state change must feel fluid using `framer-motion` (fade-ins, slide-ups).
- **Debouncing**: High-frequency inputs (sliders) MUST use 50ms pulse-checks to prevent network flooding.

## 🛡️ Technical Guardrails

- **ID Consistency**: `matter_node_id` is ALWAYS an integer. `device_id` is ALWAYS a UUID string. Do not mix them in DB queries or API calls.
- **Error Reporting**: Never swallow Matter command failures (500s). Always broadcast them as a `NOTIFICATION` via WebSockets to keep the user informed.
- **Multi-Endpoint Readiness**: Architect all new logic to support devices with multiple endpoints (e.g., 4-gang switches), even if the current implementation is 1:1.

## 📦 Directory Source of Truth

- **/developer-docs/audit/**: Current implementation status (Wired vs. Mocked).
- **/developer-docs/system-architecture/**: Matter discovery logic, endpoint filtering, and backend design.
- **/developer-docs/frontend/**: State management patterns, performance, and UI logic.
- **/developer-docs/esp-firmware/**: ESP32 hardware guides and target flashing instructions.
- **/README.md**: Environment setup and the "Double Wipe" troubleshooting protocol.

## 🛑 Hard Rules

- **Workspace Restrictions**: ONLY work on the `electromation-server` and `electromation-dashboard` directories unless explicitly specified otherwise.
- **Endpoint 1+ Only**: Ignore Endpoint 0 for application clusters.
- **PWM Range**: Map Matter level (0-254) to hardware range (0-100) before sending.
- **No Placeholders**: Never use placeholder images; use the `generate_image` tool if assets are missing.
