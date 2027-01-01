Verify local alarms and system permission UI with synthetic chains. Inspect light and dark navigation and time picker.

## 2027-01-01 · Android 14 x86_64

- TypeScript and local Android assembly passed. The final instrumentation run passed 8 engine, 3 backup and 2 reminder cases. Both demo methods are opt-in fixtures. Verified suppression after a concurrent completion, replay prevention, tomorrow's schedule, archived/deleted rules, replacement and rollback. A test-only ZonedDateTime.parse dependency failed in the first desugared test APK and was replaced with the same date/time constructors used by production.
- Denied the runtime permission on a disposable emulator, checked settings guidance and granted on a subsequent attempt. Set a synthetic reading chain to 14:35 and went Home. The private notification appeared by 14:35:05 with the chain name and no note. Tapping opened the right detail without a mark. Reinstall retained the time. Dismissed the picker, turned the reminder off and verified alarm_cancelled in Android's alarm history.
- Compared both system modes and light override on dark Android. Checked the stacked layout at 320 dp with 200% type.
- Real device, reboot, time zone changes, Doze delays and TalkBack remain unverified. No release.
