# Decisions

## Opening view

**Decision** Store only a preferred chain reference. Resolve it through the same active-chain lookup used by the list. Enter detail on today, with a visible route back.

**Rationale** A second dashboard would duplicate history, edits and empty states. A list alone works as the fallback. Remembering the last visited chain would let a widget tap unexpectedly change the next launch.

**Cost boundary** One optional setting, validation during launch and restore, and two menu actions. If the foundation spike requires separate state or duplicated screens, keep list launch only and document the reason. Binary size and startup latency have not been measured.

## Reading progress

**Decision** Keep seven aligned dates with a textual summary. Use a dated list for precise edits. A month grid alone would crowd day targets on narrow screens. See [source review](study.md) for Android accessibility and widget guidance.
