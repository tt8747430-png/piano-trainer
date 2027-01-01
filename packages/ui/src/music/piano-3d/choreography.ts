import { noteFingers, type PerformanceNote } from '@piano/music/arrangement'
import { FINGERS, isBlackKey, type Finger, type Hand, type Midi, type Tick } from '@piano/music'
import type { KeyMarks, KeyStates } from '../piano-keyboard/key-look'
import { fingerName, restingPlace } from './fingers'
import { handIn, KEY, keyX } from './keys'
import type { FingerAim } from './poses'

export const NO_KEYS: ReadonlySet<Midi> = new Set()
export const SIDES = ['rh', 'lh'] as const

interface FingeredKey {
  readonly key: Midi
  readonly finger: Finger
}

interface FingeredNote extends FingeredKey {
  readonly start: Tick
  readonly end: Tick
}

interface HandPlace {
  readonly tick: Tick
  readonly freeFrom: Tick
  readonly x: number
  readonly depth: number
}

interface HandPart {
  readonly side: Hand
  readonly places: readonly HandPlace[]
  readonly fingers: readonly { readonly finger: Finger; readonly notes: readonly FingeredNote[] }[]
}

export interface Choreography {
  readonly rh: HandPart | null
  readonly lh: HandPart | null
  readonly apart: number
}

const REACH: Readonly<Record<Finger, readonly [number, number]>> = {
  1: [-3, 2.5],
  2: [-1.5, 1.5],
  3: [-1.5, 1.5],
  4: [-1.5, 1.5],
  5: [-1.75, 2],
}

function handPlace(side: Hand, held: readonly FingeredKey[]): number {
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

const depthFor = (held: readonly FingeredKey[]) =>
  Math.min(
    0,
    ...held.filter(({ key }) => isBlackKey(key)).map(({ finger }) => handIn(fingerName(finger))),
  )

function placesOf(side: Hand, notes: readonly FingeredNote[]): readonly HandPlace[] {
  const places: HandPlace[] = []
  let held: readonly FingeredNote[] = []
  let freeFrom = 0
  for (const [i, note] of notes.entries()) {
    const tick = note.start
    held = [...held, note].filter(({ end }) => end > tick)
    freeFrom = Math.max(freeFrom, note.end)
    if (notes[i + 1]?.start === tick) continue
    places.push({ tick, freeFrom, x: handPlace(side, held), depth: depthFor(held) })
  }
  return places
}

function partOf(
  side: Hand,
  notes: readonly PerformanceNote[],
  fingers: ReturnType<typeof noteFingers>,
): HandPart | null {
  const played = notes
    .filter((note) => note.hand === side && !note.silent)
    .toSorted((a, b) => a.startTick - b.startTick || a.midi - b.midi)
  if (played.length === 0) return null
  const fingered: FingeredNote[] = played.map((note) => ({
    key: note.midi,
    finger: fingers.get(note) ?? 3,
    start: note.startTick,
    end: note.startTick + note.durationTicks,
  }))
  return {
    side,
    places: placesOf(side, fingered),
    fingers: FINGERS.map((finger) => ({
      finger,
      notes: fingered.filter((note) => note.finger === finger),
    })),
  }
}

export function choreograph(notes: readonly PerformanceNote[]): Choreography {
  const fingers = noteFingers(notes)
  const rh = partOf('rh', notes, fingers)
  const lh = partOf('lh', notes, fingers)
  const others = notes.filter((note) => note.hand === 'staff' && !note.silent)
  return { rh, lh, apart: widestApart([rh, lh], others) }
}

function widestApart(
  hands: readonly (HandPart | null)[],
  others: readonly PerformanceNote[],
): number {
  const parts = hands.filter((part) => part !== null)
  const standing = (part: HandPart, tick: number) =>
    part.places[
      Math.max(
        0,
        lastAtOrBefore(part.places, (place) => place.tick, tick),
      )
    ]?.x ?? 0
  const widest = (tick: Tick, at: readonly number[] = []) => {
    const all = [...parts.map((part) => standing(part, tick)), ...at]
    return Math.max(...all) - Math.min(...all)
  }
  return Math.max(
    0,
    ...parts.flatMap(({ places }) => places.map(({ tick }) => widest(tick))),
    ...others.map((note) => widest(note.startTick, [keyX(note.midi)])),
  )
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

const MOTION = {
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
  const free = tick >= here.freeFrom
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

const reaching = (side: Hand, x: number, { key, finger }: FingeredKey) => ({
  dx: keyX(key) - (x + restingPlace(side, finger) * KEY.width),
  black: isBlackKey(key) ? 1 : 0,
})

export type Stand = readonly FingeredKey[]

export function standsOf(marks: KeyMarks, side: Hand): readonly Stand[] {
  const fingered = [...marks]
    .flatMap(([key, { finger, state }]) =>
      finger?.hand === side && !state ? [{ key, finger: finger.number }] : [],
    )
    .toSorted((a, b) => a.key - b.key)
  const stands: FingeredKey[][] = []
  for (const each of fingered) {
    const stand = stands.at(-1)
    const last = stand?.at(-1)
    const goesOn = last && (side === 'rh' ? each.finger > last.finger : each.finger < last.finger)
    if (stand && goesOn) stand.push(each)
    else stands.push([each])
  }
  return stands
}

export type Stands = Readonly<Partial<Record<Hand, Stand>>>

const holds = (stand: Stand, down: ReadonlySet<Midi>) => stand.some(({ key }) => down.has(key))

export function standsIn({ marks, down = NO_KEYS }: KeyStates, before: Stands = {}): Stands {
  if (!marks) return {}
  return Object.fromEntries(
    SIDES.flatMap((side) => {
      const places = standsOf(marks, side)
      const first = before[side]?.[0]
      const stand =
        places.find((place) => holds(place, down)) ??
        places.find((place) => place[0]?.key === first?.key) ??
        places[0]
      return stand ? [[side, stand] as const] : []
    }),
  )
}

export const standsApart = ({ rh, lh }: Stands): number =>
  rh && lh ? Math.max(0, handPlace('rh', rh) - handPlace('lh', lh)) : 0

export function standingPose(side: Hand, stand: Stand, down: ReadonlySet<Midi>): HandPose {
  const x = handPlace(side, stand)
  const at = FINGERS.map((finger) => stand.find((each) => each.finger === finger) ?? null)
  const holding = at.map((each) => each && reaching(side, x, each))
  return {
    x,
    depth: depthFor(stand),
    lift: 0,
    keys: new Map(stand.filter(({ key }) => down.has(key)).map(({ key }) => [key, 1])),
    fingers: at.map((each, i): FingerAt => {
      const aim = holding[i]
      return each && aim
        ? { ...aim, press: down.has(each.key) ? 1 : 0, key: each.key }
        : { ...hanging(holding, i), press: 0, key: null }
    }),
  }
}

export function handPose(part: HandPart, tick: number, perSecond: number): HandPose {
  const { x, depth, lift } = placeAt(part, tick, perSecond)
  const keys = new Map<Midi, number>()
  const toward = (finger: Finger, key: Midi) => reaching(part.side, x, { key, finger })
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
