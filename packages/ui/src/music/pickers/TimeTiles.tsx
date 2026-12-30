import { useTranslation } from 'react-i18next'
import { meterParts, meterSymbol, type Meter } from '@piano/music'
import { TileGrid } from '../../TileGrid'
import { MusicSign } from '../MusicSign'
import { BeatGrouping } from './BeatGrouping'
import { CustomTime } from './CustomTime'
import { NamedPickers } from './named-pickers'
import { PickerCell } from './PickerGrid'
import {
  isTime,
  NONE_BARRED,
  USUAL_TIMES,
  useTimeName,
  withTime,
  type WrittenTime,
} from './time-value'

export function TimeTiles({
  label: given,
  value,
  onChange,
  barred = NONE_BARRED,
}: {
  label?: string
  value: WrittenTime
  onChange: (value: WrittenTime) => void
  barred?: (meter: Meter) => boolean
}) {
  const { t } = useTranslation('music')
  const name = useTimeName()
  const label = given ?? t('timeField.label')
  return (
    <div className="flex flex-col gap-2">
      <TileGrid label={label} className="grid-cols-[repeat(auto-fit,minmax(3.25rem,1fr))]">
        <NamedPickers value={false}>
          {USUAL_TIMES.filter(({ meter }) => !barred(meter)).map((time) => (
            <PickerCell
              key={name(time)}
              label={name(time)}
              pressed={isTime(value, time)}
              onClick={() => onChange(withTime(value, time))}
            >
              <MusicSign
                sign={{
                  time: meterParts(time.meter),
                  symbol: time.symbol ? meterSymbol(time.meter) : null,
                }}
                em={24}
                cell={40}
              />
            </PickerCell>
          ))}
        </NamedPickers>
      </TileGrid>
      <BeatGrouping value={value} onChange={onChange} />
      <div className="grid grid-cols-[auto_1fr] items-center gap-2 *:only:col-span-2">
        <CustomTime value={value} onChange={onChange} barred={barred} tone="outline" />
      </div>
    </div>
  )
}
