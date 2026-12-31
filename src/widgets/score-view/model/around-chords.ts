import { fullLayout, type LayoutFormat } from '@/entities/piece'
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

export function aroundChords(
  layout: LayoutFormat | undefined,
  scale: number,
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
    gap: inRow ? 0 : between / (SPACE_PX * scale),
    leastChord: diagrams ? DIAGRAM_WIDTH : 0,
  }
}

export function listsChords(layout: LayoutFormat | undefined, chordSymbols: boolean): boolean {
  const { chordDiagrams } = fullLayout(layout)
  return chordSymbols && (chordDiagrams === 'list' || chordDiagrams === 'both')
}
