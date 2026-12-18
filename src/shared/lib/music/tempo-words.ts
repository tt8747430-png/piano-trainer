import rows from './data/tempo-words.json'

export type TempoWord = string

interface Words {
  readonly en: string
  readonly ru: string
}

export interface TempoTerm {
  readonly word: TempoWord
  readonly text: string
  readonly bpm: number
  readonly from?: number
  readonly to?: number
  readonly ladder?: boolean
  readonly name: Words
  readonly meaning: Words
}

interface TempoRow extends Omit<TempoTerm, 'word'> {
  readonly id: string
}

const TERMS: readonly TempoRow[] = rows

export const TEMPO_TERMS: readonly TempoTerm[] = TERMS.map(({ id, ...term }) => ({
  word: id,
  ...term,
}))

export const TEMPO_WORDS: readonly TempoWord[] = TEMPO_TERMS.map((term) => term.word)

const BY_WORD = new Map(TEMPO_TERMS.map((term) => [term.word, term]))
const BY_TEXT = new Map(TEMPO_TERMS.map((term) => [term.text.toLowerCase(), term]))

export const isTempoWord = (value: unknown): value is TempoWord =>
  typeof value === 'string' && BY_WORD.has(value)

export const tempoTermOf = (word: TempoWord): TempoTerm | undefined => BY_WORD.get(word)

export const tempoTermWritten = (text: string): TempoTerm | undefined =>
  BY_TEXT.get(text.trim().toLowerCase())

export const tempoWordName = (word: TempoWord, locale: keyof Words): string =>
  BY_WORD.get(word)?.name[locale] ?? word

const TEMPO_LADDER: readonly TempoTerm[] = TEMPO_TERMS.filter(
  (term) => term.ladder === true && term.from !== undefined,
).toSorted((a, b) => (a.from ?? 0) - (b.from ?? 0))

export const tempoWord = (mark: number): TempoWord =>
  TEMPO_LADDER.findLast((term) => (term.from ?? 0) <= mark)?.word ?? TEMPO_LADDER[0]?.word ?? ''
