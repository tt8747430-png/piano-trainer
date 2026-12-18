import { useTranslation } from 'react-i18next'
import { followsInversion, usePatternsRepository } from '@/entities/pattern'
import { PositionField } from '@/shared/ui'
import { useSetup } from './setup-context'

const NOTES = 4

export function InversionField({ rows = false }: { rows?: boolean }) {
  const { t } = useTranslation('player')
  const { figures, fit, onFigures } = useSetup()
  const follows = followsInversion(usePatternsRepository(), figures, fit.chart)
  return (
    <PositionField
      notes={NOTES}
      position={{ inversion: figures.inversion ?? 0, nearest: figures.nearest }}
      disabled={!follows}
      rows={rows}
      info={follows ? undefined : t('inversion.own')}
      onChange={({ inversion, nearest }) =>
        onFigures(
          inversion === undefined
            ? { nearest: nearest ? undefined : false }
            : { inversion: inversion === 0 ? undefined : inversion },
        )
      }
    />
  )
}
