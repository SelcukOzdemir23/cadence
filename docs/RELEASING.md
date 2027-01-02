# Android release checklist

The preview build uses the debug certificate and dev.cadence.preview. Release builds use io.github.selcukozdemir23.cadence and leave Gradle unsigned. This checklist does not authorize publication.

## Before a candidate

- Confirm the production application ID, version name, increasing version code and project license with the owner. Document how preview users move their data with JSON. A different package uses separate storage.
- Use a dedicated release key for external signing. Keep credentials outside Git, back up the key securely and stop distribution when credentials are absent. Retain a separate preview build for testing.
- Review the [dependency inventory](licenses.md), prepare notices for shipped artifacts and resolve any exceptions. Audit the final merged manifest and runtime behavior.
- Complete the [device checks](validation.md), including an upgrade from the previous supported version and a restore into an empty installation. Verify backup data before uninstalling anything.
- Document supported ABIs, migration instructions, limitations and change notes. Decide the publication commit after review.

## Candidate checks

From a clean checkout of that commit, use the pinned toolchain in the [README](../README.md). Run npm ci, typecheck and the Android tests. Set CADENCE_CERT_SHA256 to the independently verified, colon-free certificate digest. Set CADENCE_KEYSTORE to a protected path outside the checkout and CADENCE_ALIAS to the key alias. Never pass passwords as arguments. Use a separate empty output directory outside the repository.

```sh
set -eu
: "${CADENCE_CERT_SHA256:?}" "${CADENCE_KEYSTORE:?}" "${CADENCE_ALIAS:?}" "${OUTPUT_DIR:?}"
(cd android && ./gradlew -PreactNativeArchitectures=arm64-v8a,x86_64 :app:assembleRelease)
tools="$ANDROID_HOME/build-tools/36.0.0"
unsigned=android/app/build/outputs/apk/release/app-release-unsigned.apk
name=Cadence-1.0.0.apk
"$tools/zipalign" -c -P 16 4 "$unsigned"
"$tools/apksigner" sign --ks "$CADENCE_KEYSTORE" --ks-key-alias "$CADENCE_ALIAS" --out "$OUTPUT_DIR/$name" "$unsigned"
scripts/verify-release.sh "$OUTPUT_DIR/$name"
(cd "$OUTPUT_DIR" && sha256sum "$name" > "$name.sha256" && sha256sum -c "$name.sha256")
```

Compare the certificate SHA-256 fingerprint to the approved signing identity. Reject the preview ID, a debug signer, unexpected permissions, wrong versions or an ABI mismatch. Install and smoke-test the verified file on the target device.

## Publication

Only after explicit approval, tag the verified commit and attach the tested APK, checksum and release notes to GitHub Releases. Verify the downloaded checksum and signing identity. If a defect appears, preserve the signing identity, document the issue and prepare a corrected build with a higher version code.

## V1 signing identity

Package `io.github.selcukozdemir23.cadence`, version code 2. Certificate SHA-256 fingerprint

```
fe66750e8953ae7907756c9d5726bcace9f36b598fcd72ba73995094b0bf3649
```

Keep the same identity for updates. The release verifier pins the V1 version and ID. Review these checks when preparing later versions.
