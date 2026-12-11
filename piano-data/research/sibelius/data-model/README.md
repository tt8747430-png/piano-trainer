# Sibelius 26.8: data model

The object model of Avid Sibelius 26.8.0.12116, recovered statically from the bundled **ManuScript Language** guide (the plug-in API) and the **Sibelius Reference** guide, plus a byte-level look at the `.sib`/`.lib` container. Sibelius was not launched.

## Files

| File | What | Size |
|---|---|---|
| [`DATA_MODEL.md`](DATA_MODEL.md) | Reference: object hierarchy, verified units (ticks, staff-space offsets, ms), pitch fields, NoteRest/BarObject/Score/Staff/Bar, tuplets, Dynamic Parts, sound IDs, constants summary, one index row + member list per class, `.sib` format notes, takeaways | 13 sections, ~440 lines |
| [`manuscript-object-model.json`](manuscript-object-model.json) | Machine-readable object model: every Object Reference section with methods (name, signature, page, one-line gist) and variables (name, access, type hint, page, gist), plus all global constants | 58 classes, 409 methods, 540 variables, 42 constant groups |

### JSON shape
```
{ source, generatedBy, conventions, counts,
  classes: [ { name, page, kind, derivedFrom?, summary,
               methods:   [ { name, signature, page, meaning, handFixed? } ],
               variables: [ { name, access, typeHint, page, meaning, handFixed? } ] } ],
  notes:   [ non-class sections (e.g. "Deleting Multiple Objects from a Bar") ],
  globalConstants: { "<group>": { page, constants:[{name, aliases, value}] | ids:[{id, englishName}] | types:[…] } } }
```
Global constant groups include Positions and Durations (19), Text Styles (73 IDs), Line Styles (129), Clef Styles (26), Instrument Types (628 IDs with English names), Note Style Names (24), Articulations (16), Accidentals (9), Special Barlines (13), Symbols (26 common + 24 group starts), Tuplets (7), Types of Objects in a Bar (35), Page sizes (19), GuitarScaleDiagram types (27) and others.

## Exact vs inferred
- **exact**: everything cited as `ManuScript p.N` / `Reference p.N`. N is the `=== PAGE N ===` marker of the extracted text: ManuScript marker = printed page + 12. Includes 256 ticks per crotchet, positions relative to the bar, Dx/Dy in 1/32 space (+y up from the middle line), MIDI pitch + diatonic pitch (35 = middle C), the Dynamic Parts rules, and the `.sib` header bytes as observed.
- **inferred**: marked in the text. Includes the pitch↔diatonic formula, rounding of tuplet positions, "no Instrument object", spanners anchored by time not by notes, the per-part override storage, and everything about the `.sib` body (encrypted deflate) and the meaning of most header fields.
- JSON `access` is taken from "(read only)"/"(read/write)"/"(write only)" in the text. `unspecified` means the manual did not say. `typeHint` is inferred from wording (e.g. "True if" → boolean, "1/256th quarters" → ticks) and is null otherwise.
- JSON `meaning`/`summary` are **auto-condensed gists** (first clause, at most 110 chars, my wording where hand-fixed), not the manual's text.

## Method
- Parser: Node script in the session scratchpad (`sib-dm/parse-manuscript.mjs`, not in the repo). It splits by page markers, finds Object Reference headings from the table of contents, parses `l ` bullets as methods (signature with parentheses) or variables (bare identifier), re-joins wrapped signatures and IDs, and repairs PDF column swaps.
- Checked by hand: an independent count of bullet lines (397 method-like / 549 identifier-like) against parsed totals (398 / 546). The difference is explained by code-example bullets and "True if…" description bullets. Hand-fixed items carry `handFixed: true`: indexers `NoteRest[]`, `Staff[]`, `SystemStaff[]`, `Hash.ConvertToDictionary`, `Array.ConvertToSparseArray`, swapped descriptions (SparseArray Pop/Reverse, SymbolItem Index/Name/Size, Comment.UserName), `InstrumentChange.StyleId`, and 9 class summaries.
- `.sib` inspection: `xxd`, `file` and a Node script (entropy per 4 KB, zlib/raw/gzip inflate probes at every `78 xx`, ASCII/UTF-16 strings, duplicate-block check), plus a byte-pattern scan of `MacOS/Sibelius` for codec banners. No binary was copied.

## Limits
- The "Hierarchy of Objects" diagram (ManuScript p.50) is an image. The tree in DATA_MODEL.md was rebuilt from "contains / derived from / accessed from" sentences.
- Chapter 5 "Command IDs" (ManuScript p.140–177) and chapter 6 "Sibelius Connect" were not parsed. They are commands, not the data model.
- English names for text and line style IDs are only partly paired (20/73 text, 45/129 lines) because of the manual's two-column table layout. All IDs are complete.
- ManuScript exposes Sibelius's model as plug-ins see it. Internal storage (for example how part overrides or the `Voices` bit field are laid out) is not documented. The `.sib` body is encrypted and was not decoded (about 20 minutes, static only).
- Sound sets and the SoundWorld tree are covered by the sounds/playback research, not here.
