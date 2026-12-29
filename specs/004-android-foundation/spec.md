# Offline Android foundation

Branch `004-android-foundation` · 2026-12-29 · In review
Input [Manifesto T003](../002-product-manifesto/tasks.md). Demonstrate the smallest end-to-end Android check-in with a single clearly identified sample chain.

## User Scenarios & Testing

### US1 · Mark today offline (P1)
The owner needs an installable build to evaluate the proposed stack before building more screens.
Independent check — open without a server and complete the sample.
1. Given a fresh install, opening the app shows “Kitap oku” and today's open state.
2. Given a completion, reopening shows one completed day for today.

### US2 · Complete from home (P1)
Widget reliability determines whether the stack is suitable.
Independent check — add the sample widget and use it after the app process exits.
1. Given an open day, tapping complete twice leaves one check-in visible in both places.
2. Given yesterday's display, tapping refreshes the date without writing.

### Edge cases
A failed save offers retry. A new local date starts open. Process death cannot erase a committed day.

## Requirements

- FR-001 Provide a standalone Android evaluation build with no account, tracking or Internet permission.
- FR-002 Show the local date and one explicit completion per sample day across restarts.
- FR-003 Support direct home widget completion independent of an open app. Reject stale or repeated writes.
- FR-004 Document build steps, dependency licenses, observed results and remaining device risks.

### Key Entities
One sample chain with dated completions. This disposable build is isolated from future personal records.

## Success Criteria

- SC-001 A locally built APK opens without a development server and retains today's mark after reopening.
- SC-002 One widget tap completes today and both views agree. A replay cannot undo it.
- SC-003 A reviewer can inspect permissions, license evidence and platform limits from the build guide.

## Assumptions
Use the installed emulator if a phone is unavailable. No public signing or publication here. Chain management, editable amounts, widget selection, backup and launch preferences follow in their own features.
