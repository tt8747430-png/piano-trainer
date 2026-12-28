import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn'
import { PAINT } from '../paint'
import { COVER_PAINTS } from './cover-look'

export function useCoverColours() {
  const { t } = useTranslation('songs')
  return useMemo(
    () => ({
      look: 'swatches' as const,
      label: t('playlist.paint'),
      options: COVER_PAINTS.map((paint) => ({
        value: paint,
        label: t(`playlist.paints.${paint}`),
        swatch: cn(PAINT[paint].full, PAINT[paint].onFull),
      })),
    }),
    [t],
  )
}
