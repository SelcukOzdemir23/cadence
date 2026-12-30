# Plan · 008-chain-lifecycle

2026-12-29 · [Spec](spec.md) · T009–010. Extend Kotlin ChainRepository transactions and the typed React Native boundary. Reuse SQLite schema v2 and the isolated preview ID. Keep active snapshots separate from archive summaries. Use the existing editor and native Android confirmation. No new dependencies.

## Constitution review before and after design
Single-user local state, preserved history, explicit destructive confirmation, no grace days, no telemetry. Reuse the Turkish type scale, accessible actions and Android Back. Validate in memory and on an emulator with the previous preview installed.

See [research](research.md), [model](data-model.md), [commands](contracts/lifecycle.md) and [checks](quickstart.md).
