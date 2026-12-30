# T015–017

## Setup
- [x] T001 Add calendar, resume and correction tests in android/app/src/androidTest/java/data/EngineTest.kt (SC-001–003).

## Foundation
- [x] T002 Implement data-model.md History.days, History.periods, Correction.date, Correction.before and Correction.after in android/app/src/main/java/data/ChainRepository.kt and Runs.kt (FR-001–004).
- [x] T003 Wire android/app/src/main/java/com/cadencespike/DayModule.kt and src/data/chains.ts per contracts/history.md (FR-001, FR-003–004).

## US1 · Recovery
Verify a gap and today's check-in.
- [x] T004 Build src/features/history/Timeline.tsx and Resume.tsx alongside app/index.tsx integration (FR-001–002).

## US2 · Review
Verify cancellation and a six-day join.
- [x] T005 Implement src/features/history/Correction.tsx with before/after ranges (FR-003–004).

## Review
- [x] T006 Record evidence in specs/010-chain-history/quickstart.md and update specs/002-product-manifesto/tasks.md (SC-001–003).

T001 → T002 → T003 → T004 and T005 → T006. US1 works independently before confirmation is enabled.
