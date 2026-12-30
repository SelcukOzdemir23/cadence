# Home screen widget
011-chain-widget · 2026-12-30 · [Manifesto T018–020](../002-product-manifesto/tasks.md)

## User Scenarios & Testing
### US1 · Choose a chain (P1)
Owners can keep distinct chains visible. Add two widgets and choose different active chains by name. Changing one preserves the other. Tap the title to open that detail. Removing a chain returns its widget to selection.

### US2 · Complete today (P1)
From an incomplete widget, mark today without opening the app. Reopen and compare the count. Tapping twice keeps the same mark. A stale display refreshes without writing.

## Requirements
- FR-001 Offer active choices per instance, reconfiguration and an empty path to the app.
- FR-002 Show title, current run and today's action. Larger layouts add seven days and available amount. Never expose notes. Provide a sample preview.
- FR-003 Validate instance, binding and local date. Preserve entry fields, refresh matching widgets and offer retry after failure.
- FR-004 Open the selected active detail without changing launch preferences.

## Edge cases
Archive, deletion, stale date or selection, long names, offline cold start and duplicate taps.

## Success Criteria
- SC-001 Two independent selections persist across app restarts. Both compact and expanded layouts have a reachable daily action.
- SC-002 Replaying completion produces one record. Obsolete actions produce zero changes.
- SC-003 Widget and app agree after a check-in. A title tap opens the correct chain.

## Assumptions
Follow [Design](../../DESIGN.md) and [shared writes](../002-product-manifesto/plan.md). Use local dates and device-only bindings. Undo stays in the app.
