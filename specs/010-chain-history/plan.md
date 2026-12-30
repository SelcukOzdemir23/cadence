# History plan · 2026-12-30

[Spec](spec.md) · T015–017. Use Kotlin LocalDate and existing SQLite transactions. Return one month of entries plus intersecting periods on demand. React Native views in src/features/history. No migration or dependency changes. Verify with API 34 instrumentation and TypeScript.

## Constitution review before and after design
Local-only, no grace days. Preserve original data, require confirmed corrections and refresh widgets. Use named controls, accessible date states and narrow-screen layouts. See [research](research.md), [model](data-model.md), [contract](contracts/history.md), [checks](quickstart.md).
