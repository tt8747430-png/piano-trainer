import { useTranslation } from 'react-i18next'
import { type ScoreCreditLines } from './score-credits'

export type CreditField = 'lyricist' | 'translator' | 'composer' | 'both' | 'tune' | 'arranger'

export interface CreditPart {
  readonly field: CreditField
  readonly names: string
  readonly before: string
  readonly after: string
}

interface CreditParts {
  readonly words: readonly CreditPart[]
  readonly music: readonly CreditPart[]
  readonly arranger: CreditPart | null
}

export interface CreditSides {
  readonly words: readonly string[]
  readonly music: readonly string[]
  readonly arranger: string
}

const NAMES = '\u0000'
const KEYS = {
  lyricist: 'scoreCredits.words',
  translator: 'scoreCredits.translator',
  composer: 'scoreCredits.music',
  both: 'scoreCredits.wordsAndMusic',
  tune: 'scoreCredits.tune',
  arranger: 'scoreCredits.arranger',
} as const

export function useCreditPartsOf(): (credits: ScoreCreditLines | undefined) => CreditParts {
  const { t } = useTranslation('common')
  const part = (field: CreditField, names: string | undefined): CreditPart | null => {
    if (!names) return null
    const [before = '', after = ''] = t(KEYS[field], { names: NAMES }).split(NAMES)
    return { field, names, before, after }
  }
  return (credits) => {
    if (credits === undefined) return { words: [], music: [], arranger: null }
    const { composer, lyricist, arranger, translator, tune } = credits
    const both = lyricist !== undefined && lyricist === composer
    const kept = (parts: readonly (CreditPart | null)[]) =>
      parts.filter((item): item is CreditPart => item !== null)
    return {
      words: kept([both ? null : part('lyricist', lyricist), part('translator', translator)]),
      music: kept([both ? part('both', lyricist) : part('composer', composer), part('tune', tune)]),
      arranger: part('arranger', arranger),
    }
  }
}

export const printedPart = (part: CreditPart): string => part.before + part.names + part.after

export function useCreditSidesOf(): (credits: ScoreCreditLines | undefined) => CreditSides {
  const partsOf = useCreditPartsOf()
  return (credits) => {
    const { words, music, arranger } = partsOf(credits)
    return {
      words: words.map(printedPart),
      music: music.map(printedPart),
      arranger: arranger ? printedPart(arranger) : '',
    }
  }
}

const LINE_ORDER: readonly CreditField[] = [
  'both',
  'lyricist',
  'translator',
  'composer',
  'tune',
  'arranger',
]

export function useCreditLinePartsOf(): (
  credits: ScoreCreditLines | undefined,
) => readonly CreditPart[] {
  const partsOf = useCreditPartsOf()
  return (credits) => {
    const { words, music, arranger } = partsOf(credits)
    return [...words, ...music, ...(arranger ? [arranger] : [])].sort(
      (a, b) => LINE_ORDER.indexOf(a.field) - LINE_ORDER.indexOf(b.field),
    )
  }
}
