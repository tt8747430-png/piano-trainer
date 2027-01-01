import { Pencil } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  METER_COUNTS,
  METER_UNITS,
  meterOf,
  meterParts,
  meterSymbol,
  type Meter,
} from '@piano/music'
import { Button } from '../../Button'
import { Group } from '../../Group'
import { Row } from '../../Row'
import { Sheet } from '../../Sheet'
import { AlternateTime } from './AlternateTime'
import { BeatGrouping } from './BeatGrouping'
import { StaffWheel } from './StaffWheel'
import { sameTime, withTime, type WrittenTime } from './time-value'

const pickupsUpTo = (most: number, shown: number): readonly number[] =>
  [...new Set([...Array.from({ length: most + 1 }, (_, at) => at), shown])].sort((a, b) => a - b)

const POPPED_PX = 410
const POPPED_ALTERNATING_PX = 500

function Wheels({
  value,
  onChange,
}: {
  value: WrittenTime
  onChange: (value: WrittenTime) => void
}) {
  const { t } = useTranslation('music')
  const { count, unit } = meterParts(value.meter)
  const { pickup, others, turns } = value
  const most = count - 1
  const shownPickup = Math.min(pickup ?? 0, most)
  const choose = (meter: Meter | undefined) => {
    if (meter)
      onChange({
        ...withTime(value, { meter, symbol: value.symbol && meterSymbol(meter) !== null }),
        ...(others
          ? { others: others.filter((each) => each !== meter), turns: turns ?? true }
          : {}),
      })
  }
  return (
    <div className="flex justify-center gap-4">
      <StaffWheel
        label={t('timeField.current')}
        top={{
          label: t('timeField.beats'),
          values: METER_COUNTS,
          value: count,
          onChange: (next) => choose(meterOf(next, unit)),
        }}
        bottom={{
          label: t('timeField.beatUnit'),
          values: METER_UNITS,
          value: unit,
          onChange: (next) => choose(meterOf(count, next)),
        }}
      />
      {pickup === undefined ? null : (
        <StaffWheel
          label={t('timeField.pickup')}
          top={{
            label: t('timeField.pickupBeats'),
            values: pickupsUpTo(most, shownPickup),
            value: shownPickup,
            onChange: (beats) => onChange({ ...value, pickup: beats }),
            text: (beats) => (beats === 0 ? '–' : String(beats)),
          }}
          bottom={unit}
        />
      )}
    </div>
  )
}

export function CustomTime({
  value,
  onChange,
  barred,
  tone,
}: {
  value: WrittenTime
  onChange: (value: WrittenTime) => void
  barred: (meter: Meter) => boolean
  tone: 'outline' | 'link'
}) {
  const { t } = useTranslation(['music', 'common'])
  const [staged, setStaged] = useState<WrittenTime | null>(null)
  const chosen = staged ?? value
  const blocked = barred(chosen.meter)
  return (
    <Sheet
      laptop="popover"
      width="w-80"
      height={value.others ? POPPED_ALTERNATING_PX : POPPED_PX}
      title={t('music:timeField.customizeTitle')}
      button={
        tone === 'link' ? (
          <Button tone="link">{t('music:timeField.customize')}</Button>
        ) : (
          <Button tone="outline" icon={Pencil}>
            {t('music:timeField.customize')}
          </Button>
        )
      }
      onOpenChange={() => setStaged(null)}
      footer={
        blocked ? (
          <p role="status" className="text-sm text-destructive-text">
            {t('music:timeField.barred')}
          </p>
        ) : undefined
      }
      apply={{
        label: t('common:picker.apply'),
        onApply: () => onChange(chosen),
        disabled: sameTime(chosen, value),
        reason: blocked ? t('music:timeField.barred') : undefined,
      }}
    >
      <Wheels value={chosen} onChange={setStaged} />
      <BeatGrouping value={chosen} onChange={setStaged} />
      {chosen.others ? (
        <AlternateTime value={chosen} others={chosen.others} onChange={setStaged} barred={barred} />
      ) : null}
      <Group>
        <Row
          as="switch"
          title={t('music:timeField.hidden')}
          description={t('music:timeField.hiddenHow')}
          checked={Boolean(chosen.hidden)}
          onCheckedChange={(hidden) => setStaged({ ...chosen, hidden })}
        />
        {chosen.hidden && chosen.others ? (
          <Row
            as="switch"
            title={t('music:timeField.printedX')}
            checked={chosen.hidden === 'x'}
            onCheckedChange={(printed) => setStaged({ ...chosen, hidden: printed ? 'x' : true })}
          />
        ) : null}
      </Group>
    </Sheet>
  )
}
