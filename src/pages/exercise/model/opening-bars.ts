import type { Performance } from '@/shared/lib/arrangement'
import { notate, type Measure, type Score, type TimedMusic } from '@/shared/lib/notation'

function barsBetween(performance: Performance, from: number, to: number): TimedMusic {
  const start = performance.bars[from]?.startTick ?? 0
  const end = performance.bars[to]?.startTick ?? performance.totalTicks
  const within = (tick: number) => tick >= start && tick < end
  return {
    ...performance,
    plain: true,
    timeHidden: true,
    bars: performance.bars
      .slice(from, to)
      .map((bar) => ({ ...bar, startTick: bar.startTick - start })),
    notes: performance.notes
      .filter((each) => within(each.startTick))
      .map((each) => ({ ...each, startTick: each.startTick - start })),
    chords: performance.chords
      .filter((each) => within(each.startTick))
      .map((each) => ({ ...each, startTick: each.startTick - start })),
    pedal: performance.pedal
      .filter((each) => within(each.tick))
      .map((each) => ({ ...each, tick: each.tick - start })),
  }
}

interface OpeningSystem {
  readonly music: TimedMusic
  readonly score: Score
  readonly from: number
}

type Staff = 'treble' | 'bass'

const CLEF_ROOM = 40
const NOTE_ROOM = 16
const CHORD_FROM = 2
const CHORD_ROOM = 28
const SIGN_ROOM = 12

function barRoom(bar: Measure, staff: Staff): number {
  const places = new Map<number, number>()
  for (const { events } of bar.staves[staff] ?? [])
    for (const event of events) {
      if (event.kind !== 'notes') continue
      const signed = event.notes.some((each) => each.accidental !== null)
      const wide =
        (event.notes.length > CHORD_FROM ? CHORD_ROOM : NOTE_ROOM) + (signed ? SIGN_ROOM : 0)
      places.set(event.tick, Math.max(places.get(event.tick) ?? 0, wide))
    }
  return [...places.values()].reduce((sum, wide) => sum + wide, 0)
}

export function openingSystems(
  performance: Performance,
  {
    count,
    perSystem,
    room,
    staff,
  }: {
    readonly count: number
    readonly perSystem: number
    readonly room: number
    readonly staff: Staff
  },
): readonly OpeningSystem[] {
  const last = Math.min(count, performance.bars.length)
  const systemsOf = (bars: number) => {
    const systems: OpeningSystem[] = []
    for (let from = 0; from < last; from += bars) {
      const music = barsBetween(performance, from, Math.min(from + bars, last))
      systems.push({ music, score: notate(music), from })
    }
    return systems
  }
  const together = systemsOf(perSystem)
  const fits = together.every(
    ({ score }) =>
      score.measures.reduce((sum, bar) => sum + barRoom(bar, staff), CLEF_ROOM) <= room,
  )
  return fits ? together : systemsOf(1)
}
