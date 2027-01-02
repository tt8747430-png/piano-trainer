import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { printedBarNumber, type BarMarks } from '@piano/music'

export interface BarRange {
  readonly first: number
  readonly last: number
}

export function useBarRangeText(): (
  bars: BarRange,
  pickup: boolean,
  marks: readonly BarMarks[],
) => string {
  const { t } = useTranslation('piece')
  return useCallback(
    (bars, pickup, marks) => {
      const first = printedBarNumber(marks, bars.first, pickup)
      const last = printedBarNumber(marks, bars.last, pickup)
      return first === last ? t('barOne', { n: first }) : t('barsFromTo', { first, last })
    },
    [t],
  )
}
