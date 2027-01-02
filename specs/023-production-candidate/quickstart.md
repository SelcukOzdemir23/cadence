Run typecheck, preview regression tests, build unsigned release and inspect the manifest.

## 2027-01-02 · Local validation

TypeScript and 19 Android tests passed on the preview. Built x86_64 preview and unsigned release with the temporary dev.cadence.candidate ID. Signed a disposable test copy with the Android debug key solely for the API 34 emulator. Installed both side by side. Exported three synthetic chains and 36 daily records in the preview. Imported into the empty candidate, confirmed and exported again. Only exportedAt differed between parsed JSON documents.

Verified that assemblePreview succeeds without a release ID and processReleaseMainManifest fails without one. Both ARM64 outputs passed zipalign -c -P 16 4. Confirmed the preview label, debug certificate, version code 2, unsigned candidate and lack of INTERNET permission. The distribution check rejected a debug certificate. No permanent key, approved release ID or tag was used. Positive verification with a production signature remains pending.

## Final identity

The owner selected io.github.selcukozdemir23.cadence. This is now fixed in Gradle in place of the temporary ID property. A dedicated external certificate signed V1. The project uses MIT. See the [signed APK verification](../../docs/validation.md) and [release runbook](../../docs/RELEASING.md).
