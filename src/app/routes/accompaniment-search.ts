import { isPatternRef, type PatternRef } from '@/entities/pattern'
import type { Input, Raw } from './read-search'

interface NewPatternSearch {
  readonly from?: PatternRef
}
export const validateNewPatternSearch = (input: Input<NewPatternSearch>): NewPatternSearch => {
  const raw: Raw = input
  return { from: isPatternRef(raw.from) ? raw.from : undefined }
}
