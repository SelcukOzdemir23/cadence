# Decisions

Use two destinations with a returnable appearance page. A small state machine avoids adding a navigation library for this bounded flow. Localized strings and palette roles stay outside route logic. Use the device's local calendar via Kotlin Calendar. Day labels derive from the returned civil dates. Never subtract fixed hours across daylight saving transitions. A narrow layout can list dates vertically.

Reuse isolated sample storage until T006. Future production preferences must participate in transactional restore. Do not import sample data into user chains.
