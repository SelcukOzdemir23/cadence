# 004 Android foundation · 2026-12-29

[Spec](spec.md) · Branch 004-android-foundation

Prove one daily link on Android API 24+ with React Native 0.85.3, React 19.2.3, TypeScript, Kotlin, Android SQLite and Glance. Compile SDK 36, JDK 17. Bundle Hermes locally. Use a separate application ID and local debug signing for the release experiment.

## Structure
App.tsx owns the sample presentation. android/app/src/main/java/com/cadencespike owns persistence, native calls and widget rendering. See [contract](contracts/day.md) and [model](data-model.md). One read per refresh, no polling for saved records. Check cold widget completion and restart via [quickstart](quickstart.md).

## Constitution check before and after design
One explicit daily mark, preserved history, local-only storage, no account or tracking. Keep text actions and date readable with large fonts. No closed SDK added. License and device evidence gate adoption. No production release until backup, tests and release signing are covered separately.
