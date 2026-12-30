# T009–010 · Lifecycle tasks

Kotlin paths under android/app/src/main/java.

## Setup
- [x] T001 Define command and archive types in src/data/chains.ts per contracts/lifecycle.md (FR-002, FR-003).

## Foundation
- [x] T002 Test same-name isolation, archive guards and cascades in android/app/src/androidTest/java/data/EngineTest.kt (SC-001–003).
- [x] T003 Implement repository transitions in data/ChainRepository.kt per data-model.md Chain.id, Chain.name, Chain.state and Chain.updatedAt (FR-001, FR-003, FR-004).
- [x] T004 Wire commands, confirmation and binding cleanup in com/cadencespike/DayModule.kt and com/cadencespike/DayWidget.kt (FR-003, FR-004).

## US1 · Manage names
Check two chains independently after restarting.
- [x] T005 [P] [US1] Reuse src/features/chains/Editor.tsx for validated data-model.md Chain.name and add Turkish labels in src/shared/tr.ts (FR-001, FR-002).
- [x] T006 [US1] Add options and return paths in app/index.tsx (FR-002, SC-001).

## US2 · Retire safely
Check restore, cancel and confirmed removal.
- [x] T007 [US2] Connect archive summaries and deletion in src/features/chains/Archive.tsx and app/index.tsx (FR-003, FR-004, SC-002, SC-003).

## Review
- [x] T008 Record verification in specs/008-chain-lifecycle/quickstart.md and update specs/002-product-manifesto/tasks.md (SC-001–003).

T001 → T002 → T003 → T004. T005 can run alongside T003. Integrate T006 before T007 and finish with T008. US1 is the minimum editable flow.
