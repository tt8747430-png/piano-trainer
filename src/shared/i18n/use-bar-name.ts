import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'

export function useBarName(): (n: number | null, holds: string) => string {
  const { t } = useTranslation('music')
  return useCallback(
    (n, holds) =>
      n === null
        ? holds === ''
          ? t('sheet.pickup')
          : t('sheet.pickupChords', { chords: holds })
        : holds === ''
          ? t('sheet.bar', { n })
          : t('sheet.barChords', { n, chords: holds }),
    [t],
  )
}
