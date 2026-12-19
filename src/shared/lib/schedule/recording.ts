import { TICKS_PER_BEAT, type Tick } from '@/shared/lib/music'
import type { Pass } from './loop'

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
  pace(tick: Tick): number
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
  const legAt = (tick: Tick): number => marks.findLastIndex((mark) => mark.tick <= tick)
  return {
    secondsAt(tick) {
      const index = legAt(tick)
      const from = marks[index]
      if (!from) return first.at - (first.tick - tick) * steady
      return from.at + (tick - from.tick) * paceAfter(index)
    },
    pace: (tick) => {
      const index = legAt(tick)
      return index < 0 ? steady : paceAfter(index)
    },
    ticks: marks.map((mark) => mark.tick),
  }
}

const SAME_RATE = 1e-9

export function recordingPlay(
  { recording, semitones, tempo, bars }: RecordingAlong,
  pass: Pass,
): RecordingPlay {
  const map = syncMap(syncMarks(recording.sync, bars), tempo)
  const perTick = 60 / (pass.tempo * TICKS_PER_BEAT)
  const scoreAt = (tick: Tick) => pass.start + pass.musicStart + (tick - pass.fromTick) * perTick
  const rateAt = (tick: Tick) => map.pace(tick) / perTick
  const opening = map.secondsAt(pass.fromTick)
  const rate = rateAt(pass.fromTick)
  const lead = Math.min(pass.musicStart, opening / rate)
  const first: RecordingLeg = {
    at: pass.start + pass.musicStart - lead,
    offset: opening - lead * rate,
    rate,
  }
  const legs = map.ticks
    .filter((tick) => tick > pass.fromTick && tick < pass.toTick)
    .reduce<RecordingLeg[]>(
      (played, tick) => {
        const next = rateAt(tick)
        const last = played.at(-1) ?? first
        return Math.abs(next - last.rate) <= SAME_RATE * last.rate
          ? played
          : [...played, { at: scoreAt(tick), offset: map.secondsAt(tick), rate: next }]
      },
      [first],
    )
  return { legs, until: pass.start + pass.end, semitones }
}

export const recordingShifted = (recording: Recording, seconds: number): Recording =>
  seconds === 0
    ? recording
    : { ...recording, sync: recording.sync.map((point) => ({ ...point, at: point.at - seconds })) }
