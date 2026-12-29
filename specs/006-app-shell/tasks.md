# Tasks — T005

## Setup
- [x] T001 Point index.js and tsconfig.json at app/index.tsx and src/shared. Retire App.tsx (FR-001).

## Foundation
- [x] T002 Extend android/app/src/main/java/com/cadencespike/DayStore.kt and DayModule.kt with data-model.md RecentDay.date, RecentDay.completed and local Preferences.theme, Preferences.accent and Preferences.focusChainId (FR-002, FR-003).
- [x] T003 [P] Define Turkish labels and design tokens in src/shared/tr.ts and src/shared/theme.ts (FR-004).

## US1 · Navigation (P1)
Independent check — pin, relaunch, complete, return and reset.
- [x] T004 [US1] Implement launch and refresh in app/index.tsx and src/shared/store.ts per contracts/navigation.md (FR-001, SC-001).
- [x] T005 [P] [US1] Present seven real dates and accessible actions in src/shared/Week.tsx and src/shared/Action.tsx (FR-002, FR-004).

## US2 · Appearance (P1)
Independent check — select a theme and accent and verify them after restarting at 200% scale.
- [x] T006 [US2] Implement persistent appearance controls in src/shared/Appearance.tsx and app/index.tsx (FR-003, FR-004, SC-002).

## Review
- [x] T007 Record licenses in docs/licenses.md and device evidence in specs/006-app-shell/quickstart.md. Update specs/002-product-manifesto/tasks.md (FR-005, SC-003).

T001 → T002 and T003 together → T004 and T005 together → T006 → T007. US1 is the first navigable milestone. US2 reuses the route shell.
