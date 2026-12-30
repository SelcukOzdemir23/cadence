# Verification
Build release and debugAndroidTest, run EngineTest, add two instances to an isolated launcher, select, resize, complete and compare detail. Verify stale actions and replay.

## 2026-12-30 · API 34 x86_64 Pixel Launcher

- TypeScript, release APK and eight Android instrumentation tests passed. The widget test checks obsolete bindings, stale dates, replay and preserved entry context.
- Used a disposable emulator and synthetic history. Placed two widgets on separate pages. Chose Kitap oku and Gitar çalış independently, updated the APK in place and verified retained bindings. Opened the expected details on cold and warm launch.
- Resized from 3×3 to 3×2. Rebound both to Kitap oku. Undo from the app reduced both counts to two. Completion from the larger widget restored both to three. Checked light and dark rendering.
- ARM64 preview built locally. Hardware, TalkBack focus, other launchers, midnight broadcast delivery and the 30-trial latency benchmark remain unverified.
