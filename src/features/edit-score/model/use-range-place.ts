import { useTranslation } from 'react-i18next'
import type { ChosenRange } from './caret-said'

export function useRangePlace() {
  const { t } = useTranslation('editor')
  return ({ from, to }: ChosenRange): string =>
    from.bar === to.bar
      ? t('caret.beats', { bar: from.bar, from: from.beat, to: to.beat })
      : t('caret.across', { bar: from.bar, beat: from.beat, toBar: to.bar, toBeat: to.beat })
}
