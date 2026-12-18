import { useMemo } from 'react'
import { catalogPatterns } from '@/entities/pattern'
import { usePieceHeadings, type Piece, arrangePiece, ownChoice } from '@/entities/piece'
import { sectionLessons } from './section-lessons'

export function useSongLessons(piece: Piece) {
  const performance = useMemo(
    () => arrangePiece(piece, ownChoice(piece), catalogPatterns, { unfold: true }),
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
