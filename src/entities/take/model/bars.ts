import { beatsPerBar } from '@/shared/lib/music'
import { LONGEST_TAKE_MS, type Take } from './types'

export const barMs = (take: Pick<Take, 'meter' | 'tempo'>): number =>
  (beatsPerBar(take.meter) * 60_000) / take.tempo

export const takeBarCount = (take: Pick<Take, 'bars'>): number => Math.max(1, take.bars.length - 1)

export const takeBarStart = (take: Pick<Take, 'bars'>, bar: number): number => take.bars[bar] ?? 0

export function keepBars(take: Take, first: number, last: number): Take {
  const count = takeBarCount(take)
  if (!(
    Number.isInteger(first) &&
    Number.isInteger(last) &&
    0 <= first &&
    first <= last &&
    last < count
  ))
    throw new RangeError(`Bars ${first}–${last} are not in a take of ${count}`)
  const start = takeBarStart(take, first)
  const end = Math.min(take.bars[last + 1] ?? take.length, LONGEST_TAKE_MS)
  return {
    ...take,
    notes: take.notes
      .filter((note) => note.at >= start && note.at < end)
      .map((note) => ({ ...note, at: note.at - start, held: Math.min(note.held, end - note.at) })),
    pedals: take.pedals
      .filter((press) => press.up > start && press.down < end)
      .map((press) => ({
        ...press,
        down: Math.max(press.down, start) - start,
        up: Math.min(press.up, end) - start,
      })),
    length: end - start,
    bars: take.bars.slice(first, last + 2).map((at) => at - start),
    fromBar: take.fromBar + first,
  }
}
