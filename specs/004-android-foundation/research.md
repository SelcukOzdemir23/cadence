# Decisions

Start from the MIT React Native community template 0.85.3 to match the installed Gradle toolchain. Prefer Android SQLiteOpenHelper over a JS database because the launcher must write without starting a JS screen. Use Glance for a native callback. If compatibility fails, compare RemoteViews before reconsidering the UI stack.

Use platform calendar dates including API 24. Recheck the displayed date on writes. Use a single sample binding so no private chain selection is inferred. Defer navigation libraries until multiple screens exist. See [build evidence](quickstart.md).
