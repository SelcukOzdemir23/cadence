# V1 Validation Quickstart

This document describes product-level checks; implementation commands will be added with the technology plan and task breakdown.

1. Install the release build on an Android device or emulator with network access disabled.
2. Create two chains, one simple and one with a quantity unit and optional target.
3. Complete the simple chain, then complete the quantity chain below its target; confirm both count as completed only after explicit user action.
4. Leave a planned day incomplete, advance to a later local date, and verify the run breaks while prior records remain visible.
5. Correct the missed date; inspect the impact preview, confirm, and verify recalculated run history.
6. Add the home-screen widget; complete today's chain from the widget and verify the app and widget agree after process restart.
7. Export a JSON backup, clear app data, restore it, and compare chains, dated configuration, records, quantities, and notes.
8. Import malformed and unsupported-version files; verify they are rejected without modifying existing data.
9. Inspect release permissions and dependency inventory; confirm core use works offline with no analytics/tracking SDK.
