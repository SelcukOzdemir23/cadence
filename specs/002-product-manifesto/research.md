# Technical Research

**Feature**: [Product manifesto and V1 scope](spec.md)
**Date**: 2026-12-18

## Decisions

### Android widget: Kotlin Jetpack Glance, behind a narrow native bridge

**Decision**: Implement the Android widget with Jetpack Glance and expose only the required read/complete/update operations to the React Native app layer. Keep the persisted record store as the single source of truth.

**Rationale**: Android's official Glance library is designed for AppWidgets and offers Compose-like declarative UI while respecting RemoteViews constraints. It avoids having a widget tap depend on starting a JavaScript headless runtime. This gives the widget a platform-native lifecycle and an auditable, source-buildable implementation.

**Alternatives considered**: `react-native-android-widget` is an open-source React Native option, but it puts widget rendering/actions closer to JS runtime behavior. Expo `expo-widgets` offers a JS component API and current docs list Android support, but its isolated widget runtime has limited components, no hooks/state/async work and uses snapshot updates. Revisit after a device spike; do not commit to a library before verifying task/intent behavior and source-build compatibility.

### Application UI: React Native with a thin Kotlin Android layer

**Decision**: Keep React Native as the leading cross-platform UI candidate, while retaining Kotlin for Android-only widget integration. Use a prebuild-capable workflow rather than relying on Expo Go.

**Rationale**: The project is Android-first and may add web/iOS later, while native widget behavior justifies a small platform-specific module. The choice must be confirmed by a technical spike that builds a release APK and exercises widget check-in.

**Alternatives considered**: Fully native Kotlin/Compose would best align with Android widgets but would postpone code sharing if other platforms become important. Expo widgets are promising but their current isolated runtime constraints require validation for write actions and local-store synchronization.

### Persistence: SQLite-backed local store

**Decision**: Use a local SQLite database with explicit schema versioning and transactional writes. Keep app and widget data access behind one repository contract; the widget may invoke native repository operations or a narrow bridge, not maintain separate state.

**Rationale**: Multiple chains, dated configuration snapshots, corrections, and derived streak periods need structured queries and migrations. SQLite is local, offline, and portable through documented export. The spike will evaluate a Kotlin-owned SQLite repository shared by both clients. Avoid a second database driver on the JavaScript side.

**Alternatives considered**: Async key-value storage is simpler initially but becomes fragile for history, migrations, and transactional import/restore.

### Export: versioned JSON through Android document picker/storage access framework

**Decision**: Define a versioned JSON schema and use the user's system file picker for export/import. Import validates completely and applies transactionally only after a preview/confirmation.

**Rationale**: No cloud provider or account is required; the user controls where the file is saved. Versioning supports later migration and a future web client.

**Alternatives considered**: CSV is useful for analysis but does not represent nested chain settings/history robustly; keep it as a possible additional export, not the canonical backup.

### V1 release and supply chain

**Decision**: Publish source and signed APK through GitHub Releases. Keep dependencies and build steps documented; avoid proprietary SDKs and network services. Revisit F-Droid metadata/reproducibility for V2.

**Rationale**: This matches the owner's explicit V1/V2 distribution decision while preserving an open-source, privacy-first codebase.

## Sources

- Android Developers, [Create an app widget with Glance](https://developer.android.com/develop/ui/compose/glance/create-app-widget): Glance AppWidget receiver, metadata, and RemoteViews limitations.
- Android Developers, [Glance release notes](https://developer.android.com/jetpack/androidx/releases/glance): stable Glance 1.2.0 and newer alpha line as of the checked page.
- Expo, [Expo Widgets documentation](https://docs.expo.dev/versions/latest/sdk/widgets/): Android support, isolated widget runtime, supported components, and snapshot updates.
- Expo, [Home screen widgets and Live Activities](https://expo.dev/blog/home-screen-widgets-and-live-activities): motivation and architecture for Expo Widgets.
- GitHub, [react-native-android-widget](https://github.com/sAleksovski/react-native-android-widget): open-source React Native Android widget alternative.
