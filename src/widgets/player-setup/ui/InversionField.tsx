import { StartingPositionFields } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import { followsInversion, usePatternsRepository } from '@/entities/pattern'
import { useSetup } from './setup-context'

const NOTES = 4

export function InversionField() {
  const { t } = useTranslation('player')
  const { figures, fit, onFigures } = useSetup()
  const follows = followsInversion(usePatternsRepository(), figures, fit.chart)
  return (
    <StartingPositionFields
      notes={NOTES}
      position={{ inversion: figures.inversion ?? 0, nearest: figures.nearest }}
      disabled={!follows}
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
