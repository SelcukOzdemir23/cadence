# Verification

After npm ci run npm run typecheck. With an isolated API 34 x86_64 emulator, SDK 36 and JDK 17 run ./gradlew :app:connectedDebugAndroidTest :app:assembleRelease -PreactNativeArchitectures=x86_64 in android. Install the preview release separately. Create two chains. Mark one, reopen, undo and re-mark. Inspect counts, pin one, restart and return to the list. Compare with DESIGN.md. Confirm no INTERNET permission in release.

## Verified · 2026-12-29

- TypeScript, x86_64 and arm64-v8a release builds succeeded. Local debug signing, dev.cadence.preview, no INTERNET permission. The ARM build has not been run on hardware.
- Three Android instrumentation tests passed on API 34, including migration from the baseline to quantity-aware records, leap day, gaps beyond seven days, duplicate marks, snapshot retention, invalid names and independent chain IDs.
- Created Kitap oku and Meditasyon on an empty preview. Marked, undid and marked again. Cold launch preserved the pinned detail with one day, then Back showed the other chain at zero.
- A separate temporary emulator fixture provided multi-week dates for visual review. Checked connected days, gaps, pre-start dots, distinct colors and recent periods. The fixture is excluded from the application and test suite.
- Selected Gitar çalış on the launcher. With the app stopped, completion changed its count from two to three while the other chains stayed at twelve and four. The selection action stayed at the same bounds after completion. A repeat install and cold launch refreshed the widget without requiring a mark.

## Limits

The preview uses a separate ID from the disposable spike. The two-version SQLite upgrade test concerns the preview schema only. The current quantity configuration pointer is reconciled on repository read. The next release steps must validate backfills, full restore and physical-device accessibility. Entry forms for quantities, history correction, rename, archive, deletion and the final widget layout remain separate. Detail shows the latest three run periods. The full timeline and performance benchmarks remain open.
