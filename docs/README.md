# Electromation Hub Documentation Vault

Welcome to the definitive technical record for the Electromation Hub.

## 🏆 Current Progress
- **[Project Completion Status](project-status.md)**: Final report for Phase 1, 2 & 3 (Automations Milestone).

## 📂 Directory Structure

### 1. [Architecture](./architecture/)
The blueprints of the system.
- **[System Design](architecture/system-design.md)**: Unified overview of the backend services, frontend state, and Matter integration strategy.
- **[Matter Discovery](architecture/matter-discovery.md)**: Technical specifics on how the hub probes and identifies hardware clusters.

### 2. [Roadmap](./roadmap/)
Where we've been and where we're going.
- **[Detailed Roadmap](roadmap/detailed-roadmap.md)**: Phase 3 ✅ complete. Expanded plans for Phase 4 (Intelligence) through Phase 6+.
- **[Phase 1 Summary](roadmap/phase-1-summary.md)**: Results of the platform foundation wiring.
- **[Phase 2 Summary](roadmap/phase-2-summary.md)**: Results of the hardware expansion and architectural hardening.
- **[Phase 3 Summary](roadmap/phase-3-summary.md)**: Results of the time-based automation engine.

### 3. [Features](./features/)
Deep-dives into specific subsystems.
- **[Notifications](features/notifications.md)**: Real-time alert logic and persistent storage.
- **[Automations](features/automations.md)**: Time-based schedule engine — cron lifecycle, REST API, and WebSocket contract.

### 4. [Audit](./audit/)
Live progress tracking.
- **[Wiring Audit](audit/phase-1-2-wiring-audit.md)**: Dashboard vs Server functional parity checklist (Ph 1 & 2).

### 5. [Operations](./operations/)
Operational guides for hardware and setup.
- **[Firmware Guide](operations/firmware-guide.md)**: Matter device setup.
- **[Terminology](operations/matter-terminology.md)**: Common Matter protocol concepts.
- **[Matter Onboarding Guide](operations/matter-onboarding.md)**: A cohesive compilation of all original Matter architecture study materials and IoT logic.

### 6. [Dev Logs](./dev-logs/)
Historical records of development.
- **[Commit History](dev-logs/commit-history.md)**: Consolidated development log.

---

## 🛠️ Documentation Standards
- **Docs-First**: Update the relevant documentation *before* merging major architectural changes.
- **Parity Awareness**: Always check the **[Wiring Audit](audit/phase-1-2-wiring-audit.md)** to ensure the dashboard reflects the server's capabilities.
