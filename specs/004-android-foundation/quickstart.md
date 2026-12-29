# Device review

Use Node 22.11+, JDK 17, Android SDK 36, NDK 27.1.12297006 and ANDROID_HOME. Run npm ci, then from android run ./gradlew :app:assembleRelease -PreactNativeArchitectures=x86_64 for the emulator. Use arm64-v8a for a matching phone. Inspect app/build/outputs/apk/release/app-release.apk with aapt dump permissions and install via adb install -r. Local debug certificate only.

Open without Metro. Mark today and reopen. On a fresh sample add the Cadence widget, close the app, kill its background process, tap twice and compare the reopened state. Leave yesterday's widget overnight and verify the first stale tap refreshes without inserting. Test storage failure and retry before production.

## Observations

Type checking and the Android 14 emulator build passed. App restart and launcher completion after process exit agreed. See the [full build, permission and license record](../../docs/android-spike.md) for evidence and outstanding physical device checks.
