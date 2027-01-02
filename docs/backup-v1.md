# Cadence portable backup v1
Historical format reference. For current exports see the [portable backup contract](../specs/002-product-manifesto/contracts/backup.md).

[Manifesto T004](../specs/002-product-manifesto/tasks.md) · [Schema](backup/schema.json) · [Synthetic baseline](backup/v1.json) · [Verification](../specs/005-backup-schema/quickstart.md)

## Export

Before opening the Android document picker, explain “Yedek, notların dahil tüm kayıtlarını düz metin olarak içerir. Güvendiğin bir konuma kaydet.” The owner chooses the destination. Read a consistent local snapshot. Report success only after the write closes successfully. An interrupted write may leave an incomplete destination file.

Write a single UTF-8 JSON object. Require every declared field. Use null for absent optional values, empty arrays for empty collections and an empty object for no accent overrides. Reject duplicate keys, unknown fields, malformed encoding and non-finite numbers. Never include launcher IDs, device state, calculated streaks or analytics.

| Field | Meaning |
| --- | --- |
| format | Exact string `cadence` |
| schemaVersion | Integer 1, independent of the app version and SQLite migrations |
| exportedAt | Source local date and time with seconds, optional fractional seconds and UTC offset. Use Z only for UTC. |
| chains | All active and archived chains, each with its own quantityConfigs history |
| dailyRecords | All saved days, including incomplete days with amounts or notes |
| settings | theme (system/light/dark), focusChainId (nullable) and accents keyed by chain ID (pine/clay/iris, default pine) |

## Validate before preview

1. Decode strictly and dispatch by format and version. Reject unknown versions without attempting to reinterpret fields. Validate the closed [schema](backup/schema.json) and real Gregorian dates, including those in timestamps. Follow the [domain model](../specs/002-product-manifesto/data-model.md) for names, values and identities. Keep IDs unique within each entity type across the file. Compare IDs exactly.
2. Validate each configuration against its parent. Require a unique effective date per chain at or after startDate. The last configuration effective on or before the source export date determines currentQuantityConfigId, or null if none. Preserve scheduled changes. To clear a unit or target, keep the new period with null values.
3. Require an existing chain and a unique chain/date pair for each record. Keep civil dates unchanged. Reject dates before startDate or after the calendar date written in exportedAt. For example, 00:10 on 29 December at +03:00 permits 29 December even where UTC still reads 28 December.
4. Match both snapshots to the configuration effective on the record date, or nulls when absent. Preserve decimal values without rounding, including zero. Preserve notes verbatim. Only the explicit boolean marks completion.
5. Reject unknown accent references. For a missing or archived focus selection, clear the preference and show the list. Preserve all other valid preferences.

## Restore outcomes

| Stage | Required outcome |
| --- | --- |
| Rejection | Return to selection with a reason such as “Bu yedek sürümü desteklenmiyor.” No partial preview, file contents in logs or database changes. |
| Preview | Show chain and record counts including archived and incomplete entries. Warn that all existing data will be replaced, even for an empty backup. Focus cancel. Offer to export current data first. |
| Cancellation or failed safety export | Keep the existing database. Require a fresh explicit confirmation to proceed. |
| Confirmation | Use the same validated snapshot. Serialize competing writes. Replace chains, configurations, records and portable preferences in one transaction. Roll back every change on failure. |
| After commit | Recompute runs, revalidate device-local widget selections and refresh them. Offer setup for missing or archived bindings. Retry failed refreshes independently. Announce counts and open the resolved destination. |

## Migration fixtures

V1 is the first portable format. The v1-to-v1 transformation preserves every value. There is no supported earlier version or implicit conversion from the disposable Android sample. Keep the original file unchanged. Future versions must supply a separate schema, explicit transformation and expected output using the existing baseline. Validate both source and result before replacement.

[Accepted cases](backup/accepted.json) and [rejections](backup/rejected.json) apply independent dotted-path substitutions to fresh copies of v1.json. Numeric segments index arrays from zero. Each preview lists chain count, record count and resolved focus ID. A null destination means the list. The [offline checker](backup/check.py) exercises these examples only. Android file handling, transaction safety, decimal storage and migration integration require separate tests in T021–T025.
