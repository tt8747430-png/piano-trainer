import { meterParts, meterSymbol, type Meter } from '@piano/music'
import { MusicSign } from '../MusicSign'
import { TimeStaff } from '../short-staff'
import { BeatGrouping } from './BeatGrouping'
import { CustomTime } from './CustomTime'
import { PickerRing, RingName, RingTools } from './PickerRing'
import { evenly } from './ring-places'
import { isTime, USUAL_TIMES, useTimeName, withTime, type WrittenTime } from './time-value'

const BESIDE = /[^,]*$/

export function TimeRing({
  label,
  value,
  onChange,
  onCustom,
  barred,
  fills,
}: {
  label: string
  value: WrittenTime
  onChange: (value: WrittenTime) => void
  onCustom: (value: WrittenTime) => void
  barred: (meter: Meter) => boolean
  fills: boolean
}) {
  const name = useTimeName()
  const times = USUAL_TIMES.filter(({ meter }) => !barred(meter))
  return (
    <div className="flex flex-col gap-3">
      <PickerRing
        label={label}
        fills={fills}
        sectors={times.map((time, at) => ({
          id: at,
          name: name(time),
          face: (
            <span className="block size-10">
              <MusicSign
                sign={{
                  time: meterParts(time.meter),
                  symbol: time.symbol ? meterSymbol(time.meter) : null,
                }}
                em={24}
                cell={40}
              />
            </span>
          ),
          ...evenly(at, times.length),
        }))}
        chosen={(at) => {
          const time = times[at]
          return time !== undefined && isTime(value, time)
        }}
        onChoose={(at) => {
          const time = times[at]
          if (time) onChange(withTime(value, time))
        }}
      >
        {(looked) => {
          const shown = (looked === null ? undefined : times[looked]) ?? value
          return (
            <>
              <RingName>{name(shown).match(BESIDE)?.[0].trim()}</RingName>
              {value.hidden === undefined ? null : (
                <RingTools>
                  <CustomTime value={value} onChange={onCustom} barred={barred} tone="link" />
                </RingTools>
              )}
              <TimeStaff
                time={meterParts(shown.meter)}
                symbol={shown.symbol ? meterSymbol(shown.meter) : null}
              />
            </>
          )
        }}
      </PickerRing>
      {value.hidden === undefined ? null : <BeatGrouping value={value} onChange={onCustom} />}
    </div>
  )
}
