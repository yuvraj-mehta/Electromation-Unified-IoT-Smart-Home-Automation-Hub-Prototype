# Electromation Developer Documentation

This is the canonical technical documentation source for the Electromation codebase.

## Documentation Policy

- Canonical engineering docs live in `developer-docs/`.
- Team distribution docs remain in `docs/team-docs/`.
- Mid-sem academic docs remain in `docs/academic/` and `docs/academic-record/`.
- No other location should be used as an authoritative technical source.

## Sections

- `system-architecture/` - System architecture and core platform design.
- `backend/` - Runtime lifecycle, middleware chain, services, scheduler, auth, and realtime internals.
- `api/` - REST contracts and frontend integration behaviors.
- `database/` - SQLite schema, constraints, and data flow.
- `features/` - automation and notification product-level behavior docs.
- `operations/` - Matter operations, environment configuration, commissioning, and runtime handling.
- `esp-firmware/` - Device firmware behavior, build profiles, and flashing references.
- `frontend/` - Dashboard and portal integration notes.
- `setup/` - Local setup and environment baseline.
- `testing/` - Test strategy and validation matrix.
- `troubleshooting/` - Failure modes, diagnostics, and recovery runbooks.
- `roadmap/` - Historical and active roadmap summaries.
- `dev-logs/` - Commit logs and archived execution logs.
- `audit/` - Technical audits and consistency reports.
- `ai-system/` - System prompts, rules, and AI execution standards.
- `ai-adapters/` - Model-specific adapters and usage differences.

## Governance

- Every substantial feature or architecture change must update at least one affected page in this tree.
- Cross-links must use repository-relative markdown links.
- Avoid duplicate truth across documents; use links to canonical pages instead.
