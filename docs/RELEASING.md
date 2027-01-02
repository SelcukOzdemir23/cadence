# Android release checklist

The current Gradle release build uses the debug certificate and the preview application ID. Keep it local. This checklist does not authorize publication.

## Before a candidate

- Confirm the production application ID, version name, increasing version code and project license with the owner. Document how preview users move their data with JSON. A different package uses separate storage.
- Replace debug signing for the production variant with a dedicated release key. Keep credentials outside Git, back up the key securely and fail the production build when credentials are absent. Retain a separate preview build for testing.
- Review the [dependency inventory](licenses.md), prepare notices for shipped artifacts and resolve any exceptions. Audit the final merged manifest and runtime behavior.
- Complete the [device checks](validation.md), including an upgrade from the previous supported version and a restore into an empty installation. Verify backup data before uninstalling anything.
- Document supported ABIs, migration instructions, limitations and change notes. Decide the publication commit after review.

## Candidate checks

From a clean checkout of that commit, use the pinned toolchain in the [README](../README.md). Run npm ci, typecheck and the Android tests. Build the production variant only after configuring production signing. For each candidate set APK to its path and run from the directory containing it.

```sh
tools="$ANDROID_HOME/build-tools/36.0.0"
"$tools/aapt" dump badging "$APK"
"$tools/aapt" dump permissions "$APK"
"$tools/apksigner" verify --verbose --print-certs "$APK"
sha256sum "$APK" > "$APK.sha256"
sha256sum -c "$APK.sha256"
```

Compare the certificate SHA-256 fingerprint to the approved signing identity. Reject the preview ID, a debug signer, unexpected permissions, wrong versions or an ABI mismatch. Install and smoke-test the verified file on the target device.

## Publication

Only after explicit approval, tag the verified commit and attach the tested APK, checksum and release notes to GitHub Releases. Verify the downloaded checksum and signing identity. If a defect appears, preserve the signing identity, document the issue and prepare a corrected build with a higher version code.
