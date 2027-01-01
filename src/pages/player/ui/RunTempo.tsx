import { Group, Row, Stepper } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import { TEMPO_RANGE } from '@/shared/lib/schedule'

const TEMPO_STEP = 4

export function RunTempo({
  tempo,
  info,
  onChange,
}: {
  tempo: number
  info?: string | undefined
  onChange: (tempo: number) => void
}) {
  const { t } = useTranslation(['player', 'music'])
  return (
    <Group>
      <Row
        as="static"
        title={t('player:run.tempo')}
        info={info}
        control={
          <Stepper
            label={t('player:run.tempo')}
            value={tempo}
            min={TEMPO_RANGE.min}
            max={TEMPO_RANGE.max}
            step={TEMPO_STEP}
            format={(beats) => t('music:bpm', { tempo: beats })}
            onChange={onChange}
            decrease={t('player:run.slower')}
            increase={t('player:run.faster')}
          />
        }
      />
    </Group>
  )
}
