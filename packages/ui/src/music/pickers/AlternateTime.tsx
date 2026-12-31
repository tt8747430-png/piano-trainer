import { useTranslation } from 'react-i18next'
import type { Meter } from '@piano/music'
import { Group } from '../../Group'
import { Picker } from '../../Picker'
import { Row } from '../../Row'
import { COMMON_METERS, type WrittenTime } from './time-value'

const NONE = 'none'
const textOf = (meters: readonly Meter[]) => meters.join(' + ') || NONE

export function AlternateTime({
  value,
  others,
  onChange,
  barred,
}: {
  value: WrittenTime
  others: readonly Meter[]
  onChange: (value: WrittenTime) => void
  barred: (meter: Meter) => boolean
}) {
  const { t } = useTranslation('music')
  const single = COMMON_METERS.filter((meter) => meter !== value.meter && !barred(meter)).map(
    (meter): readonly Meter[] => [meter],
  )
  const written = single.some((each) => textOf(each) === textOf(others)) ? [] : [others]
  const offered = [[], ...written.filter((each) => each.length > 0), ...single]
  return (
    <div className="flex flex-col gap-2">
      <Picker
        label={t('timeField.alternates')}
        value={textOf(others)}
        options={offered.map((each) => ({
          value: textOf(each),
          label: each.length === 0 ? t('timeField.alternatesNone') : textOf(each),
        }))}
        onChange={(chosen) =>
          onChange({
            ...value,
            others: offered.find((each) => textOf(each) === chosen) ?? [],
            turns: value.turns ?? true,
          })
        }
      />
      {others.length === 0 ? null : (
        <Group>
          <Row
            as="switch"
            title={t('timeField.turns')}
            description={t('timeField.turnsHow')}
            checked={value.turns !== false}
            onCheckedChange={(turns) => onChange({ ...value, turns })}
          />
        </Group>
      )}
    </div>
  )
}
