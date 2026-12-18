# Our own engraver, or Verovio (facts for the owner's question, 2026-12-18)

The owner, 2026-12-18: "Why don't we write our own engraver? What does this Verovio engraver consist of, and what
features does it have? Why don't we build this from scratch ourselves? How much code does it require? Also, the
Dorico's engraver … we could just rewrite it from the facts it has."

## Facts found

**Verovio** (`rism-digital/verovio`, LGPL-3.0, GitHub API 2026-12-18; our copy is 6.4.1, `node_modules/verovio`):

- 11.4 MB of C++ in the repository. Line counts below are estimated as bytes ÷ 32 over `.cpp`/`.h` files from the
  repository tree (`gh api …/git/trees/develop?recursive=1`), so treat them as ±20%.
- Core engraver (`src/*.cpp` and `include/vrv`, without importers, exporters and editor toolkits): **~130,000 lines
  in 512 files**. Of it: drawing (`view*`) ~14,700; collision adjusting (`adjust*`) ~8,700; spacing and alignment
  ~6,000; beams ~4,900; slurs and ties ~4,800; calculation passes (`calc*`) ~4,100; line and page breaking
  (`castoff`, `justify`) ~1,600; fonts, glyphs, SVG ~7,700. The rest is the MEI object model (one class per MEI
  element) and its passes.
- Importers and exporters ~87,000 lines (Humdrum alone ~34,000 plus a ~137,000-line Humdrum library; MEI ~10,000;
  MusicXML in ~7,700, out ~4,600; ABC, PAE, MIDI), plus vendored libraries (JSON, brotli, zip, pugixml, harfbuzz,
  midifile, libmei ~52,000).
- It covers far more than we use: mensural and neume notation, tablature, critical apparatus, figured bass, Humdrum.
- Shipped to the app as a 7.4 MB WebAssembly module (`verovio-module.mjs`).

**What we already own on top of it**: `shared/lib/notation/mei.ts` (1,260 lines) writes MEI;
`shared/ui/score/**` (3,599 lines) redraws heads, marks, lines, syllables, beams Verovio ignores, the selection, drags
and caret over Verovio's SVG (`piano-data/archive/specs/libraries-from-research.md`).

**Dorico's engraver, recovered** (`research/dorico/score-editing/ENGINE_ALGORITHMS.md`, 282 lines, and
`ENGINE_FROM_BINARY.md`): note spacing (√-duration ideal widths, minimums, justification), casting off (greedy fill,
last-system balancing), vertical spacing (gaps, skylines, frame filling, vertical justification thresholds), beams
(thickness, gaps, slant limits), stems (lengths), slurs and ties (heights, thicknesses), mark placement order and
distances; and a module plan for a TypeScript engraver: spacing, casting-off, justify, vertical, stems, beams,
curves, placement (§ Modules). **Not recovered**: the slur routing search, tie shape fitting, the beam slant search,
vertical justification's distribution, weighted horizontal justification (§8).

## Suggestions

- An engraver of our own for what the app prints (common Western notation: piano, voices and choir, lead sheets and
  chord symbols, lyrics, the marks the editor offers), in TypeScript, on Dorico's recovered rules and the eight
  modules above, drawing SMuFL glyphs (Bravura, already shipped) to SVG. **Estimate, not measured: 25,000–40,000
  lines**, months of work, since it needs only a fraction of Verovio's scope but must reach its quality on beams,
  slurs, collisions and lyrics.
- Built beside Verovio, switched over only when it engraves the choir corpus (318 scores) and our pieces at least as
  well, compared page by page; Verovio stays until then, so no feature waits.
- Gains: every Dorico option and per-item override native; text and marks freely placed by design; re-layout of one
  system instead of the whole score (speed); no 7.4 MB WebAssembly; no LGPL obligations.
