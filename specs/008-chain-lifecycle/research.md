# Decisions

Keep archived identities in the existing chains table. Exclude them from active reads and widget choices. Derive visible archive summaries separately. Restoring a chain keeps its original dates. No reactivation implicitly restores launcher bindings.

Use stable IDs for all changes. Require the confirmed name to match in the deletion transaction. Let SQLite enforce cascades. Remove related presentation preferences and refresh widgets after mutation.
