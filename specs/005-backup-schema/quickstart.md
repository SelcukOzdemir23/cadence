# Verify T004

From repository root with Python 3.11+ run

```sh
python3 -m venv /tmp/cadence-schema
/tmp/cadence-schema/bin/pip install jsonschema==4.25.1
/tmp/cadence-schema/bin/python docs/backup/check.py
```

Expect exit zero and counts for accepted and rejected cases. Inspect [storage outcomes](contracts/restore.md) against [the file contract](../../docs/backup-v1.md). Device-level round trips and rollback tests remain under T025.

## Review evidence · 2026-12-29

Five accepted round trips and eighteen expected rejections passed with jsonschema 4.25.1. The accepted cases cover the source offset, archived and missing focus, an empty file and the next target taking effect without rewriting snapshots. Manual contract review matched cancellation, rollback and post-commit outcomes. This verifies the examples only. No Android restore was performed.
