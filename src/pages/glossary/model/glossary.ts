import type { DocumentSection } from '@/entities/document'
import { localText } from '@/shared/i18n'
import { queryMatcher, type Locale } from '@piano/ui/lib'
import termSigns from './term-signs.json'

const SIGNS: ReadonlyMap<string, string> = new Map(Object.entries(termSigns))

export interface GlossaryTerm {
  readonly id: string
  readonly term: string
  readonly other: string
  readonly meaning: string
  readonly sign: string | undefined
}

export interface GlossaryLetter {
  readonly letter: string
  readonly terms: readonly GlossaryTerm[]
}

const otherLocale = (locale: Locale): Locale => (locale === 'ru' ? 'en' : 'ru')

export function glossaryLetters(
  sections: readonly DocumentSection[],
  locale: Locale,
  query: string,
): GlossaryLetter[] {
  const collator = new Intl.Collator(locale, { sensitivity: 'base' })
  const every = sections.map((section) => ({
    id: section.id,
    term: localText(section.heading, locale),
    other: localText(section.heading, otherLocale(locale)),
    meaning: section.text ? localText(section.text, locale) : '',
    sign: SIGNS.get(section.id),
  }))
  const terms = every
    .filter(queryMatcher(every, (each) => [each.term, each.other, each.meaning], query))
    .toSorted((a, b) => collator.compare(a.term, b.term))
  const letters = new Map<string, GlossaryTerm[]>()
  for (const each of terms) {
    const letter = each.term.charAt(0).toLocaleUpperCase(locale)
    letters.set(letter, [...(letters.get(letter) ?? []), each])
  }
  return [...letters].map(([letter, grouped]) => ({ letter, terms: grouped }))
}
