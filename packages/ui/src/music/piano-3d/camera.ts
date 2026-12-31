import type { CameraAngle } from '../../lib/keyboard-choices'
import { PIANO, type KeyRange, type Midi } from '@piano/music'
import type { KeyStates } from '../piano-keyboard/key-look'
import { KEY, keyX } from './keys'

export const PITCH: Readonly<Record<CameraAngle, number>> = {
  seat: (52 * Math.PI) / 180,
  above: (90 * Math.PI) / 180,
}

export const VIEW = {
  fov: (22 * Math.PI) / 180,
  top: { z: -KEY.length, y: 0.02 },
  bottom: { z: 0.06, y: 0.066 },
  minKey: 22,
  leastKey: 14,
  hand: 3 * KEY.width,
  margin: KEY.width,
  beside: 2 * KEY.width,
} as const

interface ViewSize {
  readonly width: number
  readonly height: number
}

export interface Framing {
  readonly x: number
  readonly y: number
  readonly z: number
  readonly across: number
  readonly follow: { readonly from: number; readonly to: number } | null
}

const half = Math.tan(VIEW.fov / 2)
function lens(pitch: number) {
  const below = 1 / Math.tan(pitch + VIEW.fov / 2)
  const above = 1 / Math.tan(pitch - VIEW.fov / 2)
  const zAt = (y: number) => VIEW.bottom.z + (y - VIEW.bottom.y) * below
  const depthAt = (y: number) => y * Math.sin(pitch) + zAt(y) * Math.cos(pitch)
  const nearest =
    (VIEW.top.z - VIEW.bottom.z + VIEW.bottom.y * below - VIEW.top.y * above) / (below - above)
  const heightFor = (depth: number) =>
    (depth - (VIEW.bottom.z - VIEW.bottom.y * below) * Math.cos(pitch)) /
    (Math.sin(pitch) + below * Math.cos(pitch))
  const back = -VIEW.top.z * Math.cos(pitch) - VIEW.top.y * Math.sin(pitch)
  return { zAt, depthAt, nearest, heightFor, back }
}

const ENDS = {
  from: keyX(PIANO.from) - KEY.width / 2,
  to: keyX(PIANO.to) + KEY.width / 2,
} as const

function onTheKeys(x: number, across: number, needed: { from: number; to: number }): number {
  const from = ENDS.from + across / 2
  const to = ENDS.to - across / 2
  const kept = from > to ? (ENDS.from + ENDS.to) / 2 : Math.min(to, Math.max(from, x))
  return Math.min(needed.to, Math.max(needed.from, kept))
}

const spanOf = ({ from, to }: KeyRange) => ({
  from: keyX(from) - KEY.width / 2 - VIEW.margin,
  to: keyX(to) + KEY.width / 2 + VIEW.margin,
})

export function frame(size: ViewSize, range: KeyRange, apart: number, angle: CameraAngle): Framing {
  const { zAt, depthAt, nearest, heightFor, back } = lens(PITCH[angle])
  const aspect = size.width / Math.max(1, size.height)
  const span = spanOf(range)
  const keyboard = spanOf(PIANO)
  const wide = Math.min(span.to - span.from, keyboard.to - keyboard.from)
  const fits = wide / (2 * half * aspect)
  const hands = (size.width * KEY.width) / (apart + 2 * VIEW.hand)
  const least = Math.min(VIEW.minKey, Math.max(VIEW.leastKey, hands))
  const smallest = (KEY.width * size.height) / (2 * half * least)
  const depth = Math.max(depthAt(nearest), Math.min(fits, smallest))
  const y = Math.max(nearest, heightFor(depth))
  const shown = 2 * depthAt(y) * half * aspect
  const middle = (span.from + span.to) / 2
  if (shown >= span.to - span.from - 1e-9) {
    const top = 2 * (depthAt(y) + back) * half * aspect
    const needed = {
      from: span.to - VIEW.margin - shown / 2,
      to: span.from + VIEW.margin + shown / 2,
    }
    return { x: onTheKeys(middle, top, needed), y, z: zAt(y), across: shown, follow: null }
  }
  const from = span.from + shown / 2
  const to = span.to - shown / 2
  return {
    x: Math.min(to, Math.max(from, middle)),
    y,
    z: zAt(y),
    across: shown,
    follow: { from, to },
  }
}

const NAMES_ROOM = 34
const SHORTEST = 60

export function roomAbove(
  size: ViewSize,
  range: KeyRange,
  apart: number,
  angle: CameraAngle,
): number {
  const { y, z } = frame(size, range, apart, angle)
  const pitch = PITCH[angle]
  const down = y - VIEW.top.y
  const away = z - VIEW.top.z
  const depth = down * Math.sin(pitch) + away * Math.cos(pitch)
  const up = away * Math.sin(pitch) - down * Math.cos(pitch)
  return (size.height * (1 - up / (depth * half))) / 2
}

export function keysHeight(
  asked: ViewSize,
  range: KeyRange,
  apart: number,
  angle: CameraAngle,
  named: boolean,
): number {
  const most = named ? NAMES_ROOM : 0
  const room = (height: number) => roomAbove({ width: asked.width, height }, range, apart, angle)
  if (room(asked.height) <= most) return asked.height
  let fits = SHORTEST
  let tooTall = asked.height
  while (tooTall - fits > 0.5) {
    const height = (fits + tooTall) / 2
    if (room(height) <= most) fits = height
    else tooTall = height
  }
  return Math.round(fits)
}

export const followed = (framing: Framing, x: number): number =>
  framing.follow ? Math.min(framing.follow.to, Math.max(framing.follow.from, x)) : framing.x

export function inSight(framing: Framing, x: number, places: readonly number[]): number {
  const reach = Math.max(0, framing.across / 2 - VIEW.beside)
  const from = Math.max(...places) - reach
  const to = Math.min(...places) + reach
  return from > to ? (from + to) / 2 : Math.min(to, Math.max(from, x))
}

const litKeys = ({ marks, selected, wrong, down }: KeyStates): ReadonlySet<Midi> =>
  new Set([...(marks?.keys() ?? []), ...(selected ?? []), ...(wrong ?? []), ...(down ?? [])])

export const handEdges = (x: number): readonly number[] => [
  x - (VIEW.hand - VIEW.beside),
  x + (VIEW.hand - VIEW.beside),
]

export const middleOf = (places: readonly number[], framing: Framing): number =>
  places.length === 0 ? framing.x : places.reduce((sum, x) => sum + x, 0) / places.length

export const litPlaces = (states: KeyStates): readonly number[] => [...litKeys(states)].map(keyX)
