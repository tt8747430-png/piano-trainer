import type { InBothLanguages, Language } from './language'
import rows from './data/tempo-words.json'

export type TempoWord = string

export interface TempoTerm {
  readonly id: TempoWord
  readonly text: string
  readonly bpm: number
  readonly from?: number
  readonly to?: number
  readonly ladder?: boolean
  readonly name: InBothLanguages
  readonly meaning: InBothLanguages
}

export const TEMPO_TERMS: readonly TempoTerm[] = rows

export const TEMPO_WORDS: readonly TempoWord[] = TEMPO_TERMS.map((term) => term.id)

const BY_WORD = new Map(TEMPO_TERMS.map((term) => [term.id, term]))
const BY_TEXT = new Map(TEMPO_TERMS.map((term) => [term.text.toLowerCase(), term]))

export const tempoTermOf = (word: TempoWord): TempoTerm | undefined => BY_WORD.get(word)

export const tempoTermWritten = (text: string): TempoTerm | undefined =>
  BY_TEXT.get(text.trim().toLowerCase())

export const tempoWordName = (word: TempoWord, locale: Language): string =>
  BY_WORD.get(word)?.name[locale] ?? word

const TEMPO_LADDER: readonly TempoTerm[] = TEMPO_TERMS.filter(
  (term) => term.ladder === true && term.from !== undefined,
).toSorted((a, b) => (a.from ?? 0) - (b.from ?? 0))

export const tempoWord = (mark: number): TempoWord =>
  TEMPO_LADDER.findLast((term) => (term.from ?? 0) <= mark)?.id ?? TEMPO_LADDER[0]?.id ?? ''
