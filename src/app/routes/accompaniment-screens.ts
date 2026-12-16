import { METHOD_BOOKS } from '@/entities/book'
import {
  BUILT_IN_PATTERNS,
  isPatternId,
  partOfShelf,
  selectIsHidden,
  type PatternsStore,
} from '@/entities/pattern'
import { METHOD_BOOK_PIECES } from '@/entities/piece'

export function patternPlace(state: ReturnType<PatternsStore['getState']>, ref: string): string {
  if (!isPatternId(ref)) return 'mine'
  if (selectIsHidden(ref)(state)) return 'hidden'
  return partOfShelf(BUILT_IN_PATTERNS.require(ref).group)
}

export function studyPlace(pieceId: string): string {
  const book = METHOD_BOOKS.find(({ id }) =>
    METHOD_BOOK_PIECES[id]?.entries.some((entry) => entry.id === pieceId),
  )
  return book?.id ?? 'all'
}
export { AccompanimentPage } from '@/pages/accompaniment'
export { PatternPage } from '@/pages/pattern'
export { EditPatternPage, NewPatternPage } from '@/pages/pattern-editor'
