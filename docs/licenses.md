# Cadence dependency inventory · T005

No runtime or build dependency was added for navigation, Turkish labels, appearance or the seven-day view. Android supplies SharedPreferences, SQLite and calendar operations.

| Direct component | License | Evidence |
| --- | --- | --- |
| React 19.2.3 and React Native 0.85.3 | MIT | package-lock.json and installed package licenses |
| React Native Android and Hermes | MIT | React Native distribution |
| AndroidX Glance AppWidget 1.2.0 | Apache-2.0 | Maven POM |
| React Native community template 0.85.3 | MIT | [notice](react-native-template-LICENSE) |
| Kotlin and Compose compiler 2.1.20 | Apache-2.0 | Kotlin distribution |
| Gradle 9.3.1 wrapper and Android Gradle Plugin | Apache-2.0 | Wrapper headers and Android tools |
| SQLite in Android | Public domain | Platform implementation |
| TypeScript | Apache-2.0 | npm lockfile |
| React types, Babel, React Native CLI and presets | MIT | npm lockfile |

## Review evidence and remaining work

The T005 lockfile contains 528 dependency entries with declared licenses. Only the private root package lacks a license field. Count declarations locally with

```sh
node -e 'const counts = {}; for (const [path,p] of Object.entries(require("./package-lock.json").packages)) if (path) counts[p.license] = (counts[p.license] || 0) + 1; console.log(counts)'
```

These include caniuse-lite data (CC-BY-4.0). Preserve applicable attributions for redistributed material. Lockfile entries include build tools. They do not establish which code ships inside the APK. Before publishing, audit resolved Gradle and npm transitives, assemble notices for shipped artifacts, confirm the project license and check the signing and source distribution steps. See [spike evidence](android-spike.md).

## T006–007 additions

Android core library desugaring 2.1.5 supplies java.time on API 24–25 (OpenJDK-derived code under GPLv2 with Classpath Exception, retain bundled third-party notices). AndroidX Test runner 1.6.2 and AndroidX test-ext JUnit 1.2.1 are Apache-2.0 test tooling. JUnit 4 is EPL-1.0 test tooling. Verify transitive notices before distribution.

## 013 · Android UI
The direct additions react-native-safe-area-context 5.11.1 and react-native-svg 15.16.2 are MIT licensed. The twelve additional transitive packages in package-lock.json declare BSD-2-Clause, BSD-3-Clause, MIT, ISC or CC0-1.0. Icons and the chain strip use original local paths. No runtime font or icon service is used.

## 022 · Preview inventory and permissions

[Dependency declarations](dependencies.csv) for adbdf4f include 110 selected Gradle releaseRuntimeClasspath Maven components plus 514 unique npm package/version pairs from 542 non-root lockfile entries. Local React Native modules are represented by npm entries. Values come from installed Maven POM license names and package-lock.json. ListenableFuture 1.0 inherits Apache-2.0 from guava-parent 26.0-android. The [Bolts 1.4.0 BSD text](https://github.com/BoltsFramework/Bolts-Android/blob/1.4.0/LICENSE) is included in the APK.

To repeat the review, run `./gradlew :app:dependencies --configuration releaseRuntimeClasspath` in android. Use resolved versions, including substitutions. Compare with the CSV and check licenses in the matching POMs, including parents. Review lockfile changes separately. The CSV includes tooling and does not substitute for bundled notices.

The ARM64 preview uses Android Debug signing. The merged permission list from aapt on 2027-01-02 contains the following entries.

| Permission | Origin |
| --- | --- |
| POST_NOTIFICATIONS, RECEIVE_BOOT_COMPLETED | Cadence reminders and reboot handling |
| WAKE_LOCK, ACCESS_NETWORK_STATE, FOREGROUND_SERVICE | androidx.work work-runtime 2.7.1 merged manifest |
| dev.cadence.preview.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION | Package-local receiver protection |

No INTERNET permission was present. No analytics, advertising or tracking integration surfaced in the app source and dependency review. Recheck the final production artifact and review retained WorkManager permissions before distribution. The project now uses the [MIT license](../LICENSE).

## V1 distribution

[Bundled notices](../android/app/src/main/assets/THIRD_PARTY_NOTICES.txt) cover the JS bundle dependencies identified from Metro sources, the template and native libraries. The final signed APK uses the same permission set as the preview with the package-local receiver permission under io.github.selcukozdemir23.cadence.
