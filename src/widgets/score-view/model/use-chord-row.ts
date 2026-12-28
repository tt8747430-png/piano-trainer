import { useTextScale } from '@piano/ui/music'
import { use } from 'react'
import { NO_OFFSET, type Offset, type Tick } from '@piano/music'
import {
  CHORD_ROW_REF,
  chordRef,
  moveOf,
  ROW,
  SYMBOL,
  type TimedMusic,
} from '@piano/music/notation'
import {
  ChordsBetween,
  HiddenMarksShown,
  MovesShown,
  rowChords,
  spaceOf,
  staffGapMiddle,
  useChordLift,
  type PrintedChord,
  type ScoreLayout,
} from '@piano/ui/score'

export interface ChordRow {
  readonly room: number
  readonly printed: readonly PrintedChord[]
  readonly topOf: (size: number) => number
  readonly movedBy: (at: Tick) => Offset
}

export function useChordRow(
  layout: ScoreLayout,
  chords: TimedMusic['chords'] | null,
  { room, labelSize }: { readonly room: number; readonly labelSize: number },
): ChordRow | null {
  const moves = use(MovesShown)
  const hiddenShown = use(HiddenMarksShown)
  const scale = useTextScale('chords')
  const middle = use(ChordsBetween) ? staffGapMiddle(layout) : null
  const lift = useChordLift(layout, { row: room, size: labelSize, labelled: true })
  const rowLift = ((moveOf(moves, CHORD_ROW_REF, ROW)?.y ?? 0) * spaceOf(layout)) / 2
  if (!chords) return null
  return {
    room,
    printed: rowChords(layout, chords, labelSize * scale, hiddenShown),
    topOf: (size) => (middle === null ? -lift(size) - size : middle - size / 2) - rowLift,
    movedBy: (at) => moveOf(moves, chordRef(at), SYMBOL) ?? NO_OFFSET,
  }
}
