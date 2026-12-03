# Drops: the r61 research, the r63 takeaways and the r67 port plan

Every source line the fold did not keep in `design/specs/` or hand over in `research-and-port-chords.md`, one line per
line or block: source file (as it stood at git `f7e9ef0b9`, under `.scratch/r61/plan/`, `.scratch/r63/plan/` or
`.scratch/r67/plan/`), line range, the brief's reason class, the evidence. (a) a duplicate of text kept elsewhere,
the feedback log included, as the brief rules a finding that became a ruling; (b) a ruling a later ruling replaced;
(c) history of a design a kept ruling replaced; (d) a status or plan line for work verifiably done.
`research-and-port-check.py` reads this list.

## editor-voice-2.md

- `editor-voice-2.md`:9 · (c) · the "Today" heading over the state before F8 and F9, which the kept "Will build" and its "Built (2026-11-17)" lines replaced (`design/specs/score-editor.md`, F8 · Voice 2 on a staff)
- `editor-voice-2.md`:11-17 · (c) · the editor before F8 and F9 (no voice, no cross-staff); replaced by the kept Built lines and the code: `src/features/score-editor/model/draft.ts:81,83` (`voice?: 2`, `cross?: true`), commits 319ab2b83 (F8) and fae9b19f3 (F9); the log's "Loop round 61, Voice 2" and "cross-staff" (feedback-log.md:113-114)
- `editor-voice-2.md`:55-57 · (d) · the order of work, done: 319ab2b83 "F8: Voice 2 on the piano staves", fae9b19f3 "F9: cross-staff notes on the piano"; canvas `design/canvas/editor.py` draws Voice 2 and "Crossed to the lower staff"
