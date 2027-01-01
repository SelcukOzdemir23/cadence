# Portable backup v3

Export a consistent UTF-8 JSON snapshot using the system document picker. Explain that this
file includes notes in plain text. The user chooses its destination.

| Required key | Value |
| --- | --- |
| format | `cadence` |
| schemaVersion | integer 2 or 3 on export, 1 through 3 on import |
| exportedAt | ISO-8601 instant with original local offset |
| chains | array of Chain values, each with a quantityConfigs array of QuantityConfig values |
| dailyRecords | array of DailyRecord values |
| settings | object containing restorable app preferences |

Use the [domain constraints](../data-model.md). Encode local dates as YYYY-MM-DD and
absent optional values as null. Exclude derived runs and device-specific widget IDs and local reminder schedules.
Validate the whole file before showing chain and record counts. Reject unsupported versions,
invalid references, duplicate IDs or chain/date pairs, and invalid dates or quantities.
Use the export date in the originating local calendar to check future records. Include
the original UTC offset in exportedAt for this purpose.

Preview replacement and offer to export current data first. Cancellation or any failure
leaves current data intact. After confirmed atomic replacement, derive runs and refresh widgets.

Preserve display order in the chains array including archived slots. In v2 and v3 every chain
requires an icon field, either null or one of book, music, run, water, leaf, moon,
pen and weights. Import v1 chains without an icon and keep their array order.
Readers limited to v1 cannot open v2 files.

Version 3 extends v2 settings with a required organization object. Keys are category:<chainId>
(trimmed name, 1–32 Unicode code points without controls), favorite:<chainId> and haptic
(the last two take the string "1"). Missing keys mean unset. References include archived chains.
Export version 2 without this object when all organization preferences are unset.
