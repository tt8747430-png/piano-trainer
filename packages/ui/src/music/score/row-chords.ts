import { chordLabels, chordLabelWidth } from '../../lib/chord-label'
import {
  lookedSymbol,
  printedSymbol,
  type CapoChord,
  type ChordLook,
  type Tick,
} from '@piano/music'
import { xAtTick, type ScoreLayout } from './layout'

export const CHORD_PX = 16

export interface RowChord {
  readonly startTick: Tick
  readonly symbol: string
  readonly look?: ChordLook
  readonly detail?: string
  readonly capo?: CapoChord
}

export interface PrintedChord extends RowChord {
  readonly x: number
  readonly size: number
  readonly width: number
}

export function rowChords(
  layout: Pick<ScoreLayout, 'measures' | 'onsets' | 'width'>,
  chords: readonly RowChord[],
  size: number,
  hiddenShown = false,
): PrintedChord[] {
  const [first] = layout.measures
  const last = layout.measures.at(-1)
  const end = last ? last.x + last.width : layout.width
  const shown = chords.flatMap((chord) =>
    first &&
    last &&
    (hiddenShown || chord.look !== 'hidden') &&
    chord.startTick >= first.startTick &&
    chord.startTick < last.startTick + last.ticks
      ? [{ ...chord, symbol: printedSymbol(chord.symbol), x: xAtTick(layout, chord.startTick) }]
      : [],
  )
  const written = ({ symbol, look, detail, capo }: RowChord) => {
    const longest =
      capo && (capo.place === 'only' || capo.symbol.length > symbol.length) ? capo.symbol : symbol
    const shown = lookedSymbol(longest, look)
    return detail ? `${shown} ${detail}` : shown
  }
  const placed = chordLabels(
    shown.map((chord) => ({ x: chord.x, symbol: written(chord) })),
    end,
    CHORD_PX * size,
  )
  return shown.map((chord, at) => {
    const label = placed[at] ?? { x: chord.x, size: CHORD_PX * size }
    return { ...chord, ...label, width: chordLabelWidth(written(chord), label.size) }
  })
}
