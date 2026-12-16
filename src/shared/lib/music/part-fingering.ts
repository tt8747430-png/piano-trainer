import { handFingers } from './chord-fingering'
import type { Finger, Hand } from './fingering'
import { isBlackKey } from './keyboard'
import type { Midi } from './pitch'

const REACH: Readonly<Record<string, readonly [number, number, number, number, number, number]>> = {
  '1-2': [-5, -3, 1, 5, 8, 10],
  '1-3': [-4, -2, 3, 7, 10, 12],
  '1-4': [-3, -1, 5, 9, 12, 14],
  '1-5': [-1, 1, 7, 10, 13, 15],
  '2-3': [1, 1, 1, 2, 3, 5],
  '2-4': [1, 1, 3, 4, 5, 7],
  '2-5': [2, 2, 5, 6, 8, 10],
  '3-4': [1, 1, 1, 2, 2, 4],
  '3-5': [1, 1, 3, 4, 5, 7],
  '4-5': [1, 1, 1, 2, 3, 5],
}

const FINGERS: readonly Finger[] = [1, 2, 3, 4, 5]

const OUT_OF_REACH = 40

function step(from: number, a: Finger, to: number, b: Finger): number {
  const d = to - from
  if (d === 0) return a === b ? 0 : 2
  if (a === b) return 12
  const [low, high, reach] = a < b ? [a, b, d] : [b, a, -d]
  const [minPrac, minComf, minRel, maxRel, maxComf, maxPrac] = REACH[`${low}-${high}`] ?? [
    0, 0, 0, 0, 0, 0,
  ]
  if (reach < 0 && low !== 1) return OUT_OF_REACH
  if (reach < minPrac || reach > maxPrac) return OUT_OF_REACH
  let cost = 0
  if (reach > maxComf) cost += 2 * (reach - maxComf)
  if (reach < minComf) cost += 2 * (minComf - reach)
  if (reach > maxRel) cost += reach - maxRel
  if (reach < minRel) cost += minRel - reach
  return cost
}

const place = (key: Midi, finger: Finger) =>
  isBlackKey(key) ? (finger === 1 ? 3 : finger === 5 ? 1 : 0) : 0

export interface PartNote {
  readonly key: Midi
  readonly start: number
  readonly end: number
  readonly finger?: Finger | undefined
}

interface Shape {
  readonly fingers: readonly Finger[]
  readonly cost: number
}

function shapesOf(notes: readonly PartNote[], seen: readonly number[], hand: Hand): Shape[] {
  const written = notes.map((note) => note.finger)
  if (written.every((finger) => finger !== undefined)) return [{ fingers: written, cost: 0 }]
  const [only] = notes
  if (notes.length === 1 && only)
    return FINGERS.map((finger) => ({ fingers: [finger], cost: place(only.key, finger) }))
  const [one, two] = seen
  if (notes.length === 2 && one !== undefined && two !== undefined) {
    const shapes: Shape[] = []
    for (const a of FINGERS)
      for (const b of FINGERS) {
        const [low, high] = one < two ? [a, b] : [b, a]
        const fingers = [low, high]
        if (
          low >= high ||
          written.some((finger, i) => finger !== undefined && finger !== fingers[i])
        )
          continue
        const cost =
          step(Math.min(one, two), low, Math.max(one, two), high) +
          notes.reduce((sum, note, i) => sum + place(note.key, fingers[i] ?? 1), 0)
        if (cost < OUT_OF_REACH) shapes.push({ fingers, cost })
      }
    if (shapes.length > 0) return shapes
  }
  const books = handFingers(
    notes.map((note) => note.key),
    hand,
  )
  const outer: Finger = hand === 'rh' ? 5 : 1
  return [
    {
      fingers: notes.map((_, i) => written[i] ?? books[i] ?? outer),
      cost: 0,
    },
  ]
}

function nearest(
  from: readonly number[],
  to: readonly number[],
): { readonly i: number; readonly j: number } {
  let best = { i: 0, j: 0, d: Infinity }
  from.forEach((a, i) =>
    to.forEach((b, j) => {
      const d = Math.abs(b - a)
      if (d < best.d) best = { i, j, d }
    }),
  )
  return best
}

interface Onset {
  readonly notes: readonly PartNote[]
  readonly at: readonly number[]
  readonly seen: readonly number[]
  readonly start: number
  readonly shapes: readonly Shape[]
}

export function fingerPart(notes: readonly PartNote[], hand: Hand): Finger[] {
  const read = (key: number) => (hand === 'rh' ? key : -key)
  const byStart = new Map<number, number[]>()
  notes.forEach((note, i) => byStart.set(note.start, [...(byStart.get(note.start) ?? []), i]))
  const onsets: Onset[] = [...byStart]
    .sort(([a], [b]) => a - b)
    .map(([start, at]) => {
      const sorted = at.toSorted((a, b) => (notes[a]?.key ?? 0) - (notes[b]?.key ?? 0))
      const group = sorted.flatMap((i) => notes[i] ?? [])
      const seen = group.map((note) => read(note.key))
      return { notes: group, at: sorted, seen, start, shapes: shapesOf(group, seen, hand) }
    })
  const [first] = onsets
  if (!first) return []
  interface Path {
    readonly cost: number
    readonly shapes: readonly Shape[]
  }
  let paths: Path[] = first.shapes.map((shape) => ({
    cost: shape.cost + (shape.fingers.length === 1 && shape.fingers[0] === 3 ? -0.5 : 0),
    shapes: [shape],
  }))
  for (let o = 1; o < onsets.length; o += 1) {
    const before = onsets[o - 1]
    const now = onsets[o]
    if (!before || !now) break
    const lead = nearest(before.seen, now.seen)
    paths = now.shapes.map((shape) => {
      let chosen: Path | null = null
      for (const path of paths) {
        const last = path.shapes.at(-1)
        const a = last?.fingers[lead.i] ?? 1
        const b = shape.fingers[lead.j] ?? 1
        const cost =
          path.cost +
          step(before.seen[lead.i] ?? 0, a, now.seen[lead.j] ?? 0, b) +
          shape.cost +
          held(onsets, path.shapes, o, shape)
        if (chosen === null || cost < chosen.cost)
          chosen = { cost, shapes: [...path.shapes, shape] }
      }
      return chosen ?? { cost: Infinity, shapes: [] }
    })
  }
  const best = paths.reduce((chosen, path) => (path.cost < chosen.cost ? path : chosen))
  const fingers: Finger[] = notes.map(() => 1)
  onsets.forEach((onset, o) =>
    onset.at.forEach((i, n) => {
      fingers[i] = best.shapes[o]?.fingers[n] ?? 1
    }),
  )
  return fingers
}

function held(onsets: readonly Onset[], shapes: readonly Shape[], o: number, shape: Shape): number {
  const now = onsets[o]
  if (!now) return 0
  for (let earlier = 0; earlier < o; earlier += 1) {
    const onset = onsets[earlier]
    const fingers = shapes[earlier]?.fingers
    if (!onset || !fingers) continue
    for (const [n, note] of onset.notes.entries())
      if (note.end > now.start) {
        const finger = fingers[n]
        const on = shape.fingers.indexOf(finger ?? 1)
        if (on >= 0 && now.notes[on]?.key !== note.key) return OUT_OF_REACH
      }
  }
  return 0
}
