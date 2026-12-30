# History and recovery

010-chain-history · 2026-12-30 · [Manifesto T015–017](../002-product-manifesto/tasks.md)

## User Scenarios & Testing

### US1 · Inspect and resume (P1)
An owner needs to understand a gap and return today.
Independent check — inspect a closed run across a month boundary and resume.
1. The calendar distinguishes completed, missed and open dates. Today never appears missed.
2. A gap after a run shows the first missed date, prior period and a direct resume action.
3. Earlier dates reveal their recorded quantity, unit, target, note and complete run boundaries.

### US2 · Correct a mark (P1)
An owner wants to fix an incorrect past completion without accidentally changing other dates.
Independent check — preview bridging two runs, cancel, then confirm.
1. Show the affected day, old and new periods, current count and record before writing.
2. Cancel and Back preserve history. Confirmation recomputes runs while preserving entry context.

## Requirements

- FR-001 Browse all tracked months offline, including earlier run boundaries and record context.
- FR-002 Show a factual break and resume today without filling gaps.
- FR-003 Preview past completion changes and require explicit confirmation.
- FR-004 Reject obsolete previews, archived chains and dates outside tracked history.

## Edge cases

Leap days, a one-day run, a split, consecutive gaps and a device date change during review.

## Success Criteria

- SC-001 A three-day period and a two-day period separated by one day preview as six days after correction.
- SC-002 Dismissal changes zero rows. Confirmation changes only the selected mark.
- SC-003 Opening a new day preserves yesterday's run until the new day closes.

## Assumptions

Past corrections change completion only. Today's check-in stays on the existing path. Notes remain private to the app.
