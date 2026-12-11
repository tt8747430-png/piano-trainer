import type { LocalText } from '@/shared/i18n'
import type { Pattern } from '@/shared/lib/arrangement'
import { LEFT_FIGURES, RIGHT_FIGURES } from '../content/figures'
import { PATTERNS } from '../content/patterns'
import { figurePattern } from './figure-pattern'
import type { OwnPattern, PatternRef } from './own'
import { PATTERN_IDS, type LeftFigureId, type PatternGroup, type RightFigureId } from './types'

export interface BookPattern {
  readonly ref: PatternRef
  readonly group: PatternGroup | 'own'
  readonly name: LocalText
  readonly idea: LocalText
  readonly description?: LocalText
  readonly rh: RightFigureId
  readonly lh: LeftFigureId
  readonly pattern: Pattern
}

export interface PatternBook {
  get(ref: PatternRef): BookPattern | undefined
  require(ref: PatternRef): BookPattern
  readonly own: readonly BookPattern[]
}

const BUILT_IN = new Map<PatternRef, BookPattern>(
  PATTERN_IDS.map((id) => {
    const entry = PATTERNS[id]
    return [id, { ...entry, ref: id, pattern: figurePattern(id, entry.rh, entry.lh) }]
  }),
)

function ownEntry({ id, name, rh, lh }: OwnPattern): BookPattern {
  const right = RIGHT_FIGURES[rh].name
  const left = LEFT_FIGURES[lh].name
  return {
    ref: id,
    group: 'own',
    name: { en: name, ru: name },
    idea: { en: `${right.en} · ${left.en}`, ru: `${right.ru} · ${left.ru}` },
    rh,
    lh,
    pattern: figurePattern(id, rh, lh),
  }
}

export function patternBook(own: readonly OwnPattern[]): PatternBook {
  const entries = own.map(ownEntry)
  const byRef = new Map(entries.map((entry) => [entry.ref, entry]))
  const get = (ref: PatternRef) => BUILT_IN.get(ref) ?? byRef.get(ref)
  return {
    get,
    require(ref) {
      const entry = get(ref)
      if (!entry) throw new RangeError(`Pattern ${ref} is not in the book`)
      return entry
    },
    own: entries,
  }
}

export const BUILT_IN_PATTERNS: PatternBook = patternBook([])
