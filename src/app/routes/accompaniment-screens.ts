import { methodBooks } from '@/entities/book'
import {
  partOfShelf,
  requirePattern,
  selectIsHidden,
  type Patterns,
  type PersonalPatternsStore,
} from '@/entities/pattern'
import { inMethodBook } from '@/entities/piece'

export function patternPlace(
  patterns: Patterns,
  personalPatterns: PersonalPatternsStore,
  id: string,
): string {
  if (selectIsHidden(id)(personalPatterns.getState())) return 'hidden'
  return partOfShelf(requirePattern(patterns, id).group)
}

export function studyPlace(pieceId: string): string {
  const book = methodBooks().find(({ id }) => inMethodBook(id, pieceId))
  return book?.id ?? 'all'
}
export { AccompanimentPage } from '@/pages/accompaniment'
export { PatternPage } from '@/pages/pattern'
export { EditPatternPage, NewPatternPage } from '@/pages/pattern-editor'
