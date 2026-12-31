import { fullLayout, type LayoutFormat } from '@/entities/piece'
import { DIAGRAM_ROOM, DIAGRAM_WIDTH, SPACE_PX } from '@piano/ui/score'

export interface DiagramsShown {
  readonly above: boolean
  readonly inRow: boolean
  readonly gap: number
  readonly leastChord: number
}

const NONE: DiagramsShown = { above: false, inRow: false, gap: 0, leastChord: 0 }
const IN_ROW: DiagramsShown = { above: true, inRow: true, gap: 0, leastChord: DIAGRAM_WIDTH }

export function diagramsShown(
  layout: LayoutFormat | undefined,
  scale: number,
  { chordSymbols, staves }: { readonly chordSymbols: boolean; readonly staves: number },
): DiagramsShown {
  const { chordDiagrams, chordPlace } = fullLayout(layout)
  if (!chordSymbols || (chordDiagrams !== 'above' && chordDiagrams !== 'both')) return NONE
  return chordPlace === 'above' || staves < 2
    ? IN_ROW
    : { ...IN_ROW, inRow: false, gap: DIAGRAM_ROOM / (SPACE_PX * scale) }
}

export function listsChords(layout: LayoutFormat | undefined, chordSymbols: boolean): boolean {
  const { chordDiagrams } = fullLayout(layout)
  return chordSymbols && (chordDiagrams === 'list' || chordDiagrams === 'both')
}
