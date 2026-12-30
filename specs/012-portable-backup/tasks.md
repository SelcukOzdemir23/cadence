# T021–023
Kotlin paths relative to android/app/src/main/java.
## Foundation
- [x] T001 Cover migration, round trip, rollback and rejection in android/app/src/androidTest/java/data/BackupTest.kt (SC-001–003).
- [x] T002 Move settings into data/Database.kt and adapt data/ChainRepository.kt, com/cadencespike/DayModule.kt and widget/ChainWidget.kt (FR-003–004).
## US1
- [x] T003 Stream the contract via data/Backup.kt and com/cadencespike/Documents.kt (FR-001).
## US2
- [x] T004 Stage, validate and replace in data/Restore.kt and com/cadencespike/Documents.kt (FR-002–004).
- [x] T005 Connect export, preview, confirmation and errors in src/features/backup/Backup.tsx and app/index.tsx (FR-001–004).
## Review
- [x] T006 Record evidence in specs/012-portable-backup/quickstart.md and update specs/002-product-manifesto/tasks.md (SC-001–003).

T001 → T002 → T003 → T004 → T005 → T006. Test export independently before the restore flow.
