import type { Tick } from '@piano/music'
import type { BeatMark } from '@piano/music/notation'
import type { Layer, NoteLayer } from '@/entities/piece'
import { caretLine, type MarkBox, type ScoreLayout, type ScoreMark } from '@piano/ui/score'
import { chordRow, chosenBand, type NameRow } from './chosen-band'
import { staffOfLayer, stavesSpan } from './system-music'

export function caretBox(
  layout: ScoreLayout,
  {
    staves,
    tick,
    row,
  }: { readonly staves: readonly NoteLayer[]; readonly tick: Tick; readonly row: NameRow },
): MarkBox {
  const boxes = staves.flatMap((layer) => staffOfLayer(layout.staves, layer) ?? [])
  return caretLine(
    layout,
    tick,
    boxes.map(({ staff }) => staff),
    stavesSpan(boxes) ?? chordRow(layout, row),
  )
}

export function editorMarks(
  layout: ScoreLayout,
  {
    start,
    layer,
    row,
    beats,
    selection,
    caret,
    caretStaves,
    stop,
  }: {
    readonly start: Tick
    readonly layer: Layer
    readonly row: NameRow
    readonly beats: readonly BeatMark[]
    readonly selection: {
      readonly from: Tick
      readonly to: Tick
      readonly staves?: readonly Layer[]
    } | null
    readonly caret: Tick | null
    readonly caretStaves: readonly NoteLayer[]
    readonly stop: Tick | null
  },
): ScoreMark[] {
  const chosen = chosenBand(layout, start, selection, {
    row,
    staff: stavesSpan(
      (selection?.staves ?? [layer]).flatMap((each) => staffOfLayer(layout.staves, each) ?? []),
    ),
    beats,
  })
  const every = { top: layout.staffTop, bottom: layout.staffBottom }
  return [
    ...(stop === null ? [] : [{ kind: 'stop', box: caretLine(layout, stop, [], every) } as const]),
    ...(chosen ? [{ kind: 'chosen', box: chosen } as const] : []),
    ...(caret === null
      ? []
      : [
          {
            kind: 'caret',
            box: caretBox(layout, { staves: caretStaves, tick: caret, row }),
          } as const,
        ]),
  ]
}
