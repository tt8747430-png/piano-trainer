import { useTranslation } from 'react-i18next'
import type { MetronomeSettings } from '@/entities/settings'
import { BPM_RANGE } from '@/shared/lib/schedule'
import { GroupRow, GroupRows, GroupSwitch, Stepper } from '@/shared/ui'

type Speed = MetronomeSettings['speed']

export function SpeedTrainerField({
  speed,
  onChange,
}: {
  speed: Speed
  onChange: (change: Partial<Speed>) => void
}) {
  const { t } = useTranslation('practice')
  const bpm = (value: number) => `${value} BPM`
  const rows = [
    ['from', BPM_RANGE.min, BPM_RANGE.max, bpm],
    ['to', BPM_RANGE.min, BPM_RANGE.max, bpm],
    ['step', 1, 20, bpm],
    ['every', 1, 16, (count: number) => t('metronome.speed.bars', { count })],
  ] as const
  const name = t('metronome.speed.label')
  return (
    <GroupRows label={name}>
      <GroupSwitch
        label={name}
        info={t('metronome.speed.info')}
        checked={speed.on}
        onCheckedChange={(on) => onChange({ on })}
      />
      {rows.map(([key, min, max, format]) => (
        <GroupRow key={key} label={t(`metronome.speed.${key}`)}>
          <Stepper
            label={t(`metronome.speed.${key}`)}
            value={speed[key]}
            min={min}
            max={max}
            format={format}
            onChange={(value) => onChange({ [key]: value })}
            decrease={`${t(`metronome.speed.${key}`)} −`}
            increase={`${t(`metronome.speed.${key}`)} +`}
          />
        </GroupRow>
      ))}
    </GroupRows>
  )
}
