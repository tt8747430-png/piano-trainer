# T18 — Engraver speed

Source: tasks.md T18 ("measure, then a worker, re-engraving only the systems that changed, caching; the score's lag
while playing, and clicking a played note while it plays").

## Measured (2026-12-20, Node, unit project, Verovio 6.4)

"wonderful" (96 bars, one piano staff pair), whole song at width 1200, scale 40:

| Stage | ms |
| --- | --- |
| readDraft | 5 |
| notate | 51 |
| scoreToMei | 10 |
| Verovio engrave | 542 |

Verovio is about 90% of the time; our own pipeline is about 65 ms. So the gains are: engrave less (only the systems an
edit touched; the editor already draws each system as its own line, so check that an edit re-engraves only its own
line and its neighbours when bars move between systems), engrave off the main thread (a worker exists:
`shared/ui/score/verovio/verovio.worker.ts`; check every path uses it), and cache engraved systems by their MEI text.

## Done

- The playhead moves with `translate` and no longer searches the score each frame (2026-12-20).

## Next

1. In the browser (phone and laptop), profile: typing a note in a long song; playing a long song (playhead frames);
   clicking a note while it plays. Note what re-engraves and how long each frame takes.
2. Done 2026-12-20: cache: key engraved SVG by the system's MEI string (LRU), so undo/redo and scrolling back cost nothing.
3. Done: every engrave call goes through `engine.engrave`, which posts to the worker (tests run it in place).
4. Re-measure the same three actions; record before/after here.
