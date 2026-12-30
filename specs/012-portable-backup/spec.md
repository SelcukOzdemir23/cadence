# Portable backup · 012-portable-backup
2026-12-30 · [Manifesto US5](../002-product-manifesto/spec.md) and [portable contract](../002-product-manifesto/contracts/backup.md)

## User scenarios and testing
### US1 · Take a copy (P1)
Choose a destination to keep a readable copy of all my chains. Verify an archived chain, a partial entry, scheduled goal and preferences are present. Cancelling leaves history unchanged.

### US2 · Replace from a copy (P1)
Choose a file to inspect its date and totals before replacing all chains. Offer to save the current state first. Cancel retains every current entry. Confirm replaces once, including preferences. Corrupt or unsupported files explain the problem without showing notes.

## Requirements
- FR-001 Export a consistent versioned JSON file through Android's picker after explaining plaintext notes.
- FR-002 Validate the whole document before preview. Reject malformed values, unsupported versions and invalid relationships.
- FR-003 Require explicit replacement, support cancellation and optional safety export, and roll back a failed replacement including preferences.
- FR-004 Refresh displayed history and widgets. Exclude launcher bindings and derived streaks.

## Edge cases
Zero chains, archived data, duplicate identities, scheduled configuration, cross-zone dates, file access failures and interrupted selection.

## Success criteria
- SC-001 Restoring into an empty installation reproduces 100% of persisted user fields.
- SC-002 Invalid input, cancellation and failed writes change zero current records or settings.
- SC-003 Preview counts match restored totals. Widgets retain only valid local selections.

## Assumptions
Replacement only. No merge, encryption, network integration or release publication.
