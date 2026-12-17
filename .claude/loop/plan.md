# The loop's plan

The loop's state, read from this file and never from a summary. How it runs (asks first, one item a step, commit,
never stop) is the `work-loop` skill; finished items move to `done.md`. The history before 2026-12-17 is in
`piano-data/archive/claude-loop-2026-12-17/`, kept for the record and never read as instructions.

## Now

- Loop: stopped
- Area: `content`
- Item: The full Dorico song (O, noapte preasfințită SATB)
- Reached: Stopped on the owner's word: song picked, imports whole (2 of 2); not yet imported in the app or published

## The owner's asks, verbatim (open)

- [ ] (owner, 2026-12-17, sixth; local session) "disable this risky command lock" (the owner's own setting: auto mode's check is changed only through /permissions allow rules or /config; Claude may not change its own safety settings)

- [x] (owner, 2026-12-17, ninth; local session) "reveert my changes to revert" (example-data and backups restored from git), then "put hte backup in teh archive as it needs" (piano-data: backups/database/* moved to archive/backups/database/)

- [ ] (owner, 2026-12-17; cloud session 01BrtnH1) "PROGRESSION_STYLES, STYLE_FAMILIES but what if i add new progression styles or new shelf groups?" then "continue" (answering: add the group kind after the figures?) After the figures: a `group` kind (id, of, name en/ru, order, shelf) for progression styles, style families, exercise shelves and groups, and figure groups; adding one is a row, not code.

- [ ] (owner, 2026-12-17; cloud session 01BrtnH1) "finish this and records what you still left into the loop plan and check that the restsructrue doesnt have anything left from our session"

- [ ] (owner, 2026-12-17, ~18:48; cloud session zfn4BTmw, carried 2026-12-17) two PDFs of "Дремлют в поле пастухи" (a piano solo, and voices S.A. with piano): "makes me this as proper format but in the app i want to import them as one song with two version". The versions feature is built (1be012bf7); the two scores were never committed: transcribe both, add the song with its two versions. Parked 2026-12-17: the two PDFs were uploads to the cloud session only and are not on this computer; waits for the owner to send them again.

- [ ] (owner, 2026-12-16, eighteenth to twenty-second; cloud session MabVU7, carried 2026-12-17 from piano-data/archive/claude-loop-2026-12-17) "now i want you to extract all the strings from the code…" (checked 2026-12-17: done; `i18next/no-literal-string` and the text-prop rules in eslint.config.js forbid literal words on screen, lint passes; only the dev-only Explore samples and the author-facing source-parser messages are English); lessons and courses "like the babel mo and po files" (A6 in [consolidation-left]); "i want a full dorico song with all its features and also including the separate chour voices…" (checked 2026-12-17: the features are built on main — Players panel, condensing, a part beside the score, custom layouts — and a built-in piece record holds `players`, `groups` and `layouts` (piece-schema.ts), but no built-in piece uses them yet. Path: import an SATB score (all 115 mixed-choir songs are done in MuseScore with a part per voice and words), give it players and a two-staff condensed and a four-staff layout, and publish it as a `piece` row (`pieceRecordBody`), backed up first). Each to be checked against the code and reopened or ticked.

- [ ] (owner, 2026-12-12; cloud session zfn4BTmw, carried 2026-12-17) "give also the o noapte sfanta": only the alto file was sent; the full SATB "O, noapte preasfințită" is still to give. Checked 2026-12-17: both are in piano-data, `choir/musescore/Cântări corul mixt/Colinde/`: "O, noapte preasfințită (SATB).mscz/.mxl" (full, four voices) and "O noapte sfanta, binecuvantata - alt.mscz" (alto only, with its PDF); which one the owner meant is still unanswered.

- [x] (owner, 2026-12-17, twelfth; local session) on which branches remain: "main + develop" (cleanup_branch, fully merged into main, deleted on GitHub and locally)

- [ ] (owner, 2026-12-17, thirteenth; local session) "stop ofr now and give all the list of tasks"

## Queue (open)

- [ ] [consolidation-left] What the consolidation plan (piano-data/archive/specs/consolidation.md, archived by the restructure) still leaves, measured 2026-12-17 (cloud session 01BrtnH1), about 45% done overall:
  - A8: the figures as a `figure` kind (done 2026-12-17, 72 rows); then the `group` kind (progression styles, style families, exercise shelves and groups, figure groups), so a new style or shelf is a row, not code.
  - A6: lessons and courses as Markdown sources with a catalog per language (gettext .po style, the owner's 2026-12-16 twenty-first ask), Markdoc prose in text fields and `document` (B2).
  - C (kit): C3 `Sheet`, `confirm()` and `Menu` (measured, not built); then `Button` and `Field`; then the rest.
  - A1: progressions and chord sheets into `PieceMusic`; the compact notation only for input; then `score-view`, `player`, `edit-score`, `playback` (B2, B3).
  - A2: one model each for built-in and own, `own-lessons` folded in; then the item and edit routes (B1).
  - A3, A5: `Collection` and `ItemRef`; then `collection`, `manage-items`, `share`.
  - D leftovers that change what is seen (through the canvas): the four radii, three elevation levels, the off-scale sizes, the `leading-[…]` values, the hairline colour, breakpoints and icon sizes, local z values, the lint rule.
  - The archived spec's Order step 3 still names the recording, band styles and order lists as left; all three are done (done.md).
  - The restructure (cleanup_branch) waits for this session to finish before it merges into main and makes `develop`; this session's branch claude/brave-brahmagupta-3wiu54 is fully in main and may be deleted.
- [ ] [import] MIDI meter changes (2026-12-17): the MIDI import times every bar on the first meter's beat, so a change between simple and compound time (bog-est-lyubov: a 3/8 pickup into 3/4), a meter the app lacks (21/16 in sprosi-samaryanku; 7/2 in v-minutu-zhizni) or a 10/8 bar is left out. Build: each bar on its own beat, as `musicxml/read.ts` does (`quarterIn`), through `takeOf`'s quantising; a short first bar is a pickup
