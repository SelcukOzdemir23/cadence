# Feature specification — Cadence Android shell

006-app-shell · 2026-12-29 · In review
Manifesto T005 · [Design](../../DESIGN.md) · [Navigation](../003-design-system/contracts/navigation.md)

## User Scenarios & Testing

### User Story 1 — Navigate the daily chain (P1)

An owner wants to see today's state, inspect recent dates and return without losing the current day.

Independent test — launch, open the sample detail, complete today, return to the list.
1. Given a fresh launch, the list identifies the sample, shows seven dates ending today and offers an explicit action for the open day.
2. Given a completed day, both surfaces agree after navigation or reopening. No invented completions appear.
3. Given detail pinned for launch, a cold launch opens it. Back leads to the list once, then exits. Resetting the choice restores list launch.

### User Story 2 — Choose readable presentation (P1)

An owner wants a legible Turkish interface that remembers their appearance choices.

Independent test — switch theme and accent, reopen and inspect at double text scale.
1. Given system mode, a device appearance change updates the screen. Explicit light or dark overrides it.
2. Given an accent change, the sample retains it across restarts. Text and marks convey state without relying on color.

### Edge cases

Unavailable launch target falls back to the list. A failed read allows retry. A failed preference save is announced. Returning to foreground refreshes today without resetting navigation.

## Requirements

- FR-001 Provide Turkish list and detail navigation, optional focus launch, reset and Android back behavior per the entry contract.
- FR-002 Preserve the offline sample check-in and display real recent history. Label sample data throughout.
- FR-003 Remember system/light/dark and the sample's pine/clay/iris accent across launches.
- FR-004 Provide named controls, announced state, 48 dp minimum actions and scrollable content at 320 dp and 200% text.
- FR-005 Keep local operation and report dependency licenses and verification limits.

### Key Entities

A sample chain with local dated marks and presentation choices. Previous dates without evidence of tracking remain unrecorded.

## Success Criteria

- SC-001 A reviewer can open detail, pin, restart, return and reset without a navigation loop.
- SC-002 A saved mark and appearance choices survive restart. Seven dates are readable at both tested sizes.
- SC-003 Reviewers can identify the licenses and reproduce the Android checks.

## Assumptions

Keep the isolated evaluation package through T005. Production persistence, multiple chains, edits, counters and undo depend on subsequent manifesto tasks. No public release.
