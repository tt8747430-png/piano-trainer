import { sameKey, sameTime, type Key } from '@piano/music'
import type { DrawnAs, Measure, RestEvent, Score, ScoreEvent } from './types'
import { ticksOf } from './values'

function musicOf(measure: Measure): string {
  const from = (event: ScoreEvent) => ({
    ...(event.kind === 'notes' ? { ...event, lyrics: undefined } : event),
    tick: event.tick - measure.startTick,
    ...(event.tupletAt === undefined ? {} : { tupletAt: event.tupletAt - measure.startTick }),
  })
  const staves = Object.entries(measure.staves).map(([staff, voices]) => [
    staff,
    (voices ?? []).map((voice) => ({ ...voice, events: voice.events.map(from) })),
  ])
  return JSON.stringify([
    measure.ticks,
    measure.time,
    measure.key,
    measure.clefs,
    measure.transpositions,
    measure.switches?.map((each) => ({ ...each, tick: each.tick - measure.startTick })),
    staves,
    measure.ossia,
  ])
}

const same = (a: Measure | undefined, b: Measure | undefined) =>
  a !== undefined && b !== undefined && musicOf(a) === musicOf(b)

export const isBareRest = (event: ScoreEvent): event is RestEvent =>
  event.kind === 'rest' && event.marks === undefined && event.within === undefined

export function barRestOf(
  events: readonly ScoreEvent[],
  measure: Measure,
  meter: Score['meter'],
): RestEvent | undefined {
  const [first] = events
  if (first?.kind !== 'rest' || first.tick !== measure.startTick) return undefined
  const full = measure.time.count * ticksOf({ value: measure.time.unit, dots: 0 }, meter)
  const silent = events.every(
    (event) =>
      event.kind === 'rest' &&
      !event.hidden &&
      !event.consolidated &&
      event.tupletAt === undefined &&
      (event === first || isBareRest(event)),
  )
  return measure.ticks === full && silent && !measure.midBarlines ? first : undefined
}

const isEmpty = (measure: Measure) =>
  measure.ossia === undefined &&
  measure.midBarlines === undefined &&
  measure.tempoChanges === undefined &&
  Object.values(measure.staves).every((voices) =>
    (voices ?? []).every((voice) => voice.events.every(isBareRest)),
  )

const inOneKey = (a: Key | undefined, b: Key | undefined) =>
  a === b || (a !== undefined && b !== undefined && sameKey(a, b))

const startsAnew = (measure: Measure, before: Measure) =>
  measure.repeatStart !== undefined ||
  measure.ending !== undefined ||
  measure.segno !== undefined ||
  measure.rehearsalMark !== undefined ||
  measure.coda !== undefined ||
  measure.frameBreak !== undefined ||
  measure.tempo !== undefined ||
  measure.heading !== undefined ||
  measure.barRepeat !== undefined ||
  measure.multiRest !== undefined ||
  measure.counted !== undefined ||
  measure.numberFrom !== undefined ||
  !inOneKey(measure.key, before.key) ||
  JSON.stringify(measure.clefs) !== JSON.stringify(before.clefs) ||
  JSON.stringify(measure.transpositions) !== JSON.stringify(before.transpositions) ||
  !sameTime(measure.time, before.time)

const endsRun = (measure: Measure) =>
  measure.barline !== undefined ||
  measure.jump !== undefined ||
  measure.fine !== undefined ||
  measure.barFermata !== undefined ||
  measure.toCoda !== undefined

export function drawnAs(measures: readonly Measure[], consolidate = false): Measure[] {
  const drawn: (DrawnAs | undefined)[] = measures.map(() => undefined)
  measures.forEach((measure, i) => {
    if (measure.barRepeat === 1 && same(measure, measures[i - 1])) drawn[i] = 'repeat'
    for (const length of [2, 4] as const) {
      const run = Array.from({ length }, (_, part) => i + part)
      if (
        measure.barRepeat === length &&
        run.every((at) => same(measures[at], measures[at - length]))
      )
        for (const at of run) drawn[at] = length === 2 ? 'repeat2' : 'repeat4'
    }
    const resting = measure.multiRest ?? (consolidate ? measures.length : undefined)
    const plain = !consolidate || measure.chords.length === 0
    if (resting !== undefined && drawn[i] === undefined && plain && isEmpty(measure)) {
      let end = i + 1
      while (end < i + resting) {
        const next = measures[end]
        const before = measures[end - 1]
        if (
          !next ||
          !before ||
          !isEmpty(next) ||
          (consolidate && next.chords.length > 0) ||
          startsAnew(next, before) ||
          endsRun(before)
        )
          break
        end += 1
      }
      if (end - i >= 2) for (let at = i; at < end; at += 1) drawn[at] = at === i ? 'rest' : 'restOn'
    }
  })
  return measures.map((measure, i) => {
    const as = drawn[i]
    if (as === measure.drawn) return measure
    if (as !== undefined) return { ...measure, drawn: as }
    const { drawn: _was, ...plain } = measure
    return plain
  })
}
