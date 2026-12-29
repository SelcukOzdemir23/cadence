# Cadence design system delivery

**Branch** `003-design-system` · 2026-12-29 · [Spec](spec.md)

## Summary

Deliver the original Android design guide and linked examples. Let a normal launch resolve to the list or existing detail. Preserve the same completion, correction and widget semantics across both.

## Technical Context

Markdown and self-contained SVG for Android review. No added packages, storage or runtime code. One optional reference in future restorable settings. Targets include 320 dp width, 200% text, two actions to complete from launch and one from widget. Review with [quickstart](quickstart.md). Device evidence belongs to the implementation specs.

## Constitution Check

Before research and after design, principles I–II hold through explicit daily marks and visible gaps. III–IV hold through local assets and no external dependencies. V–VI require accessible labels, stale widget recovery and safe restore. VII limits focus to a shortcut into detail. No exceptions.

## Project Structure

- [Research](research.md), [view state](data-model.md), [navigation contract](contracts/navigation.md) and review guide in this directory.
- Repository root DESIGN.md defines shared rules. study.svg and focus.svg demonstrate them. No Android source changes in this branch.
