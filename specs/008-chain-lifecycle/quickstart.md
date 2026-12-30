# Verification

Run npm run typecheck and the [engine checks](../007-chain-engine/quickstart.md). Install preview 007 first on a disposable emulator, create and mark a chain, then install 008 with adb install -r. Check rename, pin, archive, restart, restore, dismissal and confirmed deletion. Only use synthetic records. Check active and archived lists after each transition.

## Evidence · 2026-12-30

- npm run typecheck passed. Android 14 x86_64 instrumentation passed all five EngineTest cases. The two lifecycle cases cover same-name isolation, rename validation, archived write guards, restoration, stale confirmation and foreign-key cleanup for marks and targets.
- Built 007 from main at 7716881 and created, completed and pinned a synthetic “Oku” chain. Updated in place to 008. A cold launch preserved focus and the one-day count. Renamed to “Kitap”, archived and cold launched again. The list was empty and archive showed one completed day and the original date.
- Android Back dismissed deletion from the archive. Reactivation retained the mark. Cancelling the named deletion from options preserved the chain. Confirming removed the synthetic chain and a cold restart showed the first-run action.
- Physical-device accessibility and per-widget binding cleanup after archive still need device review. The Android test verifies archived write protection at repository level.
