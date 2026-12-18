import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  METER_COUNTS,
  METER_UNITS,
  meterGroupings,
  meterOf,
  meterParts,
  meterSymbol,
  type Meter,
} from '@/shared/lib/music'
import { Choice } from '../Choice'
import { TimeSignatureSign } from '../smufl'
import { PickerCell } from './PickerGrid'
import { StaffWheel } from './StaffWheel'

export interface TimeSignatureValue {
  readonly meter: Meter
  readonly symbol: boolean
  readonly grouping?: readonly number[] | undefined
}

const USUAL = 'usual'

const groupingText = (grouping: readonly number[] | undefined) => grouping?.join('+') ?? USUAL

function GroupingChoice({
  value,
  onChange,
}: {
  value: TimeSignatureValue
  onChange: (value: TimeSignatureValue) => void
}) {
  const { t } = useTranslation('music')
  const groupings = meterGroupings(value.meter)
  if (groupings.length === 0) return null
  return (
    <Choice
      look="chips"
      label={t('timeField.grouping')}
      value={groupingText(value.grouping)}
      options={[
        { value: USUAL, label: t('timeField.groupingUsual') },
        ...groupings.map((grouping) => ({
          value: groupingText(grouping),
          label: groupingText(grouping),
        })),
      ]}
      onChange={(chosen) => {
        const { grouping: _was, ...rest } = value
        const grouping = groupings.find((each) => groupingText(each) === chosen)
        onChange(grouping ? { ...rest, grouping } : rest)
      }}
    />
  )
}

const PALETTE_TILES: readonly TimeSignatureValue[] = [
  { meter: '2/4', symbol: false },
  { meter: '3/4', symbol: false },
  { meter: '4/4', symbol: false },
  { meter: '4/4', symbol: true },
  { meter: '2/2', symbol: true },
  { meter: '6/8', symbol: false },
]

const sameValue = (a: TimeSignatureValue, b: TimeSignatureValue) =>
  a.meter === b.meter &&
  (a.symbol && meterSymbol(a.meter) !== null) === b.symbol &&
  groupingText(a.grouping) === groupingText(b.grouping)

function TimeSignatureTile({ value }: { value: TimeSignatureValue }) {
  const { count, unit } = meterParts(value.meter)
  const symbol = value.symbol ? meterSymbol(value.meter) : null
  return (
    <svg aria-hidden viewBox="0 0 40 40" className="size-10" fill="currentColor">
      <TimeSignatureSign count={count} unit={unit} symbol={symbol} x={20} y={20} space={6} />
    </svg>
  )
}

function useTileName() {
  const { t } = useTranslation('music')
  return (value: TimeSignatureValue) =>
    value.symbol ? t(value.meter === '2/2' ? 'timeField.cut' : 'timeField.common') : value.meter
}

function TileGrid({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-control border border-hairline bg-card has-focus-visible:overflow-visible">
      <div
        role="group"
        aria-label={label}
        className="-me-px -mb-px grid grid-cols-[repeat(auto-fit,minmax(2.75rem,1fr))] [&>button]:shadow-[inset_-1px_-1px_0_var(--color-hairline)]"
      >
        {children}
      </div>
    </div>
  )
}

export function TimeSignatureTiles({
  value,
  onChange,
  barred = () => false,
  customize,
  after,
}: {
  value: TimeSignatureValue
  onChange: (value: TimeSignatureValue) => void
  barred?: (meter: Meter) => boolean
  customize: ReactNode
  after?: ReactNode
}) {
  const { t } = useTranslation('music')
  const name = useTileName()
  const cells = PALETTE_TILES.filter((tile) => !barred(tile.meter)).map((tile) => (
    <PickerCell
      key={name(tile)}
      label={name(tile)}
      pressed={sameValue(value, tile)}
      onClick={() => onChange(tile)}
    >
      <TimeSignatureTile value={tile} />
    </PickerCell>
  ))
  return (
    <div className="flex flex-col gap-2">
      <TileGrid label={t('timeField.label')}>{cells}</TileGrid>
      <GroupingChoice value={value} onChange={onChange} />
      {after ? (
        <div className="grid grid-cols-[auto_1fr] items-center gap-2">
          {after}
          {customize}
        </div>
      ) : (
        customize
      )}
    </div>
  )
}

export function TimeSignatureWheels({
  value,
  onChange,
  pickup,
}: {
  value: TimeSignatureValue
  onChange: (value: TimeSignatureValue) => void
  pickup?: { readonly beats: number; readonly onChange: (beats: number) => void } | undefined
}) {
  const { t } = useTranslation('music')
  const { count, unit } = meterParts(value.meter)
  const choose = (meter: Meter | undefined) =>
    meter ? onChange({ meter, symbol: value.symbol && meterSymbol(meter) !== null }) : undefined
  const most = count - 1
  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-center gap-5">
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
        {pickup ? (
          <StaffWheel
            label={t('timeField.pickup')}
            top={{
              label: t('timeField.pickupBeats'),
              values: Array.from({ length: most + 1 }, (_, at) => at),
              value: Math.min(pickup.beats, most),
              onChange: pickup.onChange,
              text: (beats) => (beats === 0 ? '–' : String(beats)),
            }}
            bottom={unit}
          />
        ) : null}
      </div>
      <GroupingChoice value={value} onChange={onChange} />
    </div>
  )
}
