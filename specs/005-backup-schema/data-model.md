# Portable model

## Backup
- format — cadence
- schemaVersion — integer 1
- exportedAt — offset timestamp preserving source date
- chains — [Chain](../002-product-manifesto/data-model.md) values with nested quantityConfigs
- dailyRecords — [DailyRecord](../002-product-manifesto/data-model.md) values with original snapshots
- settings — portable Settings

## Settings
- theme — system, light or dark
- focusChainId — nullable ID, fall back to list if unavailable
- accents — map of known chain IDs to pine, clay or iris

All fields are required. The manifesto domain model supplies the nested field constraints.
