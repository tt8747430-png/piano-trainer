import { TICKS_PER_BEAT, type Tick } from '@/shared/lib/music'
import type { Pass } from './loop'
import type { BeatTime } from './schedule'

export interface SyncPoint {
  readonly bar: number
  readonly beat?: number
  readonly at: number
}

export interface Recording {
  readonly id: string
  readonly name?: string
  readonly src: string
  readonly sync: readonly SyncPoint[]
  readonly tuning?: number
}

export const STANDARD_TUNING = 440

export const tuningOf = (recording: Recording | undefined): number =>
  recording?.tuning ?? STANDARD_TUNING

export interface RecordingAlong {
  readonly recording: Recording
  readonly semitones: number
  readonly tempo: number
  readonly bars: readonly Tick[]
}

interface RecordingLeg {
  readonly at: number
  readonly offset: number
  readonly rate: number
}

export interface RecordingPlay {
  readonly legs: readonly RecordingLeg[]
  readonly until: number
  readonly semitones: number
}

export interface SyncMark {
  readonly tick: Tick
  readonly at: number
}

export function syncMarks(sync: readonly SyncPoint[], bars: readonly Tick[]): SyncMark[] {
  const placed = sync
    .flatMap(({ bar, beat = 0, at }) => {
      const start = bars[bar - 1]
      return start === undefined || !Number.isFinite(at)
        ? []
        : [{ tick: start + beat * TICKS_PER_BEAT, at }]
    })
    .sort((a, b) => a.tick - b.tick)
  return placed.reduce<SyncMark[]>((kept, mark) => {
    const last = kept.at(-1)
    return !last || (mark.tick > last.tick && mark.at > last.at) ? [...kept, mark] : kept
  }, [])
}

export interface SyncMap {
  secondsAt(tick: Tick): number
  readonly ticks: readonly Tick[]
}

export function syncMap(marks: readonly SyncMark[], tempo: number): SyncMap {
  const steady = 60 / (tempo * TICKS_PER_BEAT)
  const first = marks[0] ?? { tick: 0, at: 0 }
  const paceAfter = (index: number): number => {
    const from = marks[index]
    const to = marks[index + 1] ?? from
    const before = marks[index - 1]
    if (from && to && to !== from) return (to.at - from.at) / (to.tick - from.tick)
    if (from && before) return (from.at - before.at) / (from.tick - before.tick)
    return steady
  }
  return {
    secondsAt(tick) {
      const index = marks.findLastIndex((mark) => mark.tick <= tick)
      const from = marks[index]
      if (!from) return first.at - (first.tick - tick) * steady
      return from.at + (tick - from.tick) * paceAfter(index)
    },
    ticks: marks.map((mark) => mark.tick),
  }
}

const SAME_RATE = 1e-6

function withMarks(beats: readonly BeatTime[], ticks: readonly Tick[]): readonly BeatTime[] {
  return beats.flatMap((beat, index) => {
    const next = beats[index + 1]
    if (!next) return [beat]
    const each = (next.reached - beat.at) / (next.tick - beat.tick)
    const between = ticks
      .filter((tick) => tick > beat.tick && tick < next.tick)
      .map((tick) => {
        const at = beat.at + (tick - beat.tick) * each
        return { tick, reached: at, at }
      })
    return [beat, ...between]
  })
}

export function recordingPlay(
  { recording, semitones, tempo, bars }: RecordingAlong,
  pass: Pass,
): RecordingPlay {
  const map = syncMap(syncMarks(recording.sync, bars), tempo)
  const times = withMarks(pass.beats, map.ticks)
  const legs = times.reduce<RecordingLeg[]>((played, { tick, reached, at }, index) => {
    const next = times[index + 1]
    if (!next || next.reached <= at) return played
    const offset = map.secondsAt(tick)
    const rate = (map.secondsAt(next.tick) - offset) / (next.reached - at)
    const last = played.at(-1)
    const goesOn = last && reached === at && Math.abs(rate - last.rate) <= SAME_RATE * last.rate
    return goesOn ? played : [...played, { at: pass.start + at, offset, rate }]
  }, [])
  const until = pass.start + pass.end
  const [first, ...later] = legs
  if (!first) return { legs, until, semitones }
  const lead = Math.min(pass.musicStart, first.offset / first.rate)
  const opening = { ...first, at: first.at - lead, offset: first.offset - lead * first.rate }
  return { legs: [opening, ...later], until, semitones }
}

export const recordingShifted = (recording: Recording, seconds: number): Recording =>
  seconds === 0
    ? recording
    : { ...recording, sync: recording.sync.map((point) => ({ ...point, at: point.at - seconds })) }
