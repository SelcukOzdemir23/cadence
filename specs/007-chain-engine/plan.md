# Plan · 007 chain engine · 2026-12-29

[Spec](spec.md) for T006–007. React Native 0.85.3 and Kotlin, Android API 24+. SQLiteOpenHelper with transactions and java.time via Android desugaring. Store quantities as canonical decimal text. Load dated completions ordered by chain and date. Derive run periods and seven visible days in Kotlin. Keep all writes behind one repository. Test SQLite upgrades and domain rules on an emulator with AndroidX Test.

## Structure

android/app/src/main/java/data for storage and runs, src/data for typed calls and src/features/chains for the creation and row UI. Keep Glance callbacks bound by widget and chain ID. Separate preview ID from disposable sample. No public signing.

## Constitutional review before and after design

Local, explicit daily marks with preserved history. No tracking, no network permission, no sample imports. Named accessible actions and large type layouts follow DESIGN.md. Document new tool licenses. Production migration and release gates remain separate. See [research](research.md), [model](data-model.md), [commands](contracts/chains.md) and [checks](quickstart.md).
