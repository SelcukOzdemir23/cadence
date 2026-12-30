# Chain lifecycle

008-chain-lifecycle · 2026-12-29 · In review
[Manifesto T009 and T010](../002-product-manifesto/tasks.md) · FR-001, FR-002 and FR-020 · [Design](../../DESIGN.md)

## User Scenarios & Testing

### User Story 1 — Manage active chains (P1)
An owner needs to correct a name without losing history.
Independent check — create two chains, mark one, rename it and restart.
1. Given a selected chain, saving a valid trimmed name preserves its marks, order and launch choice.
2. Given an invalid name, keep the draft, explain the limit and leave stored data intact.

### User Story 2 — Retire a chain safely (P1)
An owner needs to remove a chain from daily use without losing its history by accident.
Independent check — archive, inspect, restore and exercise both deletion outcomes.
1. Given a pinned chain, archiving clears launch and widget selections. History remains available. Neither app nor widget accepts new marks on it.
2. Given an archived chain, restoring returns it to the list with its original identity and history.
3. Given a deletion request, identify the chain and warn that all its history will be lost. Cancel and Back preserve data. Confirm removes only that chain.

## Edge cases

All chains archived still permits creation and access to the archive. Identical names remain independent. Reject a stale deletion if the displayed name no longer matches. A failed operation leaves a retry path.

## Requirements

- FR-001 Reuse creation validation for rename. Require 1–80 Unicode code points after trimming.
- FR-002 Provide accessible Turkish options, empty state, independent daily states and return navigation.
- FR-003 Keep archived history, block check-ins, allow reactivation and clear obsolete launch and widget references.
- FR-004 Require explicit named confirmation for deletion. Focus cancel first and preserve all other chains and settings.

## Success Criteria

- SC-001 Two same-name chains retain distinct IDs and marks through rename and restart.
- SC-002 Archived chains accept zero new marks and reactivation restores all prior records.
- SC-003 Cancellation changes zero records. Confirmation removes only the intended identity and dependent data.

## Assumptions

Reactivation follows the existing daily schedule. No missed days receive automatic credit. No backup or quantity UI changes.
