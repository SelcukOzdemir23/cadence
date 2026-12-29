# Chain engine and daily view

007-chain-engine · 2026-12-29 · In review
[Manifesto T006 and T007](../002-product-manifesto/tasks.md) · First usable slice of [daily design](../../DESIGN.md).

## User Scenarios & Testing

### User Story 1 — Start independent chains (P1)
An owner wants a real empty list and distinct named chains on their phone.
Independent test — create two chains, restart and inspect both.
1. Given an empty install, entering a valid name adds a chain starting today.
2. Given an invalid name, keep the draft and explain the limit.
3. Given two chains, reopening preserves order, identity and individual state.

### User Story 2 — Read and continue a run (P1)
An owner needs the count and links to reflect their actions across day boundaries.
Independent test — check consecutive dates, a gap and a fresh day.
1. Given yesterday completed, today stays open without ending the previous run. Missing a full day ends it and keeps earlier history.
2. Given a completed day, repeated completion leaves details intact. Explicit undo affects only today.
3. Given a selected chain, its detail shows current and longest counts. Pinning survives restart.

## Edge Cases

Future and stale check-ins cannot change records. Days before tracking differ from missed dates. Archived chains reject writes. Identical names do not share identity.

## Requirements

- FR-001 Preserve independent chains, dated quantity settings, records and optional notes through restart and schema evolution.
- FR-002 Start chains with trimmed names of 1–80 Unicode code points. Show the empty state and return to the new row.
- FR-003 Explicit, repeat-safe completion and undo are independent of quantities. Revalidate chain and local day at write time.
- FR-004 Compute current and longest runs over the full history. Show seven dates, distinct missed marks, connected completions and underlined today.
- FR-005 Preserve accessible Turkish navigation, theme, focus choice and local widget check-in with unambiguous targeting.

## Success Criteria

- SC-001 After restart, two created chains retain separate check-ins and selected focus.
- SC-002 Calendar boundary, duplicate and gap examples match expected counts, including runs over seven days.
- SC-003 Schema evolution retains earlier records. An obsolete date never edits today.

## Assumptions

Use a separate preview installation with no invented history. The creation form and check-in surface exercise the engine. Full lifecycle editing, quantity forms, historical correction and per-widget configuration retain their own roadmap tasks.
