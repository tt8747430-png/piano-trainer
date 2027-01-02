import { tempoChangeTick, type MidBarline, type TempoChange, type Tick } from '@piano/music'
import { barsOf, type Draft, type DraftBar } from '@/entities/piece'

interface BarAt {
  readonly start: Tick
  readonly bar: DraftBar
}

type Moved = (tick: Tick) => Tick | null

interface TimeMove {
  readonly chords: Moved
  readonly marks: Moved
}

interface Timed {
  readonly chords: DraftBar['chords']
  readonly tempos: readonly TempoChange[]
  readonly barlines: readonly MidBarline[]
}

const STAYS: TimeMove = { chords: (tick) => tick, marks: (tick) => tick }

export function timedIn(bars: readonly BarAt[], move: TimeMove = STAYS): Timed {
  const placed = <T>(items: readonly T[], at: (item: T) => Tick, moved: Moved) =>
    items.flatMap((item) => {
      const tick = moved(at(item))
      return tick === null ? [] : [{ item, tick }]
    })
  return {
    chords: bars.flatMap(({ start, bar }) =>
      placed(bar.chords, ({ at }) => start + at, move.chords).map(({ item, tick }) => ({
        ...item,
        at: tick,
      })),
    ),
    tempos: bars.flatMap(({ start, bar }) =>
      placed(bar.tempoChanges ?? [], (change) => start + tempoChangeTick(change), move.marks).map(
        ({ item, tick }) => ({ ...item, at: tick }),
      ),
    ),
    barlines: bars.flatMap(({ start, bar }) =>
      placed(bar.midBarlines ?? [], ({ at }) => start + at, move.marks).map(({ item, tick }) => ({
        ...item,
        at: tick,
      })),
    ),
  }
}

function playedAlike(chords: DraftBar['chords']): DraftBar['chords'] {
  const method = chords.find((chord) => chord.method)?.method
  return method === undefined ? chords : chords.map((chord) => ({ method, ...chord }))
}

export function withTimed(
  { tempoChanges: _tempos, midBarlines: _barlines, ...bar }: DraftBar,
  start: Tick,
  { chords, tempos, barlines }: Timed,
): DraftBar {
  const inBar = <T>(items: readonly T[], at: (item: T) => Tick): T[] => {
    const here = items.filter((item) => at(item) >= start && at(item) < start + bar.ticks)
    return here.filter((item, i) => here.findLastIndex((each) => at(each) === at(item)) === i)
  }
  const tempoChanges = inBar(tempos, tempoChangeTick).map(({ at = 0, ...change }) =>
    at === start ? change : { ...change, at: at - start },
  )
  const midBarlines = inBar(barlines, ({ at }) => at)
    .filter(({ at }) => at > start)
    .map((line) => ({ ...line, at: line.at - start }))
  return {
    ...bar,
    chords: playedAlike(inBar(chords, ({ at }) => at)).map((chord) => ({
      ...chord,
      at: chord.at - start,
    })),
    ...(tempoChanges.length > 0 ? { tempoChanges } : {}),
    ...(midBarlines.length > 0 ? { midBarlines } : {}),
  }
}

export const resizedBar = (bar: DraftBar, ticks: Tick, move: TimeMove = STAYS): DraftBar =>
  withTimed({ ...bar, ticks }, 0, timedIn([{ start: 0, bar }], move))

export function timeMovedInBars(draft: Draft, move: TimeMove): Draft {
  const timed = timedIn(barsOf(draft), move)
  return withEveryBar(draft, (bar, _index, start) => withTimed(bar, start, timed))
}

export const lastTimedTick = (draft: Draft, from: Tick): Tick | null => {
  const { chords, tempos, barlines } = timedIn(barsOf(draft))
  const ticks = [...chords, ...tempos, ...barlines].map(({ at = 0 }) => at)
  const later = ticks.filter((tick) => tick >= from)
  return later.length > 0 ? Math.max(...later) : null
}

export function withEveryBar(
  draft: Draft,
  change: (bar: DraftBar, index: number, start: Tick) => DraftBar,
): Draft {
  let index = 0
  let start = 0
  return {
    ...draft,
    sections: draft.sections.map((section) => ({
      ...section,
      systems: section.systems.map((system) =>
        system.map((bar) => {
          const changed = change(bar, index, start)
          index += 1
          start += bar.ticks
          return changed
        }),
      ),
    })),
  }
}
