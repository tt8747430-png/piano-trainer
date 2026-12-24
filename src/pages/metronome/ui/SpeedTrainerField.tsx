import { useTranslation } from 'react-i18next'
import type { MetronomeSettings } from '@/entities/settings'
import { BPM_RANGE } from '@/shared/lib/schedule'
import { Group, Row, Stepper } from '@/shared/ui'

type Speed = MetronomeSettings['speed']

export function SpeedTrainerField({
  speed,
  onChange,
}: {
  speed: Speed
  onChange: (change: Partial<Speed>) => void
}) {
  const { t } = useTranslation(['practice', 'music'])
  const bpm = (value: number) => t('music:bpm', { tempo: value })
  const rows = [
    ['from', BPM_RANGE.min, BPM_RANGE.max, bpm],
    ['to', BPM_RANGE.min, BPM_RANGE.max, bpm],
    ['step', 1, 20, bpm],
    ['every', 1, 16, (count: number) => t('metronome.speed.bars', { count })],
  ] as const
  const name = t('metronome.speed.label')
  return (
    <Group surface="fill" label={name}>
      <Row
        as="switch"
        title={name}
        info={t('metronome.speed.info')}
        checked={speed.on}
        onCheckedChange={(on) => onChange({ on })}
      />
      {rows.map(([key, min, max, format]) => (
        <Row
          key={key}
          as="static"
          title={t(`metronome.speed.${key}`)}
          control={
            <Stepper
              label={t(`metronome.speed.${key}`)}
              value={speed[key]}
              min={min}
              max={max}
              format={format}
              onChange={(value) => onChange({ [key]: value })}
            />
          }
        />
      ))}
    </Group>
  )
}
