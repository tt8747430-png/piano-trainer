import { TICKS_PER_BEAT, type Midi, type Tick } from '@piano/music'

interface Onset {
  readonly tick: Tick
  readonly keys: readonly Midi[]
}

interface Moment {
  readonly tick: Tick
  readonly time: number
}

export interface Follower {
  readonly onsets: readonly Onset[]
  readonly at: number
  readonly heard: ReadonlySet<Midi>
  readonly from: Moment
  readonly setPace: number
  readonly pace: number
}

const LOOK_AHEAD = 2
const PAUSE = 2.5
const TRUST = 0.5
const SLOWEST = 2
const FASTEST = 0.6

const clamp = (value: number, least: number, most: number) => Math.min(most, Math.max(least, value))

export const followerAt = (onsets: readonly Onset[], tempo: number, from: Moment): Follower => {
  const pace = 60 / (tempo * TICKS_PER_BEAT)
  return { onsets, at: -1, heard: new Set(), from, setPace: pace, pace }
}

export function followNote(follower: Follower, key: Midi, time: number): Follower {
  const { onsets, at, heard, from, setPace, pace } = follower
  const here = onsets[at]
  if (here?.keys.includes(key) && !heard.has(key))
    return { ...follower, heard: new Set([...heard, key]) }
  const ahead = onsets
    .slice(at + 1, at + 1 + LOOK_AHEAD)
    .findIndex((onset) => onset.keys.includes(key))
  if (ahead === -1) return follower
  const reached = at + 1 + ahead
  const tick = onsets[reached]?.tick ?? from.tick
  const moved = { ...follower, at: reached, heard: new Set([key]), from: { tick, time } }
  const written = tick - from.tick
  if (!here || written <= 0) return moved
  const played = (time - from.time) / written
  if (played > pace * PAUSE) return moved
  const trust = TRUST * Math.min(1, written / TICKS_PER_BEAT)
  return {
    ...moved,
    pace: clamp(pace + (played - pace) * trust, setPace * FASTEST, setPace * SLOWEST),
  }
}

export const reachedTick = ({ onsets, at, from, pace }: Follower, time: number): Tick =>
  Math.min(onsets[at + 1]?.tick ?? Infinity, from.tick + Math.max(0, time - from.time) / pace)

export const soundsAt = ({ from, pace }: Follower, tick: Tick): number =>
  from.time + (tick - from.tick) * pace
