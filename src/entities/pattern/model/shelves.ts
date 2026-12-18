import { shelfOf } from './groups'
import type { AccompanimentPart } from './parts'
import { PERSONAL_GROUP } from './personal/sources'

export interface PatternShelf {
  readonly shelf: string
}

export const partOfShelf = (shelf: PatternShelf['shelf']): AccompanimentPart => {
  const found = shelfOf(shelf)
  return found ? (found.book ?? 'styles') : PERSONAL_GROUP
}
