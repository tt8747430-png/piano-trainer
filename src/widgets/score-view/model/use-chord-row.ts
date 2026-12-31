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
  DIAGRAM_ROOM,
  rowChords,
  spaceOf,
  staffGapMiddle,
  useChordLift,
  useScoreLook,
  type PrintedChord,
  type ScoreLayout,
} from '@piano/ui/score'
import type { DiagramsShown } from './chord-diagrams'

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
    diagrams,
  }: { readonly room: number; readonly labelSize: number; readonly diagrams: DiagramsShown },
): ChordRow | null {
  const { moves, chordPlace, hiddenMarks } = useScoreLook()
  const scale = useTextScale('chords')
  const room = diagrams.inRow ? whole - DIAGRAM_ROOM : whole
  const between = diagrams.above && !diagrams.inRow ? DIAGRAM_ROOM / 2 : 0
  const middle = chordPlace === 'between' ? staffGapMiddle(layout) : null
  const lift = useChordLift(layout, { row: room, size: labelSize, labelled: true })
  const rowLift = ((moveOf(moves, CHORD_ROW_REF, ROW)?.y ?? 0) * spaceOf(layout)) / 2
  if (!chords) return null
  return {
    room,
    printed: rowChords(layout, chords, labelSize * scale, hiddenMarks === 'shown'),
    topOf: (size) => (middle === null ? -lift(size) - size : middle + between - size / 2) - rowLift,
    movedBy: (at) => moveOf(moves, chordRef(at), SYMBOL) ?? NO_OFFSET,
  }
}
