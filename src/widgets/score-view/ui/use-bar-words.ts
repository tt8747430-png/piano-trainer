import { useTranslation } from 'react-i18next'
import { printedSymbol } from '@piano/music'
import { useBarName } from '@/shared/i18n'
import type { BarRepeats } from '../model/bar-road'

export function useBarWords() {
  const { t } = useTranslation('piece')
  const barName = useBarName()
  return (
    number: number | null,
    symbols: readonly string[],
    notes: readonly string[],
    { opens, closes }: BarRepeats,
  ): string =>
    barName(
      number,
      [
        opens ? t('repeatStart') : '',
        symbols.map(printedSymbol).join(' '),
        ...notes,
        closes ? t('repeatEnd') : '',
      ]
        .filter((said) => said !== '')
        .join(' · '),
    )
}
