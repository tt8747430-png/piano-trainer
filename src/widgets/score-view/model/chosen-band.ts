import type { Tick } from '@/shared/lib/music'
import { snapRange, type BeatMark, type StaffId } from '@/shared/lib/notation'
import {
  beatsBand,
  MARK,
  spaceOf,
  type BandBox,
  type ScoreLayout,
  type Span,
} from '@/shared/ui/score'

type Laid = Pick<ScoreLayout, 'measures' | 'onsets' | 'staves' | 'heads' | 'rests' | 'signs'>

export function chosenBand(
  layout: Laid,
  systemStart: Tick,
  selection: { readonly from: Tick; readonly to: Tick } | null,
  {
    row = 0,
    staff,
    beats = [],
  }: {
    row?: number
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

export function chordRow(layout: Pick<ScoreLayout, 'staves'>, row: number): Span {
  const reach = MARK.reach * spaceOf(layout)
  return { top: -row + reach, bottom: -reach }
}
