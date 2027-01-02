#!/usr/bin/env bash
# Run against a signed candidate before preparing the SHA-256 sidecar.
set -euo pipefail
apk=${1:?Specify the signed APK}
id=${CADENCE_RELEASE_ID:?Set the approved application ID}
fingerprint=${CADENCE_CERT_SHA256:?Set the approved signing certificate SHA-256 in hex}
tools=${ANDROID_HOME:?}/build-tools/36.0.0
fail() { printf '%s\n' "$1" >&2; exit 1; }

[[ "$id" != dev.cadence.preview && "$id" != dev.cadence.candidate ]] || fail 'Test package ID'
cert=$("$tools/apksigner" verify --verbose --print-certs "$apk")
[[ "$cert" != *"Android Debug"* ]] || fail 'Debug certificate'
actual=$(sed -n 's/^Signer #1 certificate SHA-256 digest: //p' <<< "$cert")
[[ "$actual" =~ ^[0-9a-f]{64}$ && "$actual" == "${fingerprint,,}" ]] || fail 'Unexpected certificate'
badging=$("$tools/aapt" dump badging "$apk")
[[ "$badging" == "package: name='$id' versionCode='2' versionName='1.0.0'"* ]] || fail 'Unexpected package or version'
[[ "$badging" != *application-debuggable* ]] || fail 'Debuggable APK'
[[ "$badging" == *"native-code: 'arm64-v8a'"* ]] || fail 'Missing ARM64'
permissions=$("$tools/aapt" dump permissions "$apk")
[[ "$permissions" != *android.permission.INTERNET* ]] || fail 'Network permission'
unzip -p "$apk" assets/index.android.bundle >/dev/null || fail 'Missing JS bundle'
printf '%s\n' "$permissions"
sha256sum "$apk"
