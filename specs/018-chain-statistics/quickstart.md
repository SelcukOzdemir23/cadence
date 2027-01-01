Run npm run typecheck, Android instrumentation and synthetic navigation checks.

## 2027-01-01 · Android 14 x86_64

- npm run typecheck and the x86_64 build passed. The final explicit run passed 17 Android tests, including year boundaries, leap dates, historical correction, exact decimal addition, mixed units, zero, missing values and archived guards.
- Run the opt-in fixture with `-e demo true -e class data.DesignDemo#statistics` on a disposable emulator without any chains. The first fixture attempted a desugared method missing from the APK. Using LocalDate.of instead fixed it. The fixture stays out of the app.
- Verified the reading chain across years. The last week showed 5/7 days and 64 pages. January 1 showed 12 pages and zero completions. The previous year showed 246/365 and 4,732 pages. May opened with 21/31 and 381 pages.
- Inspected light and dark mode, month selection and 320 dp with 200% text. Physical phone and TalkBack remain unverified. No publication.
