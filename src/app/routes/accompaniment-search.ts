import type { Input, Raw } from './read-search'

interface NewPatternSearch {
  readonly from?: string
}
export const validateNewPatternSearch = (input: Input<NewPatternSearch>): NewPatternSearch => {
  const raw: Raw = input
  return { from: typeof raw.from === 'string' ? raw.from : undefined }
}
