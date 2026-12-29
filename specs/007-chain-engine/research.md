# Decisions

Avoid double-writing JS and native storage. Kotlin owns calendar dates, SQLite transactions and idempotent commands. Use LocalDate to span leap days and daylight saving boundaries. Read the device zone afresh. Keep the display independent of the length of a run.

Separate the old unowned single-row sample database from a fresh preview application ID. Test incremental schema evolution with a base chain and completion table followed by quantity history. The sample has no legitimate user mapping. Avoid silently assigning old marks to the first new chain.
