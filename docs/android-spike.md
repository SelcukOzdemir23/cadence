# Android foundation · Manifesto T003

[Rebuild and verification steps](../specs/004-android-foundation/quickstart.md) · [Native contract](../specs/004-android-foundation/contracts/day.md)

The app and launcher share one SQLiteOpenHelper in the application process. The launcher callback checks the widget ID, passes the date it rendered and never launches an activity. A matching local date inserts one primary key. A duplicate leaves that row intact. The app rereads on resume. A running Glance composition observes invalidations while updateAll reaches inactive instances.

## Direct dependencies and licensing

| Component | License | Evidence |
| --- | --- | --- |
| React 19.2.3, React Native 0.85.3, Hermes | MIT | npm lock and React Native Android artifacts |
| Community template 0.85.3 | MIT | [retained notice](react-native-template-LICENSE) |
| Glance AppWidget 1.2.0 | Apache-2.0 | androidx.glance Maven POM |
| Kotlin, Compose compiler, Android Gradle Plugin, Gradle wrapper | Apache-2.0 | Kotlin and Android build distributions, wrapper headers |
| Platform SQLite | Public domain | Android framework SQLite, no bundled driver |

Build tooling including Metro, Babel, CLI and TypeScript is pinned by package-lock.json. Before public distribution, review the full transitive notices and rebuild on clean CI. Do not distribute this debug-signed experiment.

## Evidence and limits

2026-12-29 · Android 14 API 34 x86_64 emulator, JDK 17 and SDK 36.

- TypeScript and assembleRelease passed. Metro was absent. The SDK reported duplicate platform metadata for API 34/35. No SDK installation was modified.
- aapt dump permissions confirmed no INTERNET. The package requests WAKE_LOCK, ACCESS_NETWORK_STATE, RECEIVE_BOOT_COMPLETED, FOREGROUND_SERVICE and its own dynamic receiver permission. Review AndroidX WorkManager requirements before reducing these.
- The open sample became complete after an in-app tap and stayed complete after force-stop and cold launch.
- With fresh sample data, the launcher showed an open widget. Plain am kill left PID 5329 running. After force-stop, pidof returned nothing. Two immediate taps started PID 5749 and showed “Tamamlandı” without leaving the launcher. No matching JS, Hermes or React thread appeared in the process listing before launching the activity. The app then showed the same completed day. Uniqueness is enforced by the SQLite primary key. The private database was not extracted.
- Proceed with the shared Kotlin store and Glance for further evaluation. Still verify a physical ARM device, day rollover, failed storage, widget selection and binding changes, multi-window refresh and accessibility. No performance or reproducible-build claim. This sample uses the native module interoperability layer. Reassess codegen before expanding the interface.
