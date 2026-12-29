# Cadence Android design system

**Branch** `003-design-system` · **Created** 2026-12-29 · **Status** Draft

**Input** [V1 manifesto](../002-product-manifesto/spec.md), T002. Define the visual language and reviewable interaction states for daily use. Deliver design guidance, screen examples and widget layouts. Runtime implementation belongs to later features.

## Clarifications

### Session 2026-12-29

- Q: Which home views should V1 offer? → A: Offer list and focus if lightweight. Reuse chain detail for focus. Fall back to list as the only home view if a second experience would be required.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Find today's link (P1)

I want to see which chains need attention and finish one without losing my place.

**Why this priority** Every daily visit starts here.

**Independent check** Walk through empty, mixed and all-done states with two chains.

1. Given no chains, when I open Cadence, then I can name my first chain and defer all optional settings.
2. Given a 12-day run through yesterday, when I mark today, then I see 13 with a new link and a way to undo. Other chains retain their state.
3. Given all chains complete, when I return, then I see today's marks and can inspect a day without dismissing a celebration.

4. Given the list, when I open a chain and choose “Açılışta bu zinciri göster”, then the next normal launch opens that detail at today. Simply visiting another chain leaves this choice unchanged.
5. Given a focused launch, when I tap “Zincirlerim”, then I reach all chains in one action. Choosing “Açılışta listeyi göster” restores list launches.

### User Story 2 — Record effort and understand a gap (P1)

I want to distinguish what I did from what I aimed to do and see when a run ended.

**Why this priority** The drawing must explain the count.

**Independent check** Inspect a 20-page entry against a 50-page target, a gap and a correction.

1. Given a target of 50, when I save 20 pages only, then the amount appears and completion stays open. Explicit completion counts even without an amount.
2. Given three completed days, one miss and two completions, when I inspect history, then the two runs, break date and current count of two are clear.
3. Given that gap, when I propose filling it, then I see the dates and a preview of six days. Cancel keeps two. Confirm connects all six.
4. Given a break, when I return, then I can start again from today or edit my goal. Earlier entries retain their original units and targets.

### User Story 3 — Complete from Android home (P1)

I want one selected chain within reach while the app is closed.

**Why this priority** The widget is a primary entry point.

**Independent check** Compare compact and expanded examples with a selected, stale or unavailable chain.

1. Given an active selection, when I tap complete twice, then the widget shows one completed link and the same count as the app.
2. Given an outdated date, when I tap, then the widget refreshes without logging. An unavailable chain offers setup.

### User Story 4 — Adapt the presentation (P2)

I want my chains to remain identifiable across themes, font sizes and assistive tools.

**Why this priority** Personalization must preserve meaning.

**Independent check** Review both themes at normal and double text size with color removed.

1. Given a long name, when I enlarge text, then controls remain reachable and the full name is available.
2. Given a custom accent, when I switch themes, then a gap remains distinct from today by shape and spoken status.

### Edge Cases

- If the chosen chain is archived, deleted or missing after restore, clear the preference and open the list or first-use state. Never silently select another chain.
- Widget navigation opens its own chain without changing the normal launch preference.

- An unfinished today keeps yesterday's count until local midnight. Future days cannot be marked.
- If saving fails, retain entered values, restore the previous count and offer retry.
- An archived chain stays readable. Delete names the chain and loss of history before confirmation.
- Restore previews replacement and offers backup first. A rejected file leaves the current view intact.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** Show the chain name, recent dated links, count and today's action together. Include creation, editing, archive and delete states.
- **FR-002** Distinguish open, completed, missed and future dates through shape and accessible labels. A gap interrupts the line. Mark today independently of completion.
- **FR-003** Keep completion explicit. Provide undo and optional amount, unit, target and note editing. Offer pages, repetitions, minutes, hours, distance and custom units.
- **FR-004** Detail shows current and longest runs, break date, previous runs and neutral recovery copy. Prior corrections preview impact before confirmation.
- **FR-005** Cover one chain per widget, configuration, compact and expanded layouts, refresh, failure and unavailable states. Hide notes. Separate opening detail from completion.
- **FR-006** Define reusable type, spacing, theme and accent choices. Support system, light and dark settings. Preserve status meaning without color or motion.
- **FR-007** Specify reading order, labels, focus after actions and enlarged text layouts for each flow. Cover backup, restore, failures and destructive confirmation.
- **FR-008** Provide original Turkish examples including first use, mixed progress, all done, broken and resumed runs. Keep the daily action free of promotional copy and guilt.

- **FR-009** Default to the list. Allow one existing active chain detail as the launch view. Reuse the same history, entry controls and completion rules. No additional dashboard or gesture-only navigation.

### Key Entities

- **Link** One local date in a chain, its status and optional amount. Today is an independent attribute.
- **Run** Consecutive completed links with a start and end date.
- **Widget** One device-local active selection. Status follows the same dated record.
- **Appearance** App theme and chain accent, independent of history.
- **Launch preference** List or one active chain reference, included in restorable settings.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** A visible chain can be completed in at most two actions from home and one from a configured widget.
- **SC-002** Reviewers can identify today's status, the gap date and both run lengths in Story 2 without a color legend.
- **SC-003** Core actions have at least 48 × 48 dp targets and remain reachable at 200% text on a 320 dp screen. Normal text contrast reaches 4.5 to 1 in both themes.
- **SC-004** Every example pairs its visual state with a spoken equivalent. Each widget example excludes notes and agrees with the matching app count.

- **SC-005** From either launch choice, today's completion is within two actions. Returning from focus to the list takes one action. Both views agree after undo and cold launch.

## Assumptions

- Turkish is the review language. The first visual study proposes a rolling seven-day strip and one accent per chain.
- This spec covers design deliverables. Device behavior and TalkBack verification follow in the corresponding implementation branches.
- Daily cadence, no grace days, offline data and user-confirmed completion follow the manifesto.
