import { clampedFactor } from '@/entities/piece'
import type { LiveBeat } from '@/shared/lib/arrangement'
import type { Tick } from '@/shared/lib/music'

export interface LiveTap {
  readonly tick: Tick
  readonly at: number
}

export function liveBeatsOf(
  taps: readonly LiveTap[],
  beatSeconds: number,
  beatTicks: Tick,
  end: Tick,
): LiveBeat[] {
  const beats = taps.slice(1).map((tap, i): LiveBeat => {
    const from = taps[i] ?? tap
    const written = ((tap.tick - from.tick) / beatTicks) * beatSeconds
    return {
      tick: from.tick,
      until: tap.tick,
      factor: clampedFactor(written / Math.max(tap.at - from.at, Number.EPSILON)),
    }
  })
  const last = beats.at(-1)
  return last && last.until < end ? [...beats, { ...last, tick: last.until, until: end }] : beats
}
