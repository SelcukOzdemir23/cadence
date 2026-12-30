# Daily design · 013-daily-design
2026-12-30 · Refine [daily use](../../DESIGN.md) for Android. A calm, original chain journal with no decorative patterns.

## User scenarios and testing
### US1 · Start and check in (P1)
Create the first chain, add another, mark and undo directly. Distinguish an open day from a miss, a completion and a date before tracking began. Inspect a break and get back to the list.
### US2 · Navigate and personalize (P1)
Open settings from an empty or populated list. Find backup and archive, change colors with immediate feedback, edit the entry and inspect history. Return with Android Back.

## Requirements
- FR-001 Keep the chain central, make creation obvious and use one tap for today's completion and undo. Keep amounts independent.
- FR-002 Preserve access to all existing actions, including restore before first use and focus at launch. Distinguish destructive actions.
- FR-003 Support light and dark, narrow screens and large fonts. Avoid clipped controls, color-only state, system bar overlap and anonymous icon targets.
- FR-004 Keep long lists responsive and avoid moving the selected row on return.

## Edge cases
Empty, archived only, long Turkish names, interrupted run, large text, day change and a missing selection.
## Success criteria
- SC-001 Mark and undo in one tap each without moving rows. Access backup in two taps from the list.
- SC-002 On 320 dp and at 200% text the primary action remains reachable. Interactive targets are at least 48 dp.
- SC-003 With 100 chains scroll to the last, open and return without losing position.
## Assumptions
No change to daily rules, backup format, widget protocol or release status. Preserve the existing color choices.
