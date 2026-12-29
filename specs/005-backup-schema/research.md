# Decisions

The manifesto defines v1 as the first format. Use a golden v1 file for identity migration and fail closed on other versions. Inventing a pre-release v0 conversion would risk mapping unrelated data.

Keep chain accents in portable settings keyed by stable chain ID. An absent accent uses Pine. Revalidate the preferred launch destination per the [entry contract](../003-design-system/contracts/navigation.md). Keep stale preferences recoverable while blocking orphaned history.

Use closed objects with explicit nulls to catch accidental omission. Date arithmetic, duplicate detection and cross-object references need a second pass beyond JSON Schema. Python jsonschema (MIT) is a reviewer dependency only.
