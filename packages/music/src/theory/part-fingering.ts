import { OCTAVE } from './octave'
import { HAND_SPAN, handFingers } from './chord-fingering'
import { FINGERS, type Finger, type Hand } from './fingering'
import { isBlackKey } from './keyboard'
import type { Midi } from './pitch'
import { TICKS_PER_BEAT } from './time'

const REACH: Readonly<Record<string, readonly [number, number, number, number, number, number]>> = {
  '1-2': [-5, -3, 1, 5, 8, 10],
  '1-3': [-4, -2, 3, 7, 10, 12],
  '1-4': [-3, -1, 5, 9, 12, 14],
  '1-5': [-1, 1, 7, 10, 13, HAND_SPAN],
  '2-3': [1, 1, 1, 2, 3, 5],
  '2-4': [1, 1, 3, 4, 5, 7],
  '2-5': [2, 2, 5, 6, 8, 10],
  '3-4': [1, 1, 1, 2, 2, 4],
  '3-5': [1, 1, 3, 4, 5, 7],
  '4-5': [1, 1, 1, 2, 3, 5],
}

const OUT_OF_REACH = 40
const HOP = 6
const HOP_WITHIN_REACH = 16
const THUMB_PASS = 1.5
const SWAP = 4
const BOOK_SHAPE = -2
const BREATH = TICKS_PER_BEAT / 2
const PATHS_KEPT = 3
const LEAP = 7
const SLIDE = 4
const EASE_AFTER_REST = 4
const EASE_OVER_LEAP = 2

type Limits = readonly [number, number, number, number, number, number]
const NO_REACH: Limits = [0, 0, 0, 0, 0, 0]

function reachOf(distance: number, a: Finger, b: Finger) {
  const [low, high, reach] = a < b ? [a, b, distance] : [b, a, -distance]
  return { low, reach, limits: REACH[`${low}-${high}`] ?? NO_REACH }
}

const hopOver = (distance: number) => (Math.abs(distance) <= OCTAVE ? HOP_WITHIN_REACH : HOP)

function step(from: number, a: Finger, to: number, b: Finger): number {
  const distance = to - from
  if (distance === 0) return a === b ? 0 : 2
  if (a === b) return hopOver(distance)
  const { low, reach, limits } = reachOf(distance, a, b)
  const [minPrac, minComf, minRel, maxRel, maxComf, maxPrac] = limits
  if (reach < 0 && low !== 1) return OUT_OF_REACH
  if (reach < minPrac || reach > maxPrac) return OUT_OF_REACH
  if (reach < 0) return THUMB_PASS - 0.15 * reach + 0.8 * (Math.max(a, b) - 2)
  const weakPair = a + b === 7 && Math.abs(a - b) === 1 ? 0.7 : 0
  return (
    weakPair +
    0.8 * Math.max(0, reach - maxComf, minComf - reach) +
    Math.max(0, reach - maxRel, minRel - reach)
  )
}

function shiftOver(from: number, a: Finger, to: number, b: Finger): number {
  const distance = to - from
  if (distance === 0) return a === b ? 0 : 2
  if (a === b) return 4
  const { reach, limits } = reachOf(distance, a, b)
  const [, minComf, , , maxComf] = limits
  const past = Math.max(0, reach - maxComf, minComf - reach)
  return past === 0 ? 0 : 1.2 + 0.9 * Math.min(4, past)
}

const place = (key: Midi, finger: Finger) => {
  const weak = finger === 4 ? 0.45 : finger === 5 ? 0.2 : 0
  return weak + (isBlackKey(key) ? (finger === 1 ? 6 : finger === 5 ? 3 : 0) : 0)
}

interface PartNote {
  readonly key: Midi
  readonly start: number
  readonly end: number
  readonly finger?: Finger | undefined
}

interface Shape {
  readonly fingers: readonly Finger[]
  readonly cost: number
}

interface Onset {
  readonly keys: readonly Midi[]
  readonly seen: readonly number[]
  readonly members: readonly (readonly number[])[]
  readonly start: number
  readonly ends: readonly number[]
  readonly shapes: readonly Shape[]
}

interface HeldKey {
  readonly seen: number
  readonly finger: Finger
  readonly end: number
}

interface Path {
  readonly cost: number
  readonly shape: Shape
  readonly before: Path | null
  readonly held: readonly HeldKey[]
}

const fingerSets = (count: number, from = 0): Finger[][] =>
  count === 0
    ? [[]]
    : FINGERS.slice(from).flatMap((finger) =>
        fingerSets(count - 1, finger).map((rest) => [finger, ...rest]),
      )

const FINGER_SETS = FINGERS.map((count) => fingerSets(count))

function shapesOf(
  keys: readonly Midi[],
  seen: readonly number[],
  written: readonly (Finger | undefined)[],
  hand: Hand,
): Shape[] {
  const books = hand === 'rh' ? handFingers(keys, hand) : handFingers(keys, hand).toReversed()
  const priced = (fingers: readonly Finger[]): Shape => {
    let cost = fingers.every((finger, i) => finger === books[i])
      ? BOOK_SHAPE * (keys.length - 1)
      : 0
    fingers.forEach((finger, i) => {
      const key = keys[i]
      const next = fingers[i + 1]
      if (key !== undefined) cost += place(key, finger) / keys.length
      if (next !== undefined) cost += step(seen[i] ?? 0, finger, seen[i + 1] ?? 0, next)
    })
    const [first] = fingers
    const last = fingers.at(-1)
    if (fingers.length > 2 && first && last)
      cost += step(seen[0] ?? 0, first, seen.at(-1) ?? 0, last)
    return { fingers, cost }
  }
  const agreeing = (FINGER_SETS[keys.length - 1] ?? []).filter((fingers) =>
    fingers.every((finger, i) => written[i] === undefined || written[i] === finger),
  )
  if (agreeing.length > 0) return agreeing.map(priced)
  return [{ fingers: keys.map((_, i) => written[i] ?? books[i] ?? 5), cost: 0 }]
}

function onsetsOf(notes: readonly PartNote[], hand: Hand): Onset[] {
  const byStart = new Map<number, Map<Midi, number[]>>()
  notes.forEach((note, i) => {
    const keys = byStart.get(note.start) ?? new Map<Midi, number[]>()
    keys.set(note.key, [...(keys.get(note.key) ?? []), i])
    byStart.set(note.start, keys)
  })
  return [...byStart]
    .sort(([a], [b]) => a - b)
    .map(([start, byKey]) => {
      const fromThumb = [...byKey].sort(([a], [b]) => (hand === 'rh' ? a - b : b - a))
      const keys = fromThumb.map(([key]) => key)
      const members = fromThumb.map(([, at]) => at)
      const seen = keys.map((key) => (hand === 'rh' ? key : -key))
      const written = members.map((at) => at.flatMap((i) => notes[i]?.finger ?? [])[0])
      return {
        keys,
        seen,
        members,
        start,
        ends: members.map((at) => Math.max(...at.map((i) => notes[i]?.end ?? start))),
        shapes: shapesOf(keys, seen, written, hand),
      }
    })
}

function moving(before: Onset, from: Shape, now: Onset, to: Shape): number {
  const chords = before.seen.length > 1 && now.seen.length > 1
  const between = (i: number, j: number) => {
    const [a, b] = [from.fingers.at(i) ?? 1, to.fingers.at(j) ?? 1]
    const [here, there] = [before.seen.at(i) ?? 0, now.seen.at(j) ?? 0]
    if (chords && a === b) return Math.min(HOP, 2 + Math.abs(there - here) / 4)
    return Math.min(hopOver(there - here), step(here, a, there, b))
  }
  if (before.seen.length === 1 && now.seen.length === 1) return between(0, 0)
  const again =
    before.seen.length === now.seen.length && now.seen.every((seen, i) => seen === before.seen[i])
  if (again) return SWAP * to.fingers.filter((finger, i) => finger !== from.fingers[i]).length
  const slides = chords
    ? 0
    : to.fingers.filter((finger, i) => {
        const at = from.fingers.indexOf(finger)
        return at > 0 && at < from.fingers.length - 1 && before.seen[at] !== now.seen[i]
      }).length
  return (between(0, 0) + between(-1, -1)) / 2 + SLIDE * slides
}

const leaps = (before: Onset, now: Onset): boolean =>
  before.seen.length === 1 &&
  now.seen.length === 1 &&
  Math.abs((now.seen[0] ?? 0) - (before.seen[0] ?? 0)) >= LEAP

function holding(held: readonly HeldKey[], now: Onset, shape: Shape): number {
  let cost = 0
  for (const { seen, finger } of held)
    shape.fingers.forEach((other, i) => {
      const at = now.seen[i] ?? seen
      if (at === seen) return
      cost += other === finger ? OUT_OF_REACH : step(seen, finger, at, other)
    })
  return cost
}

function keepingPlace(
  earlier: Onset | undefined,
  before: Onset,
  path: Path,
  now: Onset,
  shape: Shape,
): number {
  if (!earlier || !path.before) return 0
  if ([earlier, before, now].some((onset) => onset.seen.length > 1)) return 0
  const [from = 0, between = 0, to = 0] = [earlier, before, now].map((onset) => onset.seen[0])
  const [a = 1, b = 1, c = 1] = [path.before.shape, path.shape, shape].map((at) => at.fingers[0])
  const hops = step(from, a, between, b) >= HOP || step(between, b, to, c) >= HOP
  return hops ? 0 : shiftOver(from, a, to, c)
}

const heldAfter = (held: readonly HeldKey[], onset: Onset, shape: Shape): HeldKey[] => [
  ...held,
  ...onset.seen.map((seen, i) => ({
    seen,
    finger: shape.fingers[i] ?? 1,
    end: onset.ends[i] ?? onset.start,
  })),
]

const WHITE_STEPS = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6] as const
const whiteStep = (key: Midi) => 7 * Math.floor(key / OCTAVE) + (WHITE_STEPS[key % OCTAVE] ?? 0)

const agrees = (notes: readonly PartNote[], fingers: readonly Finger[]) =>
  notes.every(({ finger }, i) => finger === undefined || finger === fingers[i])

const DEGREE_ABOVE: ReadonlyMap<number, number> = new Map([
  [0, 0],
  [1, 1],
  [2, 1],
  [3, 2],
  [4, 2],
  [5, 3],
  [7, 4],
])

function overWrittenFinger(notes: readonly PartNote[], hand: Hand): Finger[] | null {
  const anchor = notes.find(({ finger }) => finger !== undefined)
  if (!anchor) return null
  const fromBottom = hand === 'rh' ? FINGERS : FINGERS.toReversed()
  const keys = new Set(notes.map(({ key }) => key)).size
  for (const up of DEGREE_ABOVE.keys()) {
    const bottom = anchor.key - up
    const fingers = notes.flatMap(
      ({ key }) => fromBottom[DEGREE_ABOVE.get(key - bottom) ?? FINGERS.length] ?? [],
    )
    const still = fingers.length === notes.length && new Set(fingers).size === keys
    if (still && agrees(notes, fingers)) return fingers
  }
  return null
}

function inOnePosition(notes: readonly PartNote[], hand: Hand): Finger[] | null {
  const keys = [...new Set(notes.map(({ key }) => key))].sort((a, b) => a - b)
  const [lowest] = keys
  const highest = keys.at(-1)
  if (lowest === undefined || highest === undefined) return null
  if (isBlackKey(lowest) || isBlackKey(highest)) return null
  if (whiteStep(highest) - whiteStep(lowest) !== FINGERS.length - 1) return null
  if (new Set(keys.map(whiteStep)).size < keys.length) return null
  const fingers = notes.map(({ key }) => {
    const fromThumb =
      hand === 'rh' ? whiteStep(key) - whiteStep(lowest) : whiteStep(highest) - whiteStep(key)
    return FINGERS[fromThumb] ?? 1
  })
  return agrees(notes, fingers) ? fingers : null
}

export function fingerPart(notes: readonly PartNote[], hand: Hand): Finger[] {
  const still = inOnePosition(notes, hand) ?? overWrittenFinger(notes, hand)
  if (still) return still
  const onsets = onsetsOf(notes, hand)
  const [first] = onsets
  if (!first) return []
  let paths: Path[] = first.shapes.map((shape) => ({
    cost: shape.cost,
    shape,
    before: null,
    held: heldAfter([], first, shape),
  }))
  for (let o = 1; o < onsets.length; o += 1) {
    const before = onsets[o - 1]
    const now = onsets[o]
    if (!before || !now) break
    const breathes = now.start - Math.max(...before.ends) >= BREATH
    const ease = breathes ? EASE_AFTER_REST : leaps(before, now) ? EASE_OVER_LEAP : 1
    const standing = paths.map((path) => path.held.filter(({ end }) => end > now.start))
    paths = now.shapes.flatMap((shape) =>
      paths
        .map((path, i): Path => {
          const held = standing[i] ?? []
          const moved =
            moving(before, path.shape, now, shape) +
            (breathes ? 0 : keepingPlace(onsets[o - 2], before, path, now, shape))
          return {
            cost: path.cost + shape.cost + moved / ease + holding(held, now, shape),
            shape,
            before: path,
            held,
          }
        })
        .sort((a, b) => a.cost - b.cost)
        .slice(0, PATHS_KEPT)
        .map((path) => ({ ...path, held: heldAfter(path.held, now, shape) })),
    )
  }
  const fingers: Finger[] = notes.map(() => 1)
  let path: Path | null = paths.reduce((best, each) => (each.cost < best.cost ? each : best))
  for (let o = onsets.length - 1; o >= 0 && path; o -= 1) {
    const { shape }: Path = path
    onsets[o]?.members.forEach((at, n) => {
      for (const i of at) fingers[i] = shape.fingers[n] ?? 1
    })
    path = path.before
  }
  return fingers
}
