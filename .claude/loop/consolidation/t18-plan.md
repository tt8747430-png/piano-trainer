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

- Playing no longer redraws the score: 1,245 draws in 8 s to 0 (ea49067a0).
- Engraved systems are cached by their MEI; every engrave runs in the worker.
- Checked 2026-12-24 in Chrome, development build, "wonderful" (96 bars): a tap on a note while playing jumps there
  within 30 ms (phone and laptop); typing a note and undoing it each redraw one system (main thread about 250 ms).
