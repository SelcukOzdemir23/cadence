# Verification

Follow [engine setup](../007-chain-engine/quickstart.md). Run npm run typecheck and EngineTest. Inspect synthetic dates across months. Verify resume leaves the original gap, preview then cancel, confirm, undo by a second preview and check snapshots.

## 2026-12-30 · Preview verification

- TypeScript check and x86_64 release build passed. All seven EngineTest cases passed on API 34.
- Synthetic emulator data covered an 18-day run across months. Previewing December 27 joined three and two days into six. Cancel preserved the gap. Confirm retained 20/50 pages and the note. The final list showed these details inline after reinstall.
- Resuming on December 30 after a seven-day run left December 28–29 unmarked and started a one-day run.
- ARM64 preview built with a verified v2 signature and no INTERNET permission. Physical-device and TalkBack checks remain pending.
