import type { LocalText } from '@/shared/i18n'
import type { Pattern } from '@/shared/lib/arrangement'
import { perContentRevision } from '@/shared/api/content'
import { figurePattern } from './figure-pattern'
import { patternEntries } from './groups'
import type { PatternEntry } from './pattern-schema'
import type { LeftFigureId, RightFigureId } from './types'

export interface BookPattern {
  readonly id: string
  readonly group: string
  readonly name: LocalText
  readonly idea: LocalText
  readonly description?: LocalText
  readonly rh: RightFigureId
  readonly lh: LeftFigureId
  readonly pattern: Pattern
}

const catalogEntry = ({
  id,
  group,
  name,
  idea,
  description,
  rh,
  lh,
}: PatternEntry): BookPattern => ({
  id,
  group,
  name,
  idea,
  ...(description ? { description } : {}),
  rh,
  lh,
  pattern: figurePattern(id, rh, lh),
})

export const catalogPatternItems = perContentRevision((): readonly BookPattern[] =>
  patternEntries().map(catalogEntry),
)
