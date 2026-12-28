import type { SheetLayout } from '@piano/ui/lib'
import { useMemo } from 'react'
import { catalogPatterns } from '@/entities/pattern'
import {
  arrangePiece,
  ownChoice,
  useSaidHeader,
  useSheetHeadings,
  useStaffNames,
  type ChartPiece,
  type SharedSong,
} from '@/entities/piece'
import type { SheetViewChoice } from './PlayableScore'
import { useLaidOut } from './use-laid-out'

const viewIn = (layout: SheetLayout): SheetViewChoice => ({
  layout,
  chordSymbols: true,
  lyrics: true,
  hidden: [],
})

export const LINES_VIEW = viewIn('lines')
export const PAGE_VIEW = viewIn('page')

const NO_STAVES: NonNullable<ChartPiece['staves']> = []

export function useSongSheet({ title, music }: SharedSong, firstBars?: number) {
  const piece = useMemo(
    (): ChartPiece => ({ id: 'preview', kind: 'song', ...music, title }),
    [title, music],
  )
  const performance = useMemo(
    () =>
      arrangePiece(
        piece,
        { ...ownChoice(piece), tune: true },
        catalogPatterns,
        firstBars === undefined ? {} : { firstBars },
      ),
    [piece, firstBars],
  )
  const { format, laidOut } = useLaidOut(piece, 'score')
  const sheet = {
    title,
    credits: useSaidHeader(piece.header),
    layout: format,
    laidOut,
    piano: !piece.leadSheet,
    staffNames: useStaffNames(piece.staves ?? NO_STAVES),
    performance,
    headings: useSheetHeadings(piece),
  }
  return { piece, sheet }
}
