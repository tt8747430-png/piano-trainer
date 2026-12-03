import { useTranslation } from 'react-i18next'
import { type SheetCreditLines } from './sheet-credits'

/** Who wrote it, in one line, as a score prints it: "Words: John Newton · Music: New Britain"; none
 * without a name. The sheet's credits print it; the Player's bar carries it under the title. */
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

/** Who wrote it as a page prints it (the boards' `A4PAGE`): the words at the left, the music at the right, the arrangement under the music. */
export interface CreditSides {
  readonly words: readonly string[]
  readonly music: readonly string[]
  readonly arranger: string
}

/**
 * A score's credits split as an engraver sets them over the first system (Flat's, the boards'
 * `A4PAGE`): "Words: John Newton" and its translation at the left margin, "Music: New Britain" and
 * its tune at the right, "Arranged by …" under the music.
 */
export function useCreditSides(credits: SheetCreditLines | undefined): CreditSides {
  const { t } = useTranslation('common')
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
