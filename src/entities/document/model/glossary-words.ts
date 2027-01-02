import type { Locale } from '@piano/ui/lib'
import { localText } from '@/shared/i18n'
import type { DocumentSection } from './document-schema'

export interface GlossaryEntry {
  readonly id: string
  readonly term: string
  readonly meaning: string
}

export const glossaryEntries = (
  sections: readonly DocumentSection[],
  locale: Locale,
): readonly GlossaryEntry[] =>
  sections.flatMap(({ id, heading, text, everydayWordIn = [] }) =>
    text && !everydayWordIn.includes(locale)
      ? [{ id, term: localText(heading, locale), meaning: localText(text, locale) }]
      : [],
  )

export type TextPart = string | { readonly entry: GlossaryEntry; readonly words: string }

const WORD = /[\p{L}\p{M}\p{N}]+(?:-[\p{L}\p{M}\p{N}]+)*/gu
const RU_ENDING = /(?:ый|ий|ой|ая|яя|ое|ее|ые|ие|[аеёиоуыэюяйь])$/u
const LONGEST_RU_ENDING = 3
const LEAST_STEM = 3

const wordsOf = (text: string) =>
  [...text.matchAll(WORD)].map((found) => ({
    word: found[0].toLowerCase().replaceAll('ё', 'е'),
    from: found.index,
    to: found.index + found[0].length,
  }))

function sameWord(word: string, term: string, locale: Locale): boolean {
  if (word === term) return true
  if (locale === 'en') return word === `${term}s` || word === `${term}es`
  const stem = term.replace(RU_ENDING, '')
  if (stem.length < LEAST_STEM || !word.startsWith(stem)) return false
  const ending = word.slice(stem.length)
  return (
    ending.length <= LONGEST_RU_ENDING && /^(?:[аеиоуыэюяйь][аеиоуыэюяйьгмхв]*)?$/u.test(ending)
  )
}

export function withGlossaryWords(
  text: string,
  entries: readonly GlossaryEntry[],
  locale: Locale,
  told: Set<string>,
): readonly TextPart[] {
  const words = wordsOf(text)
  const terms = entries
    .map((entry) => ({ entry, words: wordsOf(entry.term).map(({ word }) => word) }))
    .toSorted((a, b) => b.words.length - a.words.length)
  const parts: TextPart[] = []
  let done = 0
  for (let at = 0; at < words.length;) {
    const found = terms.find(
      (term) =>
        term.words.length > 0 &&
        term.words.every((word, n) => {
          const next = words[at + n]
          return next !== undefined && sameWord(next.word, word, locale)
        }),
    )
    const first = words[at]
    const last = found && words[at + found.words.length - 1]
    if (!found || !first || !last) {
      at += 1
      continue
    }
    at += found.words.length
    if (told.has(found.entry.id)) continue
    if (first.from > done) parts.push(text.slice(done, first.from))
    parts.push({ entry: found.entry, words: text.slice(first.from, last.to) })
    told.add(found.entry.id)
    done = last.to
  }
  if (done < text.length) parts.push(text.slice(done))
  return parts
}
