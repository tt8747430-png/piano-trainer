import { fullLayout, staffGapOf, staffScale, type LayoutFormat } from '@/entities/piece'
import {
  measureWidths,
  systemLead,
  type NotationLayout,
  type Score,
  type StaffId,
  type StaffLabels,
  type SystemRoom,
} from '@piano/music/notation'
import { PRINT_SCALE } from '@piano/ui/lib'
import {
  capoRoom,
  DIAGRAM_ROOM,
  DIAGRAM_WIDTH,
  labelScale,
  SPACE_PX,
  type AddedToRow,
} from '@piano/ui/score'

export interface AroundChords {
  readonly diagrams: boolean
  readonly inRow: AddedToRow
  readonly gap: number
  readonly leastChord: number
}

export const pageScale = (layout: LayoutFormat | undefined): number =>
  PRINT_SCALE * staffScale(layout)

export function aroundChords(
  layout: LayoutFormat | undefined,
  {
    chordSymbols,
    staves,
    onPages = true,
  }: { readonly chordSymbols: boolean; readonly staves: number; readonly onPages?: boolean },
): AroundChords {
  const { chordDiagrams, chordPlace, capo, capoPlace } = fullLayout(layout)
  const diagrams =
    chordSymbols && onPages && (chordDiagrams === 'above' || chordDiagrams === 'both')
  const line = chordSymbols && capo > 0 && capoPlace !== 'only'
  const inRow = chordPlace === 'above' || staves < 2
  const between = (diagrams ? DIAGRAM_ROOM : 0) + (line ? capoRoom(labelScale(1, onPages)) : 0)
  return {
    diagrams,
    inRow: { diagrams: diagrams && inRow, capo: line && inRow },
    gap: staffGapOf(layout, chordSymbols) + (inRow ? 0 : between / (SPACE_PX * pageScale(layout))),
    leastChord: diagrams ? DIAGRAM_WIDTH : 0,
  }
}

export interface MeasuredBy {
  readonly staves: readonly StaffId[]
  readonly width: number
  readonly scale: number
  readonly chordSymbols: boolean
  readonly labels: StaffLabels
  readonly spreads: readonly number[] | undefined
  readonly leastChord: number
}

export interface MeasuredBars extends Pick<SystemRoom, 'room'> {
  readonly widths: readonly number[]
  readonly leads: readonly number[]
}

export function systemRoom(
  score: Score,
  { staves, width, scale, chordSymbols, labels, spreads, leastChord }: MeasuredBy,
): MeasuredBars {
  const shown = { ...score, staves }
  const lead = systemLead(shown)
  return {
    room: width / scale - lead,
    widths: measureWidths(shown, scale, chordSymbols, labels, spreads, leastChord),
    leads: score.measures.map((measure) => systemLead(shown, measure) - lead),
  }
}

export const printsChords = (score: Score, laidOut: NotationLayout | undefined): boolean =>
  score.plain !== true && laidOut?.chords !== false

export function listsChords(layout: LayoutFormat | undefined, chordSymbols: boolean): boolean {
  const { chordDiagrams } = fullLayout(layout)
  return chordSymbols && (chordDiagrams === 'list' || chordDiagrams === 'both')
}
