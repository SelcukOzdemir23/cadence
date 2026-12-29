# Tasks — portable backup · Manifesto T004

## Setup
- [x] T001 Document file boundaries and migration policy in docs/backup-v1.md (FR-001, FR-002).

## Foundation
- [x] T002 Encode data-model.md Backup.format, Backup.schemaVersion, Backup.exportedAt, Backup.chains, Backup.dailyRecords, Backup.settings, Settings.theme, Settings.focusChainId and Settings.accents in docs/backup/schema.json per the manifesto model (FR-001).

## US1 · History (P1)
Independent check — compare v1 values, counts and preferred chain after a round trip.
- [x] T003 [P] [US1] Capture changing targets, archive, notes and incomplete amounts in docs/backup/v1.json (FR-002, SC-001).
- [x] T004 [P] [US1] Define valid migration outcomes including empty and fallback cases in docs/backup/accepted.json (FR-002, SC-001).

## US2 · Rejection and recovery (P1)
Independent check — verify rejection reasons and trace storage outcomes.
- [x] T005 [P] [US2] Specify rejection mutations in docs/backup/rejected.json (FR-003, SC-002).
- [x] T006 [P] [US2] Document disclosure, preview, safety export, cancellation, replacement and recovery in docs/backup-v1.md (FR-004, SC-003).

## Review
- [x] T007 Run structural, relational and identity checks in docs/backup/check.py against both fixture sets and record evidence in specs/005-backup-schema/quickstart.md (FR-001–003, SC-001–002).
- [x] T008 Review storage outcomes and mark T004 in specs/002-product-manifesto/tasks.md (FR-004, SC-003).

T001 → T002 → both stories → T007 → T008. T003 and T004 can use the same agreed sample IDs independently. T005 and T006 can proceed together. US1 is the minimum portable example.
