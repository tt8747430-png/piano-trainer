import { useTranslation } from 'react-i18next'
import { type SheetCreditLines } from './sheet-credits'

export type CreditField = 'lyricist' | 'translator' | 'composer' | 'both' | 'tune' | 'arranger'

export interface CreditPart {
  readonly field: CreditField
  readonly names: string
  readonly before: string
  readonly after: string
}

export interface CreditParts {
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
  lyricist: 'sheetCredits.words',
  translator: 'sheetCredits.translator',
  composer: 'sheetCredits.music',
  both: 'sheetCredits.wordsAndMusic',
  tune: 'sheetCredits.tune',
  arranger: 'sheetCredits.arranger',
} as const

export function useCreditPartsOf(): (credits: SheetCreditLines | undefined) => CreditParts {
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

export function useCreditSidesOf(): (credits: SheetCreditLines | undefined) => CreditSides {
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

export const useCreditSides = (credits: SheetCreditLines | undefined): CreditSides =>
  useCreditSidesOf()(credits)

const LINE_ORDER: readonly CreditField[] = [
  'both',
  'lyricist',
  'translator',
  'composer',
  'tune',
  'arranger',
]

export function useCreditLinePartsOf(): (
  credits: SheetCreditLines | undefined,
) => readonly CreditPart[] {
  const partsOf = useCreditPartsOf()
  return (credits) => {
    const { words, music, arranger } = partsOf(credits)
    return [...words, ...music, ...(arranger ? [arranger] : [])].sort(
      (a, b) => LINE_ORDER.indexOf(a.field) - LINE_ORDER.indexOf(b.field),
    )
  }
}

export const useCreditLine = (credits: SheetCreditLines | undefined): string =>
  useCreditLinePartsOf()(credits).map(printedPart).join(' · ')
