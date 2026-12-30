# Tasks: Cadence V1 Product Definition and Delivery

**Input**: Product and technical design documents in this directory.

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, quickstart.md.

**Delivery**: This is a roadmap. Open a separate numbered Spec Kit branch and PR per feature. Carry the relevant IDs into its own spec, plan and tasks before implementation. Each checkpoint requires evidence in the feature PR.

## Phase 1: Product definition and technical validation

**Purpose**: Turn the product direction into reviewable, implementable feature boundaries before application code begins.

- [ ] T001 Review spec.md against .specify/memory/constitution.md and record acceptance in the manifesto PR.
- [x] T002 [P] Define an original visual system in DESIGN.md via the design spec. Cover daily links, gaps, history, widget, personalization, light/dark and SC-008.
- [x] T003 [P] Document a release APK spike in docs/android-spike.md proving Glance check-in without JS, shared persistence, license inventory and build steps.
- [x] T004 Specify schema and migration fixtures in docs/backup-v1.md from contracts/backup.md.

## Phase 2: Foundation

**Purpose**: Establish shared app structure and data foundation required by all user journeys.

- [x] T005 Set up Android, navigation in app/index.tsx, strings and accessible theme preferences in src/shared/ and license inventory in docs/licenses.md after T002–T003.
- [x] T006 Implement schema and migrations in android/app/src/main/java/data/Database.kt following data-model.md Chain.id, Chain.name, Chain.createdAt, Chain.updatedAt, Chain.startDate, Chain.state, Chain.currentQuantityConfigId, QuantityConfig.id, QuantityConfig.chainId, QuantityConfig.effectiveFrom, QuantityConfig.unitLabel, QuantityConfig.target and DailyRecord.id, DailyRecord.chainId, DailyRecord.localDate, DailyRecord.completed, DailyRecord.amount, DailyRecord.unitLabelSnapshot, DailyRecord.targetSnapshot, DailyRecord.note, DailyRecord.createdAt, DailyRecord.updatedAt.
- [x] T007 Implement shared writes, stable local dates, run derivation and typed access in android/app/src/main/java/data/ChainRepository.kt and src/data/chains.ts. Keep yesterday’s run through today until the day closes.
- [ ] T008 [P] Configure .github/workflows/android.yml for PR builds and candidate artifacts. Reserve publication for T027.

## Phase 3: User Story 1 — Start a chain (P1)

**Goal**: Create multiple independent daily chains.

**Independent Test**: Create two chains and verify each has an independent identity, lifecycle, and today's status.

- [x] T009 [US1] Implement creation, name validation, rename, archive and confirmed deletion in src/features/chains/Editor.tsx. Reject writes to archived chains.
- [x] T010 [US1] Present independent chains, empty state and today status in app/index.tsx.

## Phase 4: User Story 2 — Mark today's action and add context (P1)

**Goal**: Complete a chain explicitly, with optional amount, unit, target context, and note.

**Independent Test**: Mark a daily record complete with and without an amount, including a below-target completion.

- [x] T011 [US2] Implement explicit completion within two actions in src/features/chains/CheckIn.tsx. Duplicate writes preserve existing details.
- [x] T012 [US2] Capture optional amounts, unit presets, custom labels and notes in src/features/chains/Entry.tsx. Snapshot the applicable unit and target even below goal.
- [x] T013 [US2] Schedule changes from tomorrow in src/features/chains/Quantity.tsx. Preserve historical values and use date-effective settings for backfills.
- [x] T014 [US2] Show today, current and longest runs and recent history in src/features/chains/Detail.tsx using T007.

## Phase 5: User Story 3 — Understand a broken chain and resume (P1)

**Goal**: Show breaks honestly, preserve history, and make recovery easy.

**Independent Test**: Leave a scheduled day incomplete, advance local date, inspect the break and resume with a new completion.

- [x] T015 [US3] Show missed local dates and earlier runs in src/features/history/Timeline.tsx using T007. Exclude today from missed days.
- [x] T016 [US3] Present factual recovery guidance and resume action in src/features/history/Resume.tsx.
- [x] T017 [US3] Preview affected dates and resulting runs in src/features/history/Correction.tsx. Recompute after confirmation only.

## Phase 6: User Story 4 — Use the home-screen widget (P1)

**Goal**: View chain status and record today's completion from Android home screen.

**Independent Test**: Add/configure widget, complete from it, and verify state after app/widget process restart.

- [x] T018 [US4] Implement Glance receiver, configuration, labels and empty state in android/app/src/main/java/widget/ChainWidget.kt per data-model.md WidgetConfig.widgetId and WidgetConfig.chainId.
- [x] T019 [US4] Apply T007 completion from android/app/src/main/java/widget/Complete.kt. Reject stale dates, refresh matching instances after writes and handle missing bindings per plan.md.
- [x] T020 [P] [US4] Add preview and supported sizes in android/app/src/main/res/xml/day_widget.xml and android/app/src/main/res/drawable/.

## Phase 7: User Story 5 — Export and restore my data (P1)

**Goal**: Provide a portable, versioned user-controlled backup.

**Independent Test**: Export, clear local state, restore, and compare all chain and history data.

- [x] T021 [US5] Export via system picker in android/app/src/main/java/data/Backup.kt and android/app/src/main/java/com/cadencespike/Documents.kt following contracts/backup.md and data-model.md Backup.format, Backup.schemaVersion, Backup.exportedAt, Backup.chains, Backup.dailyRecords, Backup.settings.
- [x] T022 [US5] Implement picker, full validation, replacement preview and confirmed atomic restore in src/features/backup/Backup.tsx and android/app/src/main/java/data/Restore.kt.
- [x] T023 [US5] Explain rejected files and recovery in src/features/backup/Backup.tsx without exposing note contents.

## Phase 8: Release readiness

**Purpose**: Verify privacy, portability, Android behavior, and product completeness.

- [ ] T024 [P] Document build, privacy, license inventory, backup and release process in README.md and docs/RELEASING.md.
- [ ] T025 Record domain, migration, backup and device evidence against quickstart.md in docs/validation.md, including SC-001–SC-008 and plan.md performance targets.
- [ ] T026 Audit release permissions and docs/licenses.md. Record owner-approved exceptions and remove analytics, ads, tracking and undocumented dependencies.
- [ ] T027 After T024–T026 publish a signed APK, checksum and source tag through GitHub Releases with CHANGELOG.md notes.

## Dependencies and delivery order

- T001 precedes all implementation work.
- T002 and T003 can proceed in parallel; T004 depends on the accepted data model and may proceed alongside design.
- T005–T008 are foundational and block all user stories.
- User Stories 1–3 share the chain repository; complete foundation first, then implement in priority order.
- User Story 4 depends on the repository contract and Android technical spike.
- User Story 5 depends on stable domain and persistence schema.
- Release readiness follows all V1 stories.

## Parallel examples

After T005, T008 can overlap T006–T007. With stable repository interfaces, US1 editor and collection (T009/T010), US2 entry and detail (T012/T014), US3 timeline and recovery (T015/T016), US4 receiver and preview (T018/T020), and US5 export and restore (T021/T022) can be developed independently within their respective phases. Integrate each pair before its checkpoint.

## MVP strategy

Deliver chain creation, explicit daily check-in, history/break behavior, widget check-in, and JSON backup as the complete V1. Validate the product with local data and offline operation before preparing a GitHub Release.
