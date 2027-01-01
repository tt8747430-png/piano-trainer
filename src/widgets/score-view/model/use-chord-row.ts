import { useTextScale } from '@piano/ui/music'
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
  capoLine,
  capoRoom,
  DIAGRAM_ROOM,
  rowChords,
  spaceOf,
  staffGapMiddle,
  useChordLift,
  useScoreLook,
  type PrintedChord,
  type ScoreLayout,
} from '@piano/ui/score'
import type { AroundChords } from './sheet-measures'

export interface ChordRow {
  readonly room: number
  readonly printed: readonly PrintedChord[]
  readonly topOf: (size: number) => number
  readonly movedBy: (at: Tick) => Offset
}

export function useChordRow(
  layout: ScoreLayout,
  chords: TimedMusic['chords'] | null,
  {
    room: whole,
    labelSize,
    around: { diagrams, inRow },
  }: { readonly room: number; readonly labelSize: number; readonly around: AroundChords },
): ChordRow | null {
  const { moves, chordPlace, hiddenMarks, capo } = useScoreLook()
  const scale = useTextScale('chords')
  const room = whole - (inRow.diagrams ? DIAGRAM_ROOM : 0) - (inRow.capo ? capoRoom(labelSize) : 0)
  const between = diagrams && !inRow.diagrams ? DIAGRAM_ROOM / 2 : 0
  const over = (size: number) => (capo?.place === 'above' ? capoLine(size) : 0)
  const under = (size: number) => (capo?.place === 'below' ? capoLine(size) : 0)
  const middle = chordPlace === 'between' ? staffGapMiddle(layout) : null
  const lift = useChordLift(layout, { row: room, size: labelSize, labelled: true })
  const rowLift = ((moveOf(moves, CHORD_ROW_REF, ROW)?.y ?? 0) * spaceOf(layout)) / 2
  if (!chords) return null
  return {
    room,
    printed: rowChords(layout, chords, labelSize * scale, hiddenMarks === 'shown'),
    topOf: (size) =>
      (middle === null
        ? -lift(size) - size - under(size)
        : middle + between + (over(size) - under(size) - size) / 2) - rowLift,
    movedBy: (at) => moveOf(moves, chordRef(at), SYMBOL) ?? NO_OFFSET,
  }
}
