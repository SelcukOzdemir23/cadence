# T011–014

## Setup
- [x] T001 Test decimal, replay and rollover in android/app/src/androidTest/java/data/EngineTest.kt (SC-001–002).

## Foundation
- [x] T002 Extend android/app/src/main/java/data/ChainRepository.kt per data-model.md DailyRecord.amount, DailyRecord.note, DailyRecord.completed, DailyRecord.unitLabelSnapshot, DailyRecord.targetSnapshot, QuantityConfig.effectiveFrom, QuantityConfig.unitLabel and QuantityConfig.target (FR-001–004).
- [x] T003 Wire android/app/src/main/java/com/cadencespike/DayModule.kt and src/data/chains.ts (FR-002, FR-004).

## US1 · Record today
Check below-target completion and undo.
- [x] T004 [US1] Implement src/features/chains/Entry.tsx, CheckIn.tsx and Detail.tsx in the same directory with progress and note editing (FR-002–003).

## US2 · Adjust tomorrow
Check the date boundary independently.
- [x] T005 [US2] Share src/features/chains/Quantity.tsx between Editor.tsx and app/index.tsx for starting and scheduled settings (FR-001, FR-004).

## Review
- [x] T006 Verify both flows and record evidence in specs/009-daily-quantity/quickstart.md (SC-001–003).

T001 → T002 → T003 → T004 and T005 → T006. Forms can proceed independently against the contract. US1 is the first usable increment.
