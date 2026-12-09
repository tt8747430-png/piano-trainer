import { useTranslation } from 'react-i18next'
import { type SheetCreditLines } from './sheet-credits'

export function useCreditLine(credits: SheetCreditLines | undefined): string {
  const { t } = useTranslation('common')
  if (credits === undefined) return ''
  const { composer, lyricist, arranger, translator, tune } = credits
  const both = lyricist !== undefined && lyricist === composer
  return [
    both ? t('sheetCredits.wordsAndMusic', { names: lyricist }) : null,
    !both && lyricist ? t('sheetCredits.words', { names: lyricist }) : null,
    translator ? t('sheetCredits.translator', { names: translator }) : null,
    !both && composer ? t('sheetCredits.music', { names: composer }) : null,
    tune ? t('sheetCredits.tune', { names: tune }) : null,
    arranger ? t('sheetCredits.arranger', { names: arranger }) : null,
  ]
    .filter((part) => part !== null)
    .join(' · ')
}

export interface CreditSides {
  readonly words: readonly string[]
  readonly music: readonly string[]
  readonly arranger: string
}

export function useCreditSidesOf(): (credits: SheetCreditLines | undefined) => CreditSides {
  const { t } = useTranslation('common')
  return (credits) => {
    if (credits === undefined) return { words: [], music: [], arranger: '' }
    const { composer, lyricist, arranger, translator, tune } = credits
    const both = lyricist !== undefined && lyricist === composer
    const kept = (parts: readonly (string | null)[]) => parts.filter((part) => part !== null)
    return {
      words: kept([
        !both && lyricist ? t('sheetCredits.words', { names: lyricist }) : null,
        translator ? t('sheetCredits.translator', { names: translator }) : null,
      ]),
      music: kept([
        both ? t('sheetCredits.wordsAndMusic', { names: lyricist }) : null,
        !both && composer ? t('sheetCredits.music', { names: composer }) : null,
        tune ? t('sheetCredits.tune', { names: tune }) : null,
      ]),
      arranger: arranger ? t('sheetCredits.arranger', { names: arranger }) : '',
    }
  }
}

export const useCreditSides = (credits: SheetCreditLines | undefined): CreditSides =>
  useCreditSidesOf()(credits)
