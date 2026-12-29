# Feature Specification — Portable backup v1

005-backup-schema · 2026-12-29 · In review
Input — [Manifesto T004](../002-product-manifesto/tasks.md), FR-013, FR-014 and SC-004. Deliver the contract and reusable examples before implementing the Android file flow.

## User Scenarios & Testing

### User Story 1 — Keep the meaning of every day (Priority P1)

An owner moving phones needs historical values, notes and presentation choices to survive.

Independent check — compare the documented example before and after an identity migration.
1. Given 20 pages explicitly completed below a 50 page target, when tomorrow's target changes, then the original entry still shows 20 of 50 and completed.
2. Given a recorded amount without completion, when restored, then the day stays open.
3. Given archived history and a custom launch choice, when restored, then history survives and only an active chain can open at launch.

### User Story 2 — Avoid destructive imports (Priority P1)

An owner needs to know whether a file is safe to apply before replacing local history.

Independent check — classify the rejection examples against the contract.
1. Given a damaged or unknown file, when evaluated, then the user gets a reason without exposing note contents or changing stored data.
2. Given a valid snapshot, when replacement is cancelled, then existing data survives.

### Edge Cases

Empty history is valid. The source calendar governs the last valid record date when devices disagree. A stale launch preference falls back to the list. A broken record reference blocks restore.

## Requirements

### Functional Requirements

- FR-001 Define a versioned portable snapshot of all chains, configuration history, explicit records and preferences. Exclude derived counts and device bindings.
- FR-002 Preserve source dates, decimals, missing values and historical targets. Include a valid baseline for future migration comparisons.
- FR-003 Specify whole-file validation, identity and reference checks, rejection examples and unsupported-version behavior.
- FR-004 Specify plain-text disclosure, preview counts, optional safety export, explicit confirmation, atomic replacement and recovery.

### Key Entities

A snapshot contains chains with dated quantity configurations, daily records and portable settings.

## Success Criteria

### Measurable Outcomes

- SC-001 Every accepted example retains all values on a v1 round trip and yields the documented preview counts and launch choice.
- SC-002 Every rejected example fails for its documented reason before preview.
- SC-003 A reviewer can trace cancellation, failure and success to an explicit storage outcome.

## Assumptions

V1 is the first published format. The disposable Android sample has no import path. Device integration and storage rollback tests belong to T021–T023 and T025.
