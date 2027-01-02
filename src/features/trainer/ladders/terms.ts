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

function definedIn(sentence: string, namesIt: (clause: string) => boolean): string {
  const dash = /,?\s—\s/.exec(sentence)
  if (!dash || !namesIt(sentence.slice(0, dash.index))) return sentence
  const meaning = sentence.slice(dash.index + dash[0].length)
  return meaning.charAt(0).toLocaleUpperCase() + meaning.slice(1)
}

export function termMeaning(names: readonly string[], text: string): string {
  const own = names.flatMap(wordsOf)
  const namesIt = (clause: string) =>
    wordsOf(clause).some((word) =>
      own.some((name) => name.startsWith(word) || word.startsWith(name.slice(0, STEM))),
    )
  const [sentence = ''] = text.split(/(?<=[.!?])\s+(?=\p{Lu})/u)
  const clauses = definedIn(sentence, namesIt).split(/(?<=[,;:])\s/)
  const named = clauses.findIndex((clause, at) => at > 0 && namesIt(clause))
  return clauses
    .slice(0, named < 0 ? undefined : named)
    .join(' ')
    .replace(/[,;:.]+$/, '')
}
