import type { SheetField } from '@/features/edit-score'
import type { Midi, Tick } from '@piano/music'
import type { StaffId } from '@piano/music/notation'
import { spaceOf, type ScoreLayout } from '@piano/ui/score'
import {
  chordFieldBox,
  fingeringFieldBox,
  lyricsFieldBox,
  type FieldBox,
} from '../model/field-place'
import type { FieldGestures } from '../model/sheet-gestures'
import type { ChordRow } from '../model/use-chord-row'

function chordBox(
  layout: ScoreLayout,
  { printed, room, topOf, movedBy }: ChordRow,
  at: Tick,
  start: Tick,
): FieldBox {
  const there = printed.find((chord) => chord.startTick === at)
  const size = there?.size ?? printed[0]?.size ?? room / 2
  const box = chordFieldBox(layout, printed, at, room)
  const half = spaceOf(layout) / 2
  const own = movedBy(start + at)
  return {
    left: box.left + own.x * half,
    top: topOf(size) - own.y * half,
    width: box.width,
    height: size,
  }
}

export function FieldAnchor({
  onAnchor,
  layout,
  start,
  field,
  at,
  chordNote,
  over,
}: {
  onAnchor: FieldGestures['onAnchor']
  layout: ScoreLayout
  start: Tick
  field: SheetField
  at: Tick
  chordNote: Midi | null
  over: ChordRow | StaffId
}) {
  const box =
    typeof over !== 'string'
      ? chordBox(layout, over, at, start)
      : field.kind === 'lyrics'
        ? lyricsFieldBox(layout, over, at, field.verse)
        : fingeringFieldBox(layout, over, at, chordNote ?? undefined)
  return (
    <div
      ref={onAnchor}
      aria-hidden
      data-slot="field-anchor"
      className="pointer-events-none absolute"
      style={{ ...box }}
    />
  )
}
