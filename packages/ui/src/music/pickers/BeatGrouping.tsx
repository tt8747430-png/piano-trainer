import { useTranslation } from 'react-i18next'
import { meterGroupings } from '@piano/music'
import { Choice } from '../../Choice'
import type { WrittenTime } from './time-value'

const USUAL = 'usual'
const textOf = (grouping: readonly number[] | undefined) => grouping?.join('+') ?? USUAL

export function BeatGrouping({
  value,
  onChange,
}: {
  value: WrittenTime
  onChange: (value: WrittenTime) => void
}) {
  const { t } = useTranslation('music')
  const groupings = meterGroupings(value.meter)
  if (groupings.length === 0) return null
  return (
    <Choice
      look="chips"
      label={t('timeField.grouping')}
      value={textOf(value.grouping)}
      options={[
        { value: USUAL, label: t('timeField.groupingUsual') },
        ...groupings.map((grouping) => ({ value: textOf(grouping), label: textOf(grouping) })),
      ]}
      onChange={(chosen) => {
        const { grouping: _was, ...rest } = value
        const grouping = groupings.find((each) => textOf(each) === chosen)
        onChange(grouping ? { ...rest, grouping } : rest)
      }}
    />
  )
}
