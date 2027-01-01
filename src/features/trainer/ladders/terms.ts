import { glossarySections } from '@/entities/document'
import termGroups from '../data/terms.json'

export const TERM_LEVELS = ['expression', 'notation', 'harmony', 'all'] as const
type TermLevel = (typeof TERM_LEVELS)[number]

const TERM_LEVEL: Readonly<Record<TermLevel, readonly string[]>> = {
  ...termGroups,
  all: Object.values(termGroups).flat(),
}

export function termsOf(level: TermLevel): readonly string[] {
  const written = new Set(glossarySections().map((section) => section.id))
  return TERM_LEVEL[level].filter((term) => written.has(term))
}

const SHORTEST_HINT = 3
const STEM = 4

const wordsOf = (text: string): readonly string[] =>
  (text.toLocaleLowerCase().match(/\p{L}+/gu) ?? []).filter((word) => word.length >= SHORTEST_HINT)

export function termMeaning(names: readonly string[], text: string): string {
  const own = names.flatMap(wordsOf)
  const namesIt = (clause: string) =>
    wordsOf(clause).some((word) =>
      own.some((name) => name.startsWith(word) || word.startsWith(name.slice(0, STEM))),
    )
  const [sentence = ''] = text.split(/(?<=[.!?])\s+(?=\p{Lu})/u)
  const [first = '', ...rest] = sentence.split(/(?<=[,;:])\s/)
  return [first, ...rest.filter((clause) => !namesIt(clause))].join(' ').replace(/[,;:.]+$/, '')
}
