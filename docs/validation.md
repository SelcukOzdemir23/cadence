# V1 validation record

2027-01-02 · Merged preview adbdf4f · Android 14 x86_64 emulator · synthetic data only

## Reproduce

After npm ci and npm run typecheck, start an isolated x86_64 emulator. Set ANDROID_SERIAL to that emulator. From the repository root run the following commands.

```sh
cd android
./gradlew -PreactNativeArchitectures=x86_64 :app:assemblePreview :app:assembleDebugAndroidTest
adb install -r app/build/outputs/apk/preview/app-preview.apk
adb install -r app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk
adb shell am instrument -w \
  -e class data.StatisticsTest,data.OrganizationTest,data.ReminderTest,data.EngineTest,data.BackupTest \
  dev.cadence.preview.test/androidx.test.runner.AndroidJUnitRunner
```

All 19 tests passed. For screenshots only, before first opening the app on an empty disposable emulator, seed the three example chains. This writes to the emulator preview database.

```sh
adb shell am instrument -w -e demo true -e class data.DesignDemo#seed \
  dev.cadence.preview.test/androidx.test.runner.AndroidJUnitRunner
```

## [Manifesto criteria](../specs/002-product-manifesto/spec.md)

| Criterion | Evidence | Remaining verification |
| --- | --- | --- |
| SC-001 First use | [Creation and marking](../specs/013-daily-design/quickstart.md) and offline check-in in 022 | Repeat from a clean offline phone |
| SC-002 Daily action | One tap from Today changed 1/3 to 2/3 and the reading run from 12 to 13 | Check touch comfort on hardware |
| SC-003 Break and resume | [History checks](../specs/010-chain-history/quickstart.md) preserved missed days | Confirm comprehension with users |
| SC-004 Backup | [Migration and rollback](../specs/012-portable-backup/quickstart.md), [organization settings](../specs/020-daily-organization/quickstart.md) and v1–v3 regression tests | Emulator transfer verified in [023](../specs/023-production-candidate/quickstart.md). Check physical transfer and large files |
| SC-005 Widget | [Two launcher instances](../specs/011-chain-widget/quickstart.md) and duplicate/stale write tests | Repeat on current hardware and a second launcher |
| SC-006 Offline | With Wi-Fi and mobile data disabled, opened Week, navigated to December, marked reading and exported v2 JSON to Downloads. Parsed 3 chains and 36 records. | Confirm other document providers separately |
| SC-007 Dependencies | [Inventory and merged permission review](licenses.md) | Complete notices and final production binary audit |
| SC-008 Accessibility | [Large type and narrow view](../specs/021-quality-pass/quickstart.md) and both themes. One transient clip during simultaneous settings changes. | TalkBack, 48 dp targets and repeated live scaling on hardware |

## Timings and device gates

[Repository measurements](../specs/021-quality-pass/quickstart.md) cover 100 chains and ten years. The 30 warm mark-and-read trials had a 16.65 ms p95. This excludes rendering, the bridge and the launcher.

On a recorded mid-range device, note OS, launcher, display settings, build and dataset. With 100 active chains and ten years of records, collect 30 warm trials per interaction. Measure from tap until the updated widget is visible and separately until history is usable. Sort each set and report observation 29. Targets are at most 2 seconds and 1 second respectively. Both remain open. Also verify reminder denial, reboot, date changes, vibration and motion preferences.

## Signed V1 · 2027-01-02

Built one APK for arm64-v8a and x86_64, version 1.0.0 (2), ID io.github.selcukozdemir23.cadence. Verified the release certificate against the keystore, checked alignment and bundled JS and notices. No INTERNET permission. APK SHA-256

```
80c903e63f38c69c7d97923e4cbd92baf3cd7cf41d0d9d87103d29edb6ecd8d1
```

Reran all 19 instrumentation tests against the companion preview. Installed the signed APK on a fresh API 34 emulator alongside the preview. Disabled Wi-Fi and mobile data. Created Kitap, completed today and reinstalled the signed APK in place. The count remained one. Bound the production widget on Pixel Launcher, opened the matching detail, undid completion in the app, observed zero on the widget, completed from the widget and verified one in both places.

This was a same-version reinstall. No previous production version exists. Physical device, TalkBack and end-to-end latency measurements remain open.
