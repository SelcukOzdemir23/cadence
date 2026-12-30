# Verification

Follow [engine setup](../007-chain-engine/quickstart.md). Run npm run typecheck and Android EngineTest. Create a reading chain with 50 pages. Record 20 and a note. Mark and undo. Restart, inspect the list and detail, change tomorrow's goal and check large text.

## Evidence · 2026-12-30

- TypeScript and all six Android EngineTest cases passed on API 34 x86_64. Covered zero versus absence, rejection of negative and stale entries, separate completion, duplicate schedule replacement and next-day configuration.
- Created a 50-page chain, entered 20 with a note, saved without completion, then marked and undid. After cold launch the entry and note remained. The list showed 20 / 50 sayfa without exposing the note.
- Changed tomorrow to 15 minutes. The dark detail screen showed 20 / 50 sayfa for today and 15 dakika for tomorrow. At 320 dp with 200% type, progress and completion wrapped, and the note and save action were reachable by scrolling with the numeric keyboard open.
- Physical device, TalkBack and past-record editing remain separate checks. No production release.
