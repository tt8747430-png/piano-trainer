import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { opensOnPickup } from '@piano/music'
import type { Performance } from '@piano/music/arrangement'
import { sentenceStart } from '@/shared/lib'
import { useLocale } from '@piano/ui/lib'
import { useBarRangeText, type BarRange } from './use-bar-range-text'

export function useLoopName({
  bars,
  meter,
}: Pick<Performance, 'bars' | 'meter'>): (loop: BarRange) => string {
  const { t } = useTranslation('piece')
  const locale = useLocale()
  const barsText = useBarRangeText()
  const pickup = opensOnPickup(bars, meter)
  return useCallback(
    (loop) => {
      const text = barsText(loop, pickup, bars)
      const named =
        !pickup || loop.first > 0
          ? text
          : loop.last === 0
            ? t('pickup')
            : t('withPickup', { bars: text })
      return sentenceStart(named, locale)
    },
    [bars, pickup, barsText, t, locale],
  )
}
