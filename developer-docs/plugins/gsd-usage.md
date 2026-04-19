# GSD Plugin Usage Guide

The **Get Shit Done (GSD)** plugin is a powerful context engineering tool that helps us build and manage projects with precision. It operates through **Slash Commands** that you type directly into our chat.

## Core Commands

| Command | Action |
| :--- | :--- |
| `/new-project` | Initialize a new project and create `SPEC.md`. |
| `/new-milestone` | Define a new set of trackable phases. |
| `/plan [N]` | Create a detailed implementation plan for phase `N`. |
| `/execute [N]` | Begin atomic execution of tasks in phase `N`. |
| `/verify [N]` | Run verification scripts and proof-of-work for phase `N`. |
| `/progress` | Show current status and next steps in the roadmap. |
| `/help` | List all available GSD commands and tools. |
| `/resume` | Restore the full project context and latest state. |

## Workflow Overview

1.  **Define (`SPEC.md`)**: We describe *what* we are building. The AI will not start coding until the spec is finalized.
2.  **Map (`ARCHITECTURE.md`)**: We analyze the codebase to understand how the feature fits in.
3.  **Plan (`PLAN.md`)**: We break the work into discrete, verifiable tasks.
4.  **Execute**: I implement the tasks one by one, making atomic git commits for each.
5.  **Verify**: I prove that the work is correct using tests, logs, or screenshots.

## Tips for Best Results

- **Don't skip the spec**: Spending 5 minutes on `SPEC.md` saves 50 minutes of debugging.
- **Use `/resume`**: If you start a new chat session, use `/resume` to bring me up to speed instantly.
- **Atomic Execution**: `/execute` handles the heavy lifting. If it gets stuck, use `/debug`.

---
*For more technical details, see the [GSD Runbook](./gsd-core/runbook.md).*
