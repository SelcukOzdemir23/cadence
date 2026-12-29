# Foundation tasks

Paths relative to repository root. Native files under android/app/src/main/java/com/cadencespike. Documentation under specs/004-android-foundation.

## Setup
- [x] T001 Pin the build in package.json, package-lock.json and android/app/build.gradle. Remove network access in android/app/src/main/AndroidManifest.xml (FR-001).

## Foundation
- [x] T002 Implement Completion.day per data-model.md in DayStore.kt with idempotent inserts and stale-date protection (FR-002, FR-003).

## US1 · Standalone app
Independent check — mark and reopen without Metro.
- [x] T003 [P] [US1] Add DayModule.kt and register in MainApplication.kt per contracts/day.md (FR-002).
- [x] T004 [P] [US1] Render the date, sample and retry action in App.tsx and register in index.js (FR-001, FR-002).

## US2 · Launcher
Independent check — complete twice after process exit, then inspect the app.
- [x] T005 [US2] Wire DayWidget.kt, android/app/src/main/res/xml/day_widget.xml and AndroidManifest.xml to the same store (FR-003).

## Review
- [x] T006 Record build, permissions, licenses and device observations in quickstart.md (FR-004).

T001 → T002 → US1 (T003 and T004 can proceed together against the contract) → US2 → T006. US1 is the smallest installable milestone. Both stories gate adoption.
