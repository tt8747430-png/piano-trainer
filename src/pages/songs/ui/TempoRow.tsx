import { useTranslation } from 'react-i18next'
import { Row, Stepper } from '@piano/ui'
import { MusicSign } from '@piano/ui/music'
import type { TempoUnit } from '@piano/music'

const TEMPO = { min: 30, max: 240, step: 4 } as const

export function TempoRow({
  value,
  unit,
  onChange,
}: {
  value: number
  unit: TempoUnit
  onChange: (tempo: number) => void
}) {
  const { t } = useTranslation('songs')
  return (
    <Row
      as="static"
      title={t('making.tempo')}
      control={
        <Stepper
          label={t('making.tempo')}
          value={value}
          {...TEMPO}
          format={(bpm) => (
            <>
              <MusicSign sign={{ note: unit }} /> = {bpm}
            </>
          )}
          onChange={onChange}
          decrease={t('making.slower')}
          increase={t('making.faster')}
        />
      }
    />
  )
}
