# V1 Validation Quickstart

This document describes product-level checks; implementation commands will be added with the technology plan and task breakdown.

1. Install the release build on an Android device or emulator with network access disabled.
2. Create two chains, one simple and one with a quantity unit and optional target.
3. Complete the simple chain, then complete the quantity chain below its target; confirm both count as completed only after explicit user action.
4. Leave a planned day incomplete, advance to a later local date, and verify the run breaks while prior records remain visible.
5. Correct the missed date; inspect the impact preview, confirm, and verify recalculated run history.
6. Add the home-screen widget; complete today's chain from the widget and verify the app and widget agree after process restart.
7. Export a JSON backup, restore it into a clean disposable installation, and compare chains, dated configuration, records, quantities, and notes.
8. Import malformed and unsupported-version files; verify they are rejected without modifying existing data.
9. Inspect release permissions and dependency inventory; confirm core use works offline with no analytics/tracking SDK.

10. Confirm the completion action takes at most two interactions. Check both themes at 200% font scale with TalkBack and inspect 48 dp targets. Archive a chain, try its widget, then cancel deletion and verify history remains.
11. Exercise domain cases with fixed dates, including yesterday completed with today open, repeated local dates, a missed day, a canceled correction and a confirmed join. Change a target and verify earlier dates keep the previous unit and target.
12. For every supported migration, compare a known prior dataset before and after upgrade. On initial release verify empty schema creation. Exercise backup round trips, canceled replacement, duplicate dates and interrupted restore. Verify rollback preserves all prior data.
13. With 100 chains and ten years of records each, record device, OS and launcher. Measure 30 warm trials per action against plan.md. Replay simultaneous app and widget completions and check that a stale widget refreshes without writing.
