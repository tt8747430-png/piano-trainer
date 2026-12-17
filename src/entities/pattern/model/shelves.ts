import { shelfOf } from './groups'
import type { AccompanimentPart } from './parts'

export interface PatternShelf {
  readonly shelf: string
}

export const partOfShelf = (shelf: PatternShelf['shelf']): AccompanimentPart => {
  const found = shelfOf(shelf)
  return found ? (found.book ?? 'styles') : 'yours'
}
