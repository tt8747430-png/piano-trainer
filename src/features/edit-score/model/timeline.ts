import { parseKey, type Chord, type Key, type Meter, type Tick } from '@/shared/lib/music'
import type { BarRange } from './bars'
import type { Draft, DraftBar, DraftChord } from './draft'
import type { TickSpan } from './state'

export interface PlacedBar {
  readonly index: number
  readonly section: number
  readonly line: number
  readonly start: Tick
  readonly bar: DraftBar
}

export function barsOf(draft: Draft): PlacedBar[] {
  const placed: PlacedBar[] = []
  let start = 0
  draft.sections.forEach((section, s) =>
    section.lines.forEach((line, l) =>
      line.forEach((bar) => {
        placed.push({ index: placed.length, section: s, line: l, start, bar })
        start += bar.ticks
      }),
    ),
  )
  return placed
}

export const startsIn = (tick: Tick, { start, bar }: PlacedBar): boolean =>
  tick >= start && tick < start + bar.ticks

export function barsSpan(draft: Draft, { from, to }: BarRange): TickSpan | null {
  const bars = barsOf(draft).slice(from, to + 1)
  const first = bars[0]
  const last = bars.at(-1)
  return first && last ? { from: first.start, to: last.start + last.bar.ticks } : null
}

export const totalTicks = (draft: Draft): Tick =>
  draft.sections.reduce(
    (sum, section) => sum + section.lines.flat().reduce((ticks, bar) => ticks + bar.ticks, 0),
    0,
  )

export function barAt(draft: Draft, tick: Tick): PlacedBar {
  const bars = barsOf(draft)
  const found = bars.findLast((placed) => placed.start <= tick) ?? bars[0]
  if (!found) throw new RangeError('A draft always has a bar')
  return found
}

export function chordAt(draft: Draft, tick: Tick): Chord | undefined {
  const { start, bar } = barAt(draft, tick)
  return bar.chords.findLast((placed) => placed.at <= tick - start)?.chord
}

export function chordPlacedAt(draft: Draft, tick: Tick): DraftChord | undefined {
  const { start, bar } = barAt(draft, tick)
  return bar.chords.find((placed) => placed.at === tick - start)
}

export const chordWrittenAt = (draft: Draft, tick: Tick): Chord | undefined =>
  chordPlacedAt(draft, tick)?.chord

export function chordsAt(bar: DraftBar): (DraftChord & { readonly ticks: Tick })[] {
  return bar.chords.map((chord, i) => ({
    ...chord,
    ticks: (bar.chords[i + 1]?.at ?? bar.ticks) - chord.at,
  }))
}

export function sectionKey(draft: Draft, section: number): Key {
  const written = draft.sections[section]?.heading.key
  return (written === undefined ? null : parseKey(written)) ?? draft.key
}

export const keyAt = (draft: Draft, tick: Tick): Key =>
  sectionKey(draft, barAt(draft, tick).section)

export const sectionMeter = (draft: Draft, section: number): Meter =>
  draft.sections[section]?.heading.meter ?? draft.meter

export const meterAt = (draft: Draft, tick: Tick): Meter =>
  sectionMeter(draft, barAt(draft, tick).section)
