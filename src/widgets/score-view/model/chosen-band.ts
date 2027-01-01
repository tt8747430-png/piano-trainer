import type { Tick } from '@piano/music'
import { snapRange, type BeatMark, type StaffId } from '@piano/music/notation'
import {
  beatsBand,
  chordNamesTop,
  MARK,
  spaceOf,
  type BandBox,
  type ScoreLayout,
  type Span,
} from '@piano/ui/score'

type Laid = Pick<ScoreLayout, 'measures' | 'onsets' | 'staves' | 'heads' | 'rests' | 'signs'>

export interface NameRow {
  readonly height: number
  readonly size: number
}

const NO_ROW: NameRow = { height: 0, size: 1 }

export function chosenBand(
  layout: Laid,
  systemStart: Tick,
  selection: { readonly from: Tick; readonly to: Tick } | null,
  {
    row = NO_ROW,
    staff,
    beats = [],
  }: {
    row?: NameRow
    staff?: (Span & { readonly staff: StaffId }) | undefined
    beats?: readonly BeatMark[]
  } = {},
): BandBox | null {
  if (!selection) return null
  const { from, to } = snapRange(
    { from: selection.from - systemStart, to: selection.to - systemStart },
    beats,
  )
  return beatsBand(layout, from, to, staff ?? chordRow(layout, row))
}

export function chordRow(layout: Pick<ScoreLayout, 'staves'>, { height, size }: NameRow): Span {
  const reach = MARK.reach * spaceOf(layout)
  return { top: reach - Math.min(height, chordNamesTop(layout, size) + reach), bottom: -reach }
}
