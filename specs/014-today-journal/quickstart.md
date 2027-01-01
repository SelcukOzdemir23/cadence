Run typecheck, Android instrumented tests and inspect daily interactions at normal and enlarged sizes.

## 2027-01-01 · Android 14 x86_64

- npm run typecheck, assembleRelease and assembleDebugAndroidTest passed. Run instrumentation after Android is unlocked. One initial pre-unlock preference read failed. On the unlocked emulator all eight engine and three backup tests passed. The two demo methods skip by default.
- For screenshots start a disposable Android emulator with no Cadence database. Pass `-e demo true -e class data.DesignDemo#seed` to instrumentation before first launch. The seed requires an absent database and never deletes a previous database. Use `data.DesignDemo#many` with the same explicit flag for list testing.
- With synthetic data, checked three active chains, two pending. Completing both left zero pending. Undo returned the last chain, preserving the amount and note on the reading chain. Inspected a run across December and January, month totals, Back to list and the current month shortcut.
- Verified the iris preview and return to default, light and dark home, and the compact icon fallback at 320 dp with 200% font scale. Physical devices, TalkBack and frame timing remain unverified.
- Reached chain 100, opened its calendar and returned to the same visible rows (97–100). Local ARM64 preview passed APK v2 signature verification. No release or tag.
