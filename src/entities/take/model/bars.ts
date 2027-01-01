import type { Performance } from '@piano/music/arrangement'
import { onBeatMs } from './on-beat'
import { LONGEST_TAKE_MS, type Take } from './types'

export const takeBarCount = (take: Pick<Take, 'bars'>): number => Math.max(1, take.bars.length - 1)

export const takeBarStart = (take: Pick<Take, 'bars'>, bar: number): number => take.bars[bar] ?? 0

export const takeWrittenBar = (take: Pick<Take, 'fromBar' | 'written'>, bar: number): number =>
  take.written?.[bar] ?? take.fromBar - 1 + bar

export const writtenBars = (bars: Performance['bars'], from: number, count: number): number[] =>
  bars.slice(from, from + count).map((bar, at) => bar.written ?? from + at)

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
  const early = onBeatMs(take.tempo)
  const notesEnd = last === count - 1 ? end : end - early
  return {
    ...take,
    notes: take.notes
      .filter((note) => note.at >= start - early && note.at < notesEnd)
      .map((note) => {
        const at = Math.max(note.at, start)
        return { ...note, at: at - start, held: Math.min(note.at + note.held, end) - at }
      }),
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
    ...(take.written ? { written: take.written.slice(first, last + 1) } : {}),
  }
}
