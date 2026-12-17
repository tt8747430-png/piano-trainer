import { methodBooks } from '@/entities/book'
import {
  builtInPatterns,
  isPatternId,
  partOfShelf,
  selectIsHidden,
  type PatternsStore,
} from '@/entities/pattern'
import { inMethodBook } from '@/entities/piece'

export function patternPlace(state: ReturnType<PatternsStore['getState']>, ref: string): string {
  if (!isPatternId(ref)) return 'mine'
  if (selectIsHidden(ref)(state)) return 'hidden'
  return partOfShelf(builtInPatterns().require(ref).group)
}

export function studyPlace(pieceId: string): string {
  const book = methodBooks().find(({ id }) => inMethodBook(id, pieceId))
  return book?.id ?? 'all'
}
export { AccompanimentPage } from '@/pages/accompaniment'
export { PatternPage } from '@/pages/pattern'
export { EditPatternPage, NewPatternPage } from '@/pages/pattern-editor'
