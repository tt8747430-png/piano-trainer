import { useTranslation } from 'react-i18next'
import type { MetronomeSettings } from '@/entities/settings'
import { TRAINER_BARS } from '@/shared/lib/schedule'
import { Group, Row, Stepper } from '@/shared/ui'

type Trainer = MetronomeSettings['trainer']

const FEWEST = TRAINER_BARS[0]
const MOST = TRAINER_BARS[TRAINER_BARS.length - 1] ?? 8

export function BarTrainerField({
  trainer,
  onChange,
}: {
  trainer: Trainer
  onChange: (change: Partial<Trainer>) => void
}) {
  const { t } = useTranslation('practice')
  const bars = (count: number) => t('metronome.bars', { count })
  const rows = [
    ['play', 'metronome.played'],
    ['mute', 'metronome.mutedBars'],
  ] as const
  const name = t('metronome.trainer')
  return (
    <Group surface="fill" label={name}>
      <Row
        as="switch"
        title={name}
        info={t('metronome.trainerInfo')}
        checked={trainer.on}
        onCheckedChange={(on) => onChange({ on })}
      />
      {rows.map(([key, label]) => (
        <Row
          key={key}
          as="static"
          title={t(label)}
          control={
            <Stepper
              label={t(label)}
              value={trainer[key]}
              min={FEWEST}
              max={MOST}
              format={bars}
              onChange={(value) =>
                onChange({ [key]: TRAINER_BARS.find((each) => each === value) ?? trainer[key] })
              }
            />
          }
        />
      ))}
    </Group>
  )
}
