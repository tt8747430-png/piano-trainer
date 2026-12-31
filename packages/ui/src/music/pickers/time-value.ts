import { useTranslation } from 'react-i18next'
import { meterSymbol, type Meter, type OpenTime } from '@piano/music'

export interface WrittenTime {
  readonly meter: Meter
  readonly symbol: boolean
  readonly grouping?: readonly number[] | undefined
  readonly pickup?: number | undefined
  readonly hidden?: boolean | OpenTime
  readonly others?: readonly Meter[]
  readonly turns?: boolean
}

export const NONE_BARRED = (): boolean => false

export const COMMON_METERS = [
  '2/4',
  '3/4',
  '4/4',
  '2/2',
  '3/2',
  '5/4',
  '6/4',
  '3/8',
  '5/8',
  '6/8',
  '7/8',
  '9/8',
  '12/8',
] as const satisfies readonly Meter[]

type UsualTime = Pick<WrittenTime, 'meter' | 'symbol'>

export const USUAL_TIMES: readonly UsualTime[] = COMMON_METERS.flatMap((meter) => [
  { meter, symbol: false },
  ...(meterSymbol(meter) === null ? [] : [{ meter, symbol: true }]),
])

export const isTime = (value: WrittenTime, usual: UsualTime) =>
  value.meter === usual.meter &&
  value.grouping === undefined &&
  !value.others?.length &&
  (value.symbol && meterSymbol(value.meter) !== null) === usual.symbol

export const withTime = (
  { hidden, pickup }: WrittenTime,
  time: Pick<WrittenTime, 'meter' | 'symbol' | 'grouping'>,
): WrittenTime => ({
  ...time,
  ...(hidden === undefined ? {} : { hidden }),
  ...(pickup === undefined ? {} : { pickup }),
})

export const sameTime = (a: WrittenTime, b: WrittenTime) =>
  a.meter === b.meter &&
  a.symbol === b.symbol &&
  a.grouping?.join('+') === b.grouping?.join('+') &&
  a.pickup === b.pickup &&
  a.hidden === b.hidden &&
  (a.others ?? []).join() === (b.others ?? []).join() &&
  (!a.others?.length || a.turns === b.turns)

export function useTimeName() {
  const { t } = useTranslation('music')
  return ({ meter, symbol }: UsualTime) =>
    symbol && meterSymbol(meter) !== null
      ? t(meter === '2/2' ? 'timeField.cut' : 'timeField.common')
      : meter
}
