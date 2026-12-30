# Checks
Use synthetic data on Android. Inspect empty, populated, broken and completed states, return paths, colors, larger text, history and long lists. Run typecheck and native tests.

## Evidence, 30 December 2026
- `./node_modules/.bin/tsc --noEmit` — clean.
- `:app:assembleRelease` and `:app:assembleDebugAndroidTest` with `-PreactNativeArchitectures=x86_64` — successful.
- `:app:connectedDebugAndroidTest` on an Android 14 emulator — 13 tests, 0 failures (engine, backup and the two demo seeds).
- Emulator 1080×2400 at 420 dpi (411 dp). `data.DesignDemo` resets the app database and seeds three chains (an open one with amount and note, one completed today, one broken); its second test appends one hundred chains.
- Inspected on the release build: empty state, creation returning to the new row, one-tap completion and undo, broken detail, chain options, settings, appearance, backup and archive, light and dark themes, 320 dp (`wm size 840x1867`), 200% text (`font_scale 2.0`) and both together.
- With 103 chains, scrolled to the last row, opened it and returned to the same position.
- Two fixes came from this pass: the status bar now takes the surface color in both themes, and archive deletion uses the danger color.
