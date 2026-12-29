# Implementation Plan: Cadence Product Manifesto and V1 Scope

**Branch**: `002-product-manifesto` | **Date**: 2026-12-18 | **Spec**: [spec.md](spec.md)

## Summary

Define the product constitution and V1 domain boundary for Cadence, then use those artifacts to guide separate feature specs. V1 is an Android-first, privacy-first chain tracker with daily chains, explicit completion, optional quantitative context, visible historical runs, an Android home-screen widget, and versioned JSON backup. The first technical direction is React Native for the main app and a small Kotlin/Jetpack Glance implementation for Android widgets, subject to a build-and-widget spike before implementation commitments.

## Technical Context

**Language/Version**: TypeScript with React Native; Kotlin for Android widget/native integration. Exact versions are deferred to the implementation feature plan.

**Primary Dependencies**: React Native; Jetpack Glance for Android AppWidget. SQLite driver and navigation/UI libraries must be selected in the app foundation spec after license and build verification.

**Storage**: On-device SQLite with schema migrations and transactional import/restore.

**Testing**: TypeScript unit/component testing and Android/Kotlin unit/instrumented checks. V1 release requires device/emulator verification of widget action, app/widget consistency, offline operation, and backup restore. Do not choose test packages until dependency review.

**Target Platform**: Android V1; GitHub Releases distribution. F-Droid is a V2 target.

**Project Type**: Mobile application with a small Android-native widget module.

**Performance Goals**: Main screen and chain history remain responsive with at least 100 active chains and 10 years of daily records per chain on a mid-range Android device. On a recorded reference device with the launcher active, target p95 ≤ 2 seconds from tap to refreshed widget and ≤ 1 second to open history over 30 warm trials each.

**Constraints**: Core flows work offline; no account, analytics, ads, or tracking. User data is local-first and exportable. Open-source dependencies are required by default. Widget behavior must not depend on a persistent JS process. Local dates are used for habit days; timezone policy is documented before implementation.

**Scale/Scope**: Single-user local app; multiple chains; daily history; amount/unit/target optional; curated customization; one or more configurable widget layouts; JSON backup/restore. No non-daily schedules, cloud sync, social system, web, or iOS in V1.

## Constitution Check

- Chain-centered experience: PASS — every V1 story centers on creating, completing, understanding, or resuming chains.
- Honest and humane feedback: PASS — missed planned days break runs; the record remains and recovery copy is non-shaming.
- Local-first privacy: PASS — local database, offline core, no telemetry/account/service dependency.
- Open source by default: PASS — dependency license review is a release gate; no closed SDK is currently selected.
- Native Android quality: PASS WITH SPIKE — Glance is the leading widget choice; task/intent behavior and build integration must be verified before locking framework setup.
- Data integrity/portability: PASS — historical config snapshots, transactional restore, versioned JSON.
- Deliberate simplicity: PASS — v1 excludes flexible recurrence, cloud/social, AI/gamification, and broad customization.

No constitutional violations identified. Re-check after technical spike and before implementation.

## Project Structure

```text
app/                         # React Native screens and navigation
src/features/chains/         # chain workflows and domain rules
src/features/history/        # run history and correction preview
src/features/backup/         # JSON export/import validation
src/shared/                  # theme, localization, reusable UI and utilities
src/data/                    # typed client for the shared native repository
android/app/src/main/java/   # Kotlin Glance widget and narrow app bridge
android/app/src/main/res/    # widget metadata and previews
specs/                       # product, design, architecture and feature specs
```

**Structure Decision**: One React Native Android app with isolated feature/domain modules and a small Kotlin widget boundary. No backend or separate web client in V1.

### Shared writes and widget lifecycle

The foundation spike must demonstrate one Kotlin repository owning SQLite writes and migrations.
React Native calls it through a typed interface. Glance invokes it directly after checking the
widget binding, active chain and displayed local date. A stale date triggers refresh without a write.
Complete means set true, preserving any amount or note. Never toggle on replay. Commit before
refreshing all matching widgets. Re-read on app resume, date or zone change, launcher update
and confirmed restore. If a selection is invalid, offer configuration and disable completion.
Bind one active chain per widget. Omit private notes from the home screen.

## Phase 0: Research

Completed in [research.md](research.md). The Glance/React Native boundary is a leading decision, not final framework approval. Validate a release APK, F-Droid-independent GitHub build, widget configuration, check-in action, app/widget data consistency, and license/build reproducibility in a technical spike.

## Phase 1: Design Artifacts

Completed:
- [data-model.md](data-model.md): chain, quantity configuration history, daily record, derived run period, and backup envelope.
- [quickstart.md](quickstart.md): end-to-end product validation scenarios.
- [Backup contract](contracts/backup.md) defines the portable boundary. The backup feature spec will supply the machine-readable schema and migration examples.

## Next Spec Kit Features

1. Product design direction and core screen flows (separate spec; no borrowed app visual language).
2. App foundation and Android technical spike: React Native build, SQLite choice, Glance widget action and source/release pipeline.
3. Chain lifecycle and daily check-in.
4. History, correction preview and run recomputation.
5. Widget.
6. JSON backup and restore.

## Complexity Tracking

No unjustified architectural complexity. Native widget integration is required by the product and isolated behind a narrow boundary.
