import type { LocalText } from '@/shared/i18n'
import type { Pattern } from '@/shared/lib/arrangement'
import { perContentRevision } from '@/shared/api/content'
import { figureBook } from './figure-book'
import { figurePattern } from './figure-pattern'
import { patternEntries } from './groups'
import type { PatternEntry } from './pattern-schema'
import type { OwnPattern, PatternRef } from './own'
import type { LeftFigureId, RightFigureId } from './types'

export interface BookPattern {
  readonly ref: PatternRef
  readonly group: string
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
  readonly builtIn: readonly BookPattern[]
  readonly own: readonly BookPattern[]
}

const builtInEntry = ({
  id,
  group,
  name,
  idea,
  description,
  rh,
  lh,
}: PatternEntry): BookPattern => ({
  ref: id,
  group,
  name,
  idea,
  ...(description ? { description } : {}),
  rh,
  lh,
  pattern: figurePattern(id, rh, lh),
})

const builtIn = perContentRevision(() => {
  const entries = patternEntries().map(builtInEntry)
  return { entries, byRef: new Map(entries.map((entry) => [entry.ref, entry])) }
})

function ownEntry({ id, name, rh, lh }: OwnPattern): BookPattern {
  const figures = figureBook()
  const right = figures.rh.get(rh).name
  const left = figures.lh.get(lh).name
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
  const shipped = builtIn()
  const entries = own.map(ownEntry)
  const byRef = new Map(entries.map((entry) => [entry.ref, entry]))
  const get = (ref: PatternRef) => shipped.byRef.get(ref) ?? byRef.get(ref)
  return {
    get,
    require(ref) {
      const entry = get(ref)
      if (!entry) throw new RangeError(`Pattern ${ref} is not in the book`)
      return entry
    },
    builtIn: shipped.entries,
    own: entries,
  }
}

export const builtInPatterns = perContentRevision(() => patternBook([]))
