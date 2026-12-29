# Cadence: Product Manifesto and V1 Scope

**Feature Branch**: `002-product-manifesto`
**Created**: 2026-12-18
**Status**: Draft
**Input**: Define the product identity, principles, and first release scope for a privacy-first chain-building app.

## Product identity

Cadence is an Android-first, open-source application for building visible chains of repeated actions. A chain is the primary product object. Users create multiple chains, record each day's completion, and see both the current run and the full history, including earlier runs that ended after a missed day.

The product is centered on the "don't break the chain" practice. It should make progress legible and satisfying without shame, manipulative urgency, social pressure, or unnecessary complexity. A missed scheduled day breaks the current run in V1; the app preserves the history and offers a calm path to resume or begin a new run.

The app is being built first for its maker's own daily use and as a serious open-source portfolio project. Android is the first platform. GitHub Releases are sufficient for V1; F-Droid is a V2 distribution goal.

## V1 principles

- **Chain first**: the chain and its history define the primary navigation and visual hierarchy.
- **Honest progress**: missed days break the current run; the app never hides, repairs, or deletes that fact automatically.
- **Kind recovery**: after a break, language is factual and non-judgmental and offers a useful next step.
- **User-defined meaning**: completion is explicitly recorded by the user. Optional quantities and targets add context but do not decide whether the day counts.
- **Local and private**: personal data stays on device by default; no account, analytics, advertising, or tracking.
- **Portable data**: users can export a complete backup in a documented format.
- **Open source**: application code and dependencies should use open-source licenses; closed-source dependencies require a strong, documented justification.
- **Designed for Android**: interactions, accessibility, and a home-screen widget are considered core product design, not a later web adaptation.
- **Distinct visual identity**: design is developed specifically for Cadence. Material 3 may inform Android interaction conventions, but no existing app's visual language is copied.

## V1 boundaries

### In scope

- Android app, distributed through GitHub Releases.
- Multiple independently managed daily chains.
- Create, view, edit, archive, and delete chains with clear safeguards for destructive actions.
- One daily completion mark per chain, with the ability to correct historical marks.
- Optional quantitative log per day, with a user-defined unit (for example pages, minutes, hours, repetitions, or distance) and an optional motivating target.
- A quantity below target may still be marked complete by the user; target attainment is not an automatic completion rule.
- Current and longest run, daily history, and visible prior runs after a break.
- Calm recovery guidance when a run breaks.
- An Android home-screen widget that presents useful chain status and supports a quick daily check-in.
- On-device persistence and a documented, versioned JSON backup/restore format.
- Modern, accessible, customizable presentation with a deliberately limited V1 choice set.

### Out of scope for V1

- Non-daily schedules, selected weekdays, weekly goals, and flexible recurrence (V2 candidate).
- Missed-day allowances, freezes, grace days, or monthly forgiveness budgets.
- Cloud accounts, cloud sync, social features, analytics, advertisements, or tracking.
- iOS and web clients.
- F-Droid publication (V2 goal).
- Pomodoro, sound effects, gamification, AI coaching, or extensive statistics.
- PDF export and broad image export formats unless research shows they are essential to the first release; JSON backup is required, CSV remains a candidate.

## User scenarios and acceptance

### Story 1 — Start a chain (P1)

As a user, I create a chain for an action I want to repeat so I can begin tracking it immediately.

**Independent test**: Create a chain with a name and see it in the chain collection with today's status.

**Acceptance scenarios**:

1. Given no chains exist, when I create one with a valid name, then it appears as an active chain and its start date is recorded.
2. Given a chain exists, when I create another, then each chain keeps independent completion and streak history.
3. Given a name is empty after trimming or exceeds 80 Unicode code points, when I save, then the app explains the issue and preserves the entered value for correction.

### Story 2 — Mark today's action and add context (P1)

As a user, I mark a chain complete in a quick interaction and optionally record what I did.

**Independent test**: Mark a chain complete, optionally enter a quantity and note, then verify today's mark and value are visible after reopening the app.

**Acceptance scenarios**:

1. Given an active chain has not been completed today, when I mark it complete, then today's link is visibly added and the current run updates.
2. Given a chain has a quantity unit and an optional target, when I record an amount below the target and explicitly mark the day complete, then the day counts as complete and the amount is retained.
3. Given I do not want to enter a quantity, when I mark the day complete, then completion succeeds without requiring an amount or note.
4. Given I already completed today, when I open the chain again, then the interface shows today's completed state and lets me inspect or correct the record.

### Story 3 — Understand a broken chain and resume (P1)

As a user, I can see that a planned day was missed, retain the completed history, and continue without being shamed.

**Independent test**: Leave a day uncompleted, advance the app's local date in a controlled scenario, and verify a break is shown while the prior run remains in history.

**Acceptance scenarios**:

1. Given an active daily chain has an uncompleted past day, when the app evaluates its status, then that run is marked broken at the missed day and a new completion begins a new run.
2. Given a chain has a broken run, when I view its history, then earlier completed days, quantities, and run boundaries remain visible.
3. Given a run has broken, when the app informs me, then the message is factual and offers a clear action to continue or adjust the chain, without guilt language.

### Story 4 — Use the home-screen widget (P1)

As an Android user, I can check chain status and perform a daily check-in from a home-screen widget.

**Independent test**: Add the widget, mark a chain complete from it, and confirm app and widget show the same state.

**Acceptance scenarios**:

1. Given at least one active chain exists, when I add/configure a widget, then I can select one active chain per widget.
2. Given the widget shows an incomplete chain for today, when I use its completion action, then the record is saved and the widget reflects it.
3. Given widget data is stale or unavailable, when the widget refreshes, then it recovers from persisted app data without losing records.

### Story 5 — Export and restore my data (P1)

As a user, I can make a portable backup and restore it so my private history is not trapped on one installation.

**Independent test**: Export data, restore it into a clean app state, and compare chains, completion history, quantities, settings, and dates.

**Acceptance scenarios**:

1. Given chains and history exist, when I export a backup, then a versioned JSON file containing all chains, records and restorable preferences is created through Android's user-controlled file flow.
2. Given a valid backup is selected, when I restore it, then the app previews the import and applies it only after user confirmation.
3. Given a malformed or unsupported backup is selected, when validation fails, then existing data remains unchanged and the error is explained.

## Functional requirements

- **FR-001**: The app MUST support multiple independently tracked chains.
- **FR-002**: A chain MUST have a user-provided name, creation/start date, daily completion history, and active/archived state.
- **FR-003**: V1 chains MUST use a daily schedule; non-daily schedules are outside V1.
- **FR-004**: The user MUST explicitly mark a day complete; a quantitative target MUST NOT automatically determine completion.
- **FR-005**: A completion MAY include a numeric amount, a user-defined unit, the target applicable on that date, and a note; all are optional.
- **FR-005a**: Changes to a chain quantity unit or target MUST apply only to future dates. Historical records MUST retain the quantity configuration that applied when they were recorded.
- **FR-006**: A missed past day MUST break the current run. V1 MUST NOT provide grace days, freezes, or missed-day budgets.
- **FR-007**: The app MUST preserve and display previous completed days and run periods after a break.
- **FR-008**: Users MUST be able to correct past completion records. The app MUST disclose affected dates and show the resulting run-history change before applying a correction. After confirmation, run periods MUST be recomputed from corrected records.
- **FR-009**: The app MUST show today's status, current run, longest run, and historical completions for each chain.
- **FR-010**: Break messaging MUST be non-shaming and include a practical resume action.
- **FR-011**: An Android home-screen widget MUST show chain status and support a quick completion action. Widget configuration and refresh behavior MUST be specified in the implementation plan.
- **FR-012**: User data MUST be stored locally without requiring an account or network access for core tracking.
- **FR-013**: Users MUST be able to export and restore a versioned JSON backup containing chains, daily records, user-defined units/targets, notes, and relevant settings.
- **FR-014**: Restore MUST validate the file before changing stored data and MUST require explicit user confirmation.
- **FR-015**: The product MUST not include advertising, analytics, or tracking in V1.
- **FR-016**: V1 MUST target Android and be distributable via GitHub Releases; F-Droid publication is a V2 objective.
- **FR-017**: The interface MUST provide accessible touch targets, readable text, screen-reader labels, and light/dark presentation support.
- **FR-018**: Design decisions MUST establish a distinct Cadence visual identity and MUST NOT copy another product's screens or brand styling.
- **FR-019**: Dependencies MUST be open source by default, and each dependency/license MUST be documented. Any closed-source dependency requires a written justification and owner approval.

- **FR-020**: Users MUST be able to rename chains, archive them while retaining history and delete them only after confirming the named chain and loss of its history. Cancel preserves all data. Archived chains MUST reject new check-ins.

## Edge cases

- App is not opened on the day a chain is missed; the break is derived from local calendar dates, not app-open events.
- Device timezone changes or daylight-saving transitions must not create duplicate or skipped local-day records.
- A user edits a past completion and that change splits, joins, or shortens a run.
- A user changes a chain's unit or target; historical quantity records keep their original values and unit context.
- Two chains are completed on the same day independently.
- Widget action races with an app action or uses stale state; no duplicate daily completion is created.
- Import contains duplicate chain IDs, invalid dates, future completions, unknown schema versions, or excessive content.
- App data is cleared or the device is replaced; the user can restore from their own backup.

## Key entities

- **Chain**: name, lifecycle state, start date, optional quantity configuration, created/updated timestamps.
- **Daily record**: chain reference, local calendar date, explicit completion state, optional amount, unit and target snapshot, optional note, edit timestamps.
- **Run period**: a derived uninterrupted span of completed daily records; historical run periods remain inspectable after a break.
- **Backup**: versioned portable representation of chains, records, and user settings.
- **Widget configuration**: selected active chain for each widget instance, stored on this device.

## Success criteria

- **SC-001**: A first-time user can create a chain and mark today's completion without an account and without network access.
- **SC-002**: A user can reach the daily completion action for an existing chain in no more than two deliberate interactions from the main screen.
- **SC-003**: For a chain with a missed day, users can identify the break date, prior run, and next action from its detail view without consulting settings.
- **SC-004**: A JSON backup restored into a clean installation reproduces all chains and daily records exactly, including local dates, quantity settings, notes and app preferences. Launcher widget bindings stay device-local.
- **SC-005**: A widget completion is reflected by the app and widget without creating duplicate daily records.
- **SC-006**: Core tracking, history, and export work with network access disabled.
- **SC-007**: Every runtime dependency has a documented license. Any proprietary exception has written justification and owner approval under FR-019. No analytics, advertising or tracking is present.

- **SC-008**: With screen reading enabled, users can identify the date, completion state and action without relying on color. Controls have at least 48 × 48 dp touch areas. At twice the default text size, core actions remain readable and reachable in both themes.

## Clarifications

### Session 2026-12-18

- Q: Should the product manifesto define the concrete visual direction, or reserve screens and the visual system for a separate design spec? → A: The manifesto sets design principles, while the concrete visual system and screen flows are defined in a separate design spec.
- Q: When a chain quantity unit or target changes, should older records retain the unit and target applicable on their date? → A: Yes. Changes apply going forward; historical records retain their original quantity, unit, and target context.
- Q: If a user corrects a missed past day, may the app recompute and reconnect run periods? → A: Yes. After showing the impact and receiving confirmation, the app recomputes runs from corrected records.

## Assumptions

- Users track personal goals on a single Android device in V1.
- Local calendar date is the authoritative day boundary; stored dates stay fixed when the device zone changes. Returning to a recorded date reuses its entry. The daily logging spec must cover date-line crossings before implementation.
- Users may complete a chain any time during its local day; an uncompleted day is finalized as missed after the day ends.
- Amount targets are motivational context only; explicit user completion determines the chain link.
- Prior run periods are derived from daily records and are not deleted when a chain breaks.
- JSON backup is required in V1. CSV and shareable image exports remain candidates until design and technical discovery evaluate cost/value.
- Customization in V1 means a curated set of high-quality presentation choices, not a user-authored theme editor.
- Product naming is provisional; “Cadence” is the repository name, not a finalized brand decision.
- iOS, web, non-daily schedules, and F-Droid distribution are later-version goals.
