# Cadence Constitution

## Core Principles

### I. Chain-Centered Product
Every product decision must strengthen creating, continuing, understanding, or resuming a chain. Habit-management breadth is secondary to the visible daily chain.

### II. Honest, Humane Feedback
A missed scheduled day breaks the current run in V1. Preserve the record and explain the consequence without shame, pressure, or manipulative engagement mechanics.

### III. Local-First Privacy
Core tracking must work offline and store personal data on device. No accounts, analytics, advertising, tracking, or network dependency for core use.

### IV. Open Source by Default
Use open-source code and dependencies with compatible licenses. Document licenses. A closed-source dependency needs a strong written justification and explicit owner approval.

### V. Native Android Quality
Prioritize Android conventions, accessibility, reliable home-screen widget behavior, and device-level verification. A polished app screen does not excuse an unreliable widget or data flow.

### VI. Data Integrity and Portability
Never silently discard user history. Corrections and imports must be understandable and recoverable. Backups use a documented, versioned format.

### VII. Deliberate Design and Simplicity
Create a distinct Cadence visual identity. Avoid generic AI-generated layouts, decoration without purpose, and feature growth that weakens the chain-focused experience. Prefer the smallest complete solution.

## Development Constraints

- Android is V1; GitHub Releases is the V1 distribution channel. F-Droid is a V2 goal.
- V1 uses daily chains only. Flexible schedules, iOS, web, sync, and social features are out of scope.
- V1 has no missed-day allowance. Amount and target are optional context; explicit completion determines a chain link.
- A home-screen widget and portable JSON backup are V1 requirements.
- Product requirements are defined with Spec Kit before implementation. Each feature follows specify, clarify, plan, tasks, analyze, implement, review, and merge.
- Work on numbered feature branches; do not commit directly to the default branch. Use Conventional Commit messages and reviewable pull requests.
- Test domain logic and data migration/import/export behavior. Verify Android widget behavior on emulator or physical device before release.

## Governance

This constitution governs product specifications, plans, implementation, and reviews. Amendments require an explicit decision recorded in the project documentation. When implementation convenience conflicts with privacy, data integrity, accessibility, or chain-centered clarity, these principles take precedence.

**Version**: 1.0.0 | **Ratified**: 2026-12-18 | **Last Amended**: 2026-12-18
