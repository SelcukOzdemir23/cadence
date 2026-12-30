# Existing schema v2

## DailyRecord
- amount — nullable nonnegative decimal
- note — nullable text
- completed — explicit boolean
- unitLabelSnapshot and targetSnapshot — effective values at the record date

## QuantityConfig
- effectiveFrom — today for creation, tomorrow for later edits
- unitLabel — optional nonblank label
- target — nullable nonnegative decimal
