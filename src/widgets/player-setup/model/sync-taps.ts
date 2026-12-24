import { withSyncPoint } from '@/entities/recording'
import type { SyncPoint } from '@/shared/lib/schedule'

const CORRECTS_WITHIN = 0.5

export interface SyncTaps {
  readonly points: readonly SyncPoint[]
  readonly lastTapped: number | null
}

const barAfter = (points: readonly SyncPoint[], at: number): number =>
  (points.findLast((point) => point.at <= at)?.bar ?? 0) + 1

export function barToTap({ points, lastTapped }: SyncTaps, at: number): number {
  if (lastTapped !== null) return lastTapped + 1
  const near = points
    .filter((point) => Math.abs(point.at - at) <= CORRECTS_WITHIN)
    .toSorted((a, b) => Math.abs(a.at - at) - Math.abs(b.at - at))[0]
  return near?.bar ?? barAfter(points, at)
}

export function tapped(taps: SyncTaps, at: number, bars: number): SyncTaps {
  const bar = barToTap(taps, at)
  if (bar > bars) return taps
  return { points: withSyncPoint(taps.points, { bar, at }), lastTapped: bar }
}
