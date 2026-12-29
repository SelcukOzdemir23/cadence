# V1 Domain Data Model

## Chain

- `id`: stable unique identifier.
- `name`: required, trimmed, 1–80 Unicode code points after trimming.
- `createdAt`: creation instant.
- `updatedAt`: last edit instant.
- `startDate`: local calendar date from which the chain is tracked.
- `state`: active or archived; deletion is an explicit destructive action.
- `currentQuantityConfigId`: optional reference to current unit/target configuration.

## QuantityConfig

- `id`, `chainId`, `effectiveFrom`: stable identity and start date.
- `unitLabel`: optional user-defined unit (pages, minutes, repetitions, etc.).
- `target`: optional non-negative numeric motivational goal.
- A configuration change creates a new effective period; it does not rewrite earlier records.

## DailyRecord

- `id`, `chainId`, `localDate`: at most one record per chain and local calendar date.
- `completed`: explicit user decision; not inferred from reaching the amount target.
- `amount`: optional non-negative decimal.
- `unitLabelSnapshot`, `targetSnapshot`: preserve historical meaning.
- `note`: optional user text.
- `createdAt`, `updatedAt`: audit timestamps.
