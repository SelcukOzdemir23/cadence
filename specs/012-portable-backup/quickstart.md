# Verification
Run typecheck, Android tests and an emulator picker round trip. Exercise cancellation, invalid documents, upgrade and rollback. Use only synthetic history.

## 2026-12-30 · API 34 x86_64

- TypeScript passed. Android preview and test APKs built locally. Eleven instrumentation tests passed, including an isolated v2 to v3 schema and legacy appearance migration, archived and active chain round trip, notes, scheduled goals and a forced insert failure after replacement started. Rollback preserved live chains and preferences.
- Rejected incomplete and trailing input, unsupported version, negative quantity, repeated record or property, unknown theme, missing references, future date and malformed completion flag.
- On a disposable emulator, exported two synthetic chains and 38 daily entries to Downloads through the system picker. Verified the dated counts, dismissed the final dialog with Back, confirmed on the second attempt and checked both run counts in the app.
- The migration test uses isolated preferences and a real in-memory SQLite database. An older ARM64 preview did not run on this x86_64 emulator. Physical upgrades, external providers, high-volume memory use and live launcher behavior after restore remain unverified. No release published.
