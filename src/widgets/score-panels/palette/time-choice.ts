import { hundredths } from '@/shared/lib'
import type { WrittenTime } from '@piano/ui/music'
import { barTicks, countTicks, meterParts, meterSymbol, type Meter, type Tick } from '@piano/music'

export function pickupBeats(ticks: Tick, meter: Meter): number {
  if (ticks >= barTicks(meter)) return 0
  return hundredths(ticks / countTicks(meter))
}

function pickupTicks({ meter, pickup = 0 }: WrittenTime): Tick {
  const beats = Math.min(pickup, meterParts(meter).count - 1)
  return beats === 0 ? barTicks(meter) : beats * countTicks(meter)
}

export function timeChoice(was: WrittenTime, time: WrittenTime) {
  return {
    meter: time.meter,
    grouping: time.grouping ?? null,
    ...(meterSymbol(time.meter) !== null ? { timeSymbol: time.symbol } : {}),
    timeHidden: time.hidden ?? false,
    ...(time.others?.length ? { others: time.others, turns: time.turns !== false } : {}),
    ...(time.pickup === was.pickup ? {} : { pickup: pickupTicks(time) }),
  }
}
