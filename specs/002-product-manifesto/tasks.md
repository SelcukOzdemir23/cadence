# Tasks: Cadence V1 Product Definition and Delivery

**Input**: Product and technical design documents in this directory.

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, quickstart.md.

**Tests**: No test implementation tasks are listed here; the user has not requested test work. Verification scenarios are documented in quickstart.md and should be specified as implementation features require.

## Phase 1: Product definition and technical validation

**Purpose**: Turn the product direction into reviewable, implementable feature boundaries before application code begins.

- [ ] T001 Review and accept the product manifesto, V1 boundaries, constitution, and open source/privacy commitments.
- [ ] T002 [P] Create a separate design feature spec for the original visual system, chain visualization, core screens, widget presentation, accessibility, and customization.
- [ ] T003 [P] Create an Android technical spike spec to validate React Native release build, Kotlin Glance widget check-in, local persistence bridge, GitHub Release artifact, and dependency licenses.
- [ ] T004 Create a data contract spec for versioned JSON export/restore, migration behavior, validation, and transactional safety.

## Phase 2: Foundation

**Purpose**: Establish shared app structure and data foundation required by all user journeys.

- [ ] T005 Establish the Android app project, navigation shell, localization baseline, and dependency/license inventory according to the accepted technical spike.
- [ ] T006 Implement local database schema and migrations for Chain, quantity configuration history, DailyRecord, and backup metadata, using data-model.md as the canonical field reference.
- [ ] T007 Implement the chain repository and local-date domain service as the single source of truth for app and widget state.
- [ ] T008 Configure GitHub Actions for source-based Android build and attach release artifacts to version tags, without adding proprietary services.

## Phase 3: User Story 1 — Start a chain (P1)

**Goal**: Create multiple independent daily chains.

**Independent Test**: Create two chains and verify each has an independent identity, lifecycle, and today's status.

- [ ] T009 [US1] Implement chain creation, validation, rename, archive, and guarded delete flows in `src/features/chains/`.
- [ ] T010 [US1] Implement the chain collection and empty state using the approved design spec.

## Phase 4: User Story 2 — Mark today's action and add context (P1)

**Goal**: Complete a chain explicitly, with optional amount, unit, target context, and note.

**Independent Test**: Mark a daily record complete with and without an amount, including a below-target completion.

- [ ] T011 [US2] Implement explicit daily completion and idempotent one-record-per-chain-per-local-date behavior in `src/features/chains/`.
- [ ] T012 [US2] Implement optional quantity/note entry and persist the effective unit/target snapshot for that date.
- [ ] T013 [US2] Implement forward-only quantity configuration changes while retaining historical record context.
- [ ] T014 [US2] Implement chain detail's current-day state, current run, longest run, and recent history using the design spec.

## Phase 5: User Story 3 — Understand a broken chain and resume (P1)

**Goal**: Show breaks honestly, preserve history, and make recovery easy.

**Independent Test**: Leave a scheduled day incomplete, advance local date, inspect the break and resume with a new completion.

- [ ] T015 [US3] Implement run derivation from daily records, breaking a run on an uncompleted planned date.
- [ ] T016 [US3] Implement historical run-period visualization and non-shaming break/resume messaging.
- [ ] T017 [US3] Implement historical correction impact preview and confirmed run recomputation.

## Phase 6: User Story 4 — Use the home-screen widget (P1)

**Goal**: View chain status and record today's completion from Android home screen.

**Independent Test**: Add/configure widget, complete from it, and verify state after app/widget process restart.

- [ ] T018 [US4] Implement Glance widget receiver, layouts, empty state, configuration, and accessible labels in `android/app/src/main/java/`.
- [ ] T019 [US4] Connect widget completion actions to the shared local repository and refresh widget state after app or widget changes.
- [ ] T020 [US4] Add widget preview assets and supported size metadata in `android/app/src/main/res/`.

## Phase 7: User Story 5 — Export and restore my data (P1)

**Goal**: Provide a portable, versioned user-controlled backup.

**Independent Test**: Export, clear local state, restore, and compare all chain and history data.

- [ ] T021 [US5] Implement versioned JSON serialization for chains, quantity history, daily records, and restorable settings in `src/features/backup/`.
- [ ] T022 [US5] Implement import validation, preview, explicit confirmation, and atomic restore through Android document picker APIs.
- [ ] T023 [US5] Implement clear, actionable errors for malformed, duplicate, invalid-date, and unsupported-version backups.

## Phase 8: Release readiness

**Purpose**: Verify privacy, portability, Android behavior, and product completeness.

- [ ] T024 [P] Document build, install, privacy, dependency licenses, backup schema, and GitHub Release process in README and `docs/`.
- [ ] T025 Verify the quickstart scenarios on emulator and a physical Android device, including offline mode and widget actions.
- [ ] T026 Review every runtime dependency and release permission; remove undocumented telemetry, advertising, proprietary SDKs, or network requirements.
- [ ] T027 Create a GitHub Release with source tag, signed APK, checksum, and human-readable release notes.

## Dependencies and delivery order

- T001 precedes all implementation work.
- T002 and T003 can proceed in parallel; T004 depends on the accepted data model and may proceed alongside design.
- T005–T008 are foundational and block all user stories.
- User Stories 1–3 share the chain repository; complete foundation first, then implement in priority order.
- User Story 4 depends on the repository contract and Android technical spike.
- User Story 5 depends on stable domain and persistence schema.
- Release readiness follows all V1 stories.

## MVP strategy

Deliver chain creation, explicit daily check-in, history/break behavior, widget check-in, and JSON backup as the complete V1. Validate the product with local data and offline operation before preparing a GitHub Release.
