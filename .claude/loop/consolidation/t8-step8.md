# T8 step 8: flows (movements), saved shape (written 2026-12-19, before code)

Merge into `t8-plan.md` after step 7 lands. The agent for step 7 edits `t8-plan.md`, so this lives here until then.

## How Dorico does it (research/dorico/data-model/DATA_MODEL.md §4; options/LAYOUT_OPTIONS.md)

- A project holds flows. A flow is "a complete section of music for a number of instruments", with its own time
  signatures, key signatures, tempo, bar numbering and notation options (`flow.notationOptions`).
- `flowInfo` holds per-flow title and credits, used by `{@flowTitle@}` in flow headings.
- `flowPlayers[]` says which players take part. Players, instruments, layouts and the library stay at the project
  level.
- Layout options decide how flows are presented:
  - `flowBreakBehaviour`: `kStartNewPageForFlows` in scores and parts, `kNoFlowBreaks` in custom layouts.
  - `flowHeadingBehaviour`: `kAlwaysInsertHeadings`.
  - `firstPageBehaviour`: `kUseFirstPageForFirstFlowOnly`.
  - `flowFirstSystemIndent`.
  - `suppress…AboveFlowHeadings`.
- Bar numbers restart in each flow.

## Our word

"Movement" in English and «часть» in Russian, per the glossaries. The code name is `Flow`, as in Dorico's model; the
screens say Movement.

## End shape

Today a song body (`ChartPiece` / `PieceMusic`) is one piece of music plus its cast and presentation.

- **Song level** (one per song): `players`, `groups`, `layouts`, `styles`, credits and title, `recording`,
  `lyricsOn` and `words` placement defaults.
- **Flow level** (one per movement): `key`, `meter`, `timeSymbol`, `grouping`, the tempo fields, `pattern`, `lines`
  (bars with their marks and harmonies), `staves` notes and spans, `hands`, `ossia`, `handSpans`, `ossiaSpans`,
  `lyrics`, `pedal`, `header`, and `notation` (per-flow notation options, as Dorico's).

```ts
interface Flow {
  readonly id: string // 'f1', 'f2'…
  readonly title?: string // {@flowTitle@}
  readonly players?: readonly PlayerId[] // omitted = every player (playerAcquisitionPolicy 1,1)
  readonly music: FlowMusic // the flow-level fields above
}
// song body: { …song-level fields, flows: readonly Flow[] } — at least one flow
```

- **Layouts** gain `flows?: readonly string[]` (omitted means every flow), plus `flowBreak?: 'page' | 'none'`
  (default: page for score and part layouts, none for custom layouts) and `flowHeading?: boolean` (default on).
- **Page templates** (step 6) gain a "Flow heading" frame set using `{@flowTitle@}`. The First template serves the
  first flow only.

## Behaviour

- **Engraving:** each flow is engraved on its own, with bar numbers restarting. The flows are then joined with a
  page break or a heading, per the layout.
- **Player:** a song with several movements gets a Movement picker. Practice, loops and progress count per
  movement, so `chosen flow` joins the player's search params.
- **Editor:** a Movements list (add, rename, delete, reorder), and the caret works inside one flow at a time.
  "New movement" replaces today's bar mark of that name, which only starts a new section inside one flow.
- **Import:** a MusicXML `<work>/<movement-title>` per file. A multi-movement opus (MusicXML opus or several files)
  becomes flows.
- **Export:** MusicXML writes one file per flow, or the opus. MIDI writes one track set per flow, in order.

## Step (pt-pieces +1, pt-history +1)

- Today's body moves into `flows: [{ id: 'f1', music }]`, with the song-level fields lifted out.
- The `movement` bar mark splits a song into flows at that bar. Each flow takes the bar's title, and the bars after
  it restart their numbering.
- A schemas migration, and a content migration only if a catalog song carries a `movement` mark.
- The step runs wherever the earlier steps run: `sharedMusicInBars`, versions inside songs, `newLayout`.
- Proof: catalog MEI identical for every song without a movement mark.
