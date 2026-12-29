# Verification

Run npm ci and npm run typecheck. Follow the [Android build steps](../004-android-foundation/quickstart.md). Launch the sample. Open Kitap oku. Pin and relaunch after process exit. Complete today, return to list, reset launch. Change appearance and reopen. Verify system changes, narrow width and double font size. Inspect APK permissions. Check accessible names in the view hierarchy. Run TalkBack separately on a supported device.

## Evidence · 2026-12-29

TypeScript and assembleRelease passed on the Android 14 x86_64 emulator toolchain. Checked the installed build without Metro.

- The sample list showed seven dates ending today. The accessible summary exposed the dates and their states. A press opened detail. Pinning survived a cold launch. Completion appeared on the list after Back and on relaunch.
- Explicit dark with iris persisted. Resetting launch restored the list. System mode followed an Android night-mode change. Status bar colors matched the surface on API 34.
- At 840 px and 420 dpi (320 dp), font scale 2.0, the summary changed to vertically scrollable dates. The first and final dates were reachable. Normal-size controls measured at least 126 px high (48 dp).
- aapt confirmed no INTERNET permission. See [inventory](../../docs/licenses.md).
- Pending physical ARM and TalkBack review, newer system bar behavior, forced preference storage failures and full production data paths. The launcher still uses the original sample widget.

The T005 app bridge now returns an ascending RecentDay array for read and complete. Its final element is today. This supersedes the single-day return shape in the historical T003 experiment. Stale writes still refresh without insertion.
