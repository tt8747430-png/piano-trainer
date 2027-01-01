import { shelfOf } from './groups'
import type { AccompanimentPart } from './parts'
import { PERSONAL_GROUP } from './personal/sources'

export const partOfShelf = (shelf: string): AccompanimentPart => {
  const found = shelfOf(shelf)
  return found ? (found.book ?? 'styles') : PERSONAL_GROUP
}
