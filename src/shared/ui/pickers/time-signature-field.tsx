import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  METER_COUNTS,
  METER_UNITS,
  meterOf,
  meterParts,
  meterSymbol,
  type Meter,
} from '@/shared/lib/music'
import { SwitchRow } from '../SwitchRow'
import { TimeSignatureSign } from '../smufl'
import { PickerCell } from './PickerGrid'
import { StaffWheel } from './StaffWheel'

export interface TimeSignatureValue {
  readonly meter: Meter
  readonly symbol: boolean
}

const TILES = ['2/2', '2/4', '3/4', '4/4', '6/8', '9/8', '12/8'] as const satisfies readonly Meter[]

const PALETTE_TILES: readonly TimeSignatureValue[] = [
  { meter: '2/4', symbol: false },
  { meter: '3/4', symbol: false },
  { meter: '4/4', symbol: false },
  { meter: '4/4', symbol: true },
  { meter: '2/2', symbol: true },
  { meter: '6/8', symbol: false },
]

const sameValue = (a: TimeSignatureValue, b: TimeSignatureValue) =>
  a.meter === b.meter && (a.symbol && meterSymbol(a.meter) !== null) === b.symbol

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
        className="-me-px -mb-px grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] [&>button]:shadow-[inset_-1px_-1px_0_var(--color-hairline)]"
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
  )
}

export function TimeSignatureField({
  value,
  onChange,
  barred = () => false,
  pickup,
}: {
  value: TimeSignatureValue
  onChange: (value: TimeSignatureValue) => void
  barred?: (meter: Meter) => boolean
  pickup?: { readonly beats: number; readonly onChange: (beats: number) => void } | undefined
}) {
  const { t } = useTranslation('music')
  const symbolOf = meterSymbol(value.meter)
  const choose = (meter: Meter) =>
    onChange({ meter, symbol: value.symbol && meterSymbol(meter) !== null })
  const cells = TILES.filter((meter) => !barred(meter)).map((meter) => (
    <PickerCell
      key={meter}
      label={meter}
      pressed={meter === value.meter}
      onClick={() => choose(meter)}
    >
      <TimeSignatureTile value={{ meter, symbol: false }} />
    </PickerCell>
  ))
  return (
    <div className="flex flex-col gap-4">
      <TileGrid label={t('timeField.label')}>{cells}</TileGrid>
      <TimeSignatureWheels value={value} onChange={onChange} pickup={pickup} />
      {symbolOf === null ? null : (
        <SwitchRow
          label={t('timeField.symbol')}
          checked={value.symbol}
          onCheckedChange={(symbol) => onChange({ meter: value.meter, symbol })}
          className="min-h-11 border-b-0 py-0"
        />
      )}
    </div>
  )
}
