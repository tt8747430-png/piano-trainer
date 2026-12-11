import type { PerformanceNote } from '@/shared/lib/arrangement'
import {
  FINGERS,
  fingerPart,
  isBlackKey,
  type Finger,
  type Midi,
  type Tick,
} from '@/shared/lib/music'
import { fingerName, restingPlace, type Side } from './fingers'
import { handIn, KEY, keyX } from './keys'
import type { FingerAim } from './poses'

interface FingeredNote {
  readonly key: Midi
  readonly finger: Finger
  readonly start: Tick
  readonly end: Tick
}

interface HandPlace {
  readonly tick: Tick
  readonly x: number
  readonly depth: number
}

export interface HandPart {
  readonly side: Side
  readonly notes: readonly FingeredNote[]
  readonly places: readonly HandPlace[]
  readonly fingers: readonly { readonly finger: Finger; readonly notes: readonly FingeredNote[] }[]
}

export interface Choreography {
  readonly rh: HandPart | null
  readonly lh: HandPart | null
}

const REACH: Readonly<Record<Finger, readonly [number, number]>> = {
  1: [-0.4, 2.5],
  2: [-1.5, 1.5],
  3: [-1.5, 1.5],
  4: [-1.5, 1.5],
  5: [-1.75, 1.25],
}

export function handPlace(side: Side, held: readonly { key: Midi; finger: Finger }[]): number {
  const sign = side === 'rh' ? 1 : -1
  let low = -Infinity
  let high = Infinity
  let sum = 0
  for (const { key, finger } of held) {
    const at = keyX(key) - restingPlace(side, finger) * KEY.width
    const [toThumb, away] = REACH[finger]
    const reaches = [at - sign * toThumb * KEY.width, at - sign * away * KEY.width]
    low = Math.max(low, Math.min(...reaches))
    high = Math.min(high, Math.max(...reaches))
    sum += at
  }
  if (held.length === 0) return 0
  const centre = sum / held.length
  return low <= high ? Math.min(high, Math.max(low, centre)) : (low + high) / 2
}

const depthFor = (held: readonly { key: Midi; finger: Finger }[]) =>
  Math.min(
    0,
    ...held.filter(({ key }) => isBlackKey(key)).map(({ finger }) => handIn(fingerName(finger))),
  )

const soundingAt = (notes: readonly FingeredNote[], tick: Tick) =>
  notes.filter((note) => note.start <= tick && note.end > tick)

function partOf(side: Side, notes: readonly PerformanceNote[]): HandPart | null {
  const played = notes
    .filter((note) => note.hand === side && !note.silent)
    .toSorted((a, b) => a.startTick - b.startTick || a.midi - b.midi)
  if (played.length === 0) return null
  const fingers = fingerPart(
    played.map((note) => ({
      key: note.midi,
      start: note.startTick,
      end: note.startTick + note.durationTicks,
      finger: note.finger,
    })),
    side,
  )
  const fingered: FingeredNote[] = played.map((note, i) => ({
    key: note.midi,
    finger: fingers[i] ?? 3,
    start: note.startTick,
    end: note.startTick + note.durationTicks,
  }))
  const ticks = [...new Set(fingered.map((note) => note.start))]
  const places = ticks.map((tick): HandPlace => {
    const held = soundingAt(fingered, tick)
    return { tick, x: handPlace(side, held), depth: depthFor(held) }
  })
  return {
    side,
    notes: fingered,
    places,
    fingers: FINGERS.map((finger) => ({
      finger,
      notes: fingered.filter((note) => note.finger === finger),
    })),
  }
}

export function choreograph(notes: readonly PerformanceNote[]): Choreography {
  return { rh: partOf('rh', notes), lh: partOf('lh', notes) }
}

export function handsApart({ rh, lh }: Choreography): number {
  if (!rh || !lh) return 0
  const standing = (part: HandPart, tick: number) =>
    part.places[
      Math.max(
        0,
        lastAtOrBefore(part.places, (place) => place.tick, tick),
      )
    ]?.x ?? 0
  let widest = 0
  for (const { tick } of [...rh.places, ...lh.places])
    widest = Math.max(widest, standing(rh, tick) - standing(lh, tick))
  return widest
}

interface FingerAt extends FingerAim {
  readonly key: Midi | null
}

export interface HandPose {
  readonly x: number
  readonly depth: number
  readonly lift: number
  readonly fingers: readonly FingerAt[]
  readonly keys: ReadonlyMap<Midi, number>
}

export const MOTION = {
  attack: 0.05,
  release: 0.07,
  glide: 0.16,
  approach: 0.22,
  relax: 0.15,
  lift: 0.012,
} as const

const smooth = (u: number) => {
  const t = Math.min(1, Math.max(0, u))
  return t * t * (3 - 2 * t)
}

function lastAtOrBefore<T>(list: readonly T[], at: (item: T) => number, tick: number): number {
  let low = 0
  let high = list.length - 1
  let found = -1
  while (low <= high) {
    const mid = (low + high) >> 1
    const item = list[mid]
    if (item !== undefined && at(item) <= tick) {
      found = mid
      low = mid + 1
    } else high = mid - 1
  }
  return found
}

function placeAt(part: HandPart, tick: number, perSecond: number) {
  const { places } = part
  const i = lastAtOrBefore(places, (place) => place.tick, tick)
  const here = places[Math.max(0, i)]
  const next = places[i + 1]
  if (!here) return { x: 0, depth: 0, lift: 0 }
  if (i < 0 || !next) return { x: here.x, depth: here.depth, lift: 0 }
  const window = Math.min(MOTION.glide * perSecond, (next.tick - here.tick) * 0.5)
  const u = smooth((tick - (next.tick - window)) / window)
  if (u <= 0) return { x: here.x, depth: here.depth, lift: 0 }
  const free = soundingAt(part.notes, tick).length === 0
  const travel = Math.abs(next.x - here.x)
  return {
    x: here.x + (next.x - here.x) * u,
    depth: here.depth + (next.depth - here.depth) * u,
    lift: free ? Math.min(MOTION.lift, travel * 0.3) * Math.sin(Math.PI * u) : 0,
  }
}

function hanging(
  holding: readonly ({ dx: number; black: number } | null)[],
  i: number,
): { dx: number; black: number } {
  let below = i - 1
  while (below >= 0 && !holding[below]) below -= 1
  let above = i + 1
  while (above < holding.length && !holding[above]) above += 1
  const low = holding[below]
  const high = holding[above]
  if (low && high) return mix(low, high, (i - below) / (above - below))
  const one = low ?? high
  if (!one) return { dx: 0, black: 0 }
  return mix({ dx: 0, black: 0 }, one, 0.5 ** Math.abs(i - (low ? below : above)))
}

export function handPose(part: HandPart, tick: number, perSecond: number): HandPose {
  const { x, depth, lift } = placeAt(part, tick, perSecond)
  const keys = new Map<Midi, number>()
  const toward = (finger: Finger, key: Midi) => ({
    dx: keyX(key) - (x + restingPlace(part.side, finger) * KEY.width),
    black: isBlackKey(key) ? 1 : 0,
  })
  const turns = part.fingers.map(({ finger, notes }) => {
    const i = lastAtOrBefore(notes, (note) => note.start, tick)
    const now = notes[i]
    return { finger, now, next: notes[i + 1], holds: now !== undefined && tick < now.end }
  })
  const holding = turns.map(({ finger, now, holds }) =>
    holds && now ? toward(finger, now.key) : null,
  )
  const fingers = turns.map(({ finger, now, next, holds }, at): FingerAt => {
    if (now && holds) {
      const length = now.end - now.start
      const attack = Math.min(MOTION.attack * perSecond, length * 0.5)
      const release = Math.min(MOTION.release * perSecond, length * 0.4)
      const press = Math.min(1, (tick - now.start) / attack, (now.end - tick) / release)
      keys.set(now.key, Math.max(keys.get(now.key) ?? 0, press))
      return { ...toward(finger, now.key), press, key: now.key }
    }
    const rest = hanging(holding, at)
    const after = now ? smooth((tick - now.end) / (MOTION.relax * perSecond)) : 1
    const from = now && after < 1 ? mix(toward(finger, now.key), rest, after) : rest
    const before = next ? smooth(1 - (next.start - tick) / (MOTION.approach * perSecond)) : 0
    const key = next && before > 0 ? next.key : now && after < 1 ? now.key : null
    return {
      ...(next && before > 0 ? mix(from, toward(finger, next.key), before) : from),
      press: 0,
      key,
    }
  })
  return { x, depth, lift, fingers, keys }
}

export function pressHeld(pose: HandPose, held: ReadonlySet<Midi>): HandPose {
  if (held.size === 0) return pose
  const keys = new Map(pose.keys)
  const fingers = pose.fingers.map((finger) => {
    if (finger.key === null || !held.has(finger.key)) return finger
    keys.set(finger.key, 1)
    return { ...finger, press: 1 }
  })
  return { ...pose, fingers, keys }
}

const mix = (
  a: { dx: number; black: number },
  b: { dx: number; black: number },
  share: number,
) => ({ dx: a.dx + (b.dx - a.dx) * share, black: a.black + (b.black - a.black) * share })
