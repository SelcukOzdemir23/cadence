# Daily quantities and notes

009-daily-quantity · 2026-12-30 · [Manifesto T011–014](../002-product-manifesto/tasks.md) · In review

## User Scenarios & Testing

### US1 · Record today (P1)
A reader wants to record effort without losing the simplicity of one-tap completion.
Independent check — create a 50-page chain, save 20 pages and a note, mark complete and undo.
1. Saving a value alone keeps the day open, even above target.
2. Explicit completion below target counts. Undo and restart preserve the amount and note.
3. A user can skip every optional field.

### US2 · Adjust tomorrow (P1)
An owner can change units as routines change.
Independent check — schedule a different target twice and compare both dates.
1. The last change applies tomorrow. Today and past snapshots retain their original context.
2. The owner can remove the target or use a custom unit.

## Edge cases
Zero differs from empty. Invalid input retains the draft. An editor left open across midnight cannot silently write to another date. Archived chains reject writes.

## Requirements
- FR-001 Allow an optional starting unit and target. Offer six presets and custom text.
- FR-002 Save nonnegative decimal amounts and optional notes independently of explicit completion.
- FR-003 Show readable progress in list and detail with private notes restricted to detail and editing. Keep one-tap check-in and recent runs.
- FR-004 Schedule unit and target changes for tomorrow with dated snapshots and stale-date protection.

## Success Criteria
- SC-001 Recording 20 of 50, completing and undoing preserves 20 and the note through restart.
- SC-002 A unit change affects zero earlier entries. A stale save changes zero records.
- SC-003 At 320 dp and 200% text the editor and actions remain reachable by scrolling.

## Assumptions
Daily values are totals. Decimal input accepts comma or point. Past corrections follow in the timeline feature.
