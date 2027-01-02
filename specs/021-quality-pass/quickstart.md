Use Android instrumentation and inspect Today at 200%.

## 2027-01-02 · API 34 x86_64 emulator

Use the release preview and matching Android test APK on a disposable emulator. Run the same LoadTest on 601348e and this branch. The opt-in test uses a separate database and deletes it on exit.

```sh
adb shell am instrument -w -e load true -e class data.LoadTest dev.cadence.preview.test/androidx.test.runner.AndroidJUnitRunner
adb logcat -d -s CadenceLoad:I -v raw | tail -31
```

100 chains, one record per date from 2017-01-01 through 2027-01-01 inclusive. Sundays start unmarked. Each trial alternates completion on the first chain, reads all chains and separately reads December 2026 history. [Microsecond samples](measurements.csv) include warm-up row -1. Exclude it for median and nearest-rank p95 (29th sorted observation).

| Repository operation | Before median / p95 ms | After median / p95 ms |
| --- | --- | --- |
| Mark and read Today | 437.38 / 463.88 | 6.64 / 16.65 |
| Read history | 5.03 / 6.09 | 4.60 / 6.70 |

First mark and read still calculates all summaries (557 ms before, 493 ms after). History p95 rose slightly in this run. No claim about UI latency, launcher updates or reference device targets. The cache assumes the shared application repository and serialized writes. Future completion mutations must invalidate summaries.

TypeScript, 19 regression tests and separate load fixture passed. Verified Remaining 100 → 99 → 100 on mark and undo. In one simultaneous night mode, viewport and font scale change the date and entry label clipped. Cold launch and repeated changes at 320 dp and 200% showed complete labels and reachable mark/undo. Retest on physical Android with TalkBack.

ARM64 v2 signature verified. No INTERNET permission. Notifications and boot reception are declared by the app. WorkManager 2.7.1 contributes WAKE_LOCK, ACCESS_NETWORK_STATE and FOREGROUND_SERVICE. The APK also declares the package-local dynamic receiver permission. No release or change to permissions.
