import { useMemo } from 'react'
import { BUILT_IN_PATTERNS } from '@/entities/pattern'
import { usePieceHeadings, type Piece } from '@/entities/piece'
import { arrangePiece, ownChoice } from '@/features/playback'
import { sectionLessons } from './section-lessons'

export function useSongLessons(piece: Piece) {
  const performance = useMemo(
    () => arrangePiece(piece, ownChoice(piece), BUILT_IN_PATTERNS, { unfold: true }),
    [piece],
  )
  const headings = usePieceHeadings(piece)
  const count = headings.length
  const sections = useMemo(
    () =>
      Array.from({ length: count }, (_, section) => sectionLessons(performance, piece.id, section)),
    [performance, piece.id, count],
  )
  return { performance, headings, sections }
}
