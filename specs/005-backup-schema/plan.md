# Implementation plan — 005-backup-schema

2026-12-29 · [Spec](spec.md) · Manifesto T004

## Summary and context

Document the file boundary in docs/backup-v1.md with a Draft 2020-12 schema and synthetic fixtures in docs/backup/. Check structural and relational constraints with Python 3.11+ and jsonschema 4.25.1 in an isolated environment. No change to Android dependencies. Validate identities by indexed lookup, without scanning the full history for each entry.

## Constitution check before and after design

Explicit completion and original dates survive. Plain text requires disclosure. Validation runs locally. No network access to files, device identifiers or real user data. The validator uses open-source tooling. The UI contract follows DESIGN.md. Actual Android confirmation and transactional rollback remain separate release gates.

## Delivery

[Research](research.md), [model](data-model.md), [contract](contracts/restore.md), [review steps](quickstart.md). The baseline must pass before future migration implementations are reviewed.
