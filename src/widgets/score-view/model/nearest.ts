import type { Tick } from '@/shared/lib/music'

export function nearestPlace(
  places: readonly Tick[],
  x: number,
  xOf: (tick: Tick) => number,
): Tick | undefined {
  let best: Tick | undefined
  let distance = Infinity
  for (const place of places) {
    const off = Math.abs(xOf(place) - x)
    if (off < distance) {
      best = place
      distance = off
    }
  }
  return best
}

export function roomAt(
  places: readonly { readonly tick: Tick; readonly empty: boolean }[],
  x: number,
  xOf: (tick: Tick) => number,
  { start, end, lead }: { start: number; end: number; lead: number },
): Tick | undefined {
  const sorted = [...places].sort((a, b) => a.tick - b.tick)
  return sorted.find((place, i) => {
    if (!place.empty) return false
    const next = sorted[i + 1]
    const from = i === 0 ? start : xOf(place.tick) - lead
    const to = next ? xOf(next.tick) - lead : end
    return x >= from && x < to
  })?.tick
}
