# Tasks · Manifesto T006–T007

Android paths below android/app/src/main/java unless stated otherwise.

## Setup
- [x] T001 Configure isolated preview, time APIs and Android tests in android/app/build.gradle and docs/licenses.md (FR-001).

## Foundation
- [x] T002 Implement versioned schema in data/Database.kt per data-model.md Chain.id, Chain.name, Chain.createdAt, Chain.updatedAt, Chain.startDate, Chain.state, Chain.currentQuantityConfigId, QuantityConfig.id, QuantityConfig.chainId, QuantityConfig.effectiveFrom, QuantityConfig.unitLabel, QuantityConfig.target, DailyRecord.id, DailyRecord.chainId, DailyRecord.localDate, DailyRecord.completed, DailyRecord.amount, DailyRecord.unitLabelSnapshot, DailyRecord.targetSnapshot, DailyRecord.note, DailyRecord.createdAt, DailyRecord.updatedAt (FR-001).
- [x] T003 Exercise migration, independent marks, replay, boundaries and breaks in android/app/src/androidTest/java/data/EngineTest.kt (FR-001, FR-003, FR-004, SC-001–003).
- [x] T004 Build data/ChainRepository.kt and data/Runs.kt per contracts/chains.md and data-model.md Chain.name, Chain.startDate, Chain.state, DailyRecord.completed, DailyRecord.localDate and DailyRecord.chainId (FR-002–004).

## US1 · Independent chains
Check creation and stable order after restart.
- [x] T005 Expose commands in com/cadencespike/DayModule.kt and src/data/chains.ts (FR-001–003).
- [x] T006 [P] Implement empty state and name form in src/features/chains/Editor.tsx using data-model.md Chain.name (FR-002).

## US2 · Run presentation
Check counts, continuity and restart after a gap.
- [x] T007 Connect app/index.tsx, src/features/chains/ChainRow.tsx and src/shared/Week.tsx to real history, focus and undo (FR-003–005).
- [x] T008 [P] Bind com/cadencespike/DayWidget.kt to the same commands (FR-003, FR-005).

## Review
- [x] T009 Record verification in specs/007-chain-engine/quickstart.md and update specs/002-product-manifesto/tasks.md (SC-001–003).

T001 → T002 → T003 → T004 → US1 → US2 → T009. T005 and T006 can share the creation contract. T007 and T008 use separate surfaces. US1 is the smallest data milestone.
