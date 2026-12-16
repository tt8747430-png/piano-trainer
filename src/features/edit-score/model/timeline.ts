import { barsOf, type Draft } from '@/entities/piece'
import type { BarRange } from './bars'
import type { TickSpan } from './state'

export function barsSpan(draft: Draft, { from, to }: BarRange): TickSpan | null {
  const bars = barsOf(draft).slice(from, to + 1)
  const first = bars[0]
  const last = bars.at(-1)
  return first && last ? { from: first.start, to: last.start + last.bar.ticks } : null
}
