import { OCTAVE } from './octave'
import type { Finger, Hand } from './fingering'
import type { PlacedChord } from './place'
import { MIDDLE_C } from './keyboard'
import type { Midi } from './pitch'
import type { Tick } from './time'

export type ChordFingers = Readonly<Record<Hand, readonly Finger[]>>

export interface KeyFinger {
  readonly hand: Hand
  readonly number: Finger
}

export const HAND_SPAN = 15
const HAND_NOTES = 5

const fits = (keys: readonly Midi[]) =>
  keys.length <= HAND_NOTES &&
  (keys.length === 0 || Math.max(...keys) - Math.min(...keys) <= HAND_SPAN)

type HandReach =
  | { readonly fits: true }
  | {
      readonly fits: false
      readonly hand: Hand
      readonly why: 'wide' | 'many'
      readonly move: readonly Midi[]
    }

export function handsReach(keys: HandKeys): HandReach {
  for (const hand of ['rh', 'lh'] as const) {
    const own = [...keys[hand]].sort((a, b) => a - b)
    if (fits(own)) continue
    const other = keys[hand === 'rh' ? 'lh' : 'rh']
    const why = own.length > HAND_NOTES ? 'many' : 'wide'
    for (let count = 1; count < own.length; count += 1) {
      const move = hand === 'rh' ? own.slice(0, count) : own.slice(own.length - count)
      const kept = hand === 'rh' ? own.slice(count) : own.slice(0, own.length - count)
      if (fits(kept) && fits([...other, ...move])) return { fits: false, hand, why, move }
    }
    return { fits: false, hand, why, move: [] }
  }
  return { fits: true }
}

interface StruckNote {
  readonly midi: Midi
  readonly startTick: Tick
  readonly cross?: unknown
  readonly marks?: { readonly arpeggio?: unknown }
}

export interface ChordOutOfReach {
  readonly at: Tick
  readonly why: 'wide' | 'many'
}

export function chordsOutOfReach(notes: readonly StruckNote[]): ChordOutOfReach[] {
  const chords = new Map<Tick, Set<Midi>>()
  for (const { midi, startTick, cross, marks } of notes)
    if (!cross && !marks?.arpeggio)
      chords.set(startTick, (chords.get(startTick) ?? new Set()).add(midi))
  return [...chords].flatMap(([at, keys]) => {
    const reach = handsReach({ lh: [], rh: [...keys] })
    return reach.fits ? [] : [{ at, why: reach.why }]
  })
}

const FOURTH = 5
const SECOND = 2

function pairFinger(gap: number): Finger {
  if (gap <= SECOND) return 2
  if (gap <= 4) return 3
  if (gap <= 6) return 4
  return 5
}

function fromThumb(gaps: readonly number[]): Finger[] {
  const [first = 0, second = 0, third = 0] = gaps
  switch (gaps.length) {
    case 0:
      return [1]
    case 1:
      return [1, pairFinger(first)]
    case 2:
      if (first + second < FOURTH) return [1, 2, 3]
      return [1, second >= FOURTH ? 2 : 3, 5]
    case 3:
      if (third <= SECOND && second <= SECOND) return [1, 3, 4, 5]
      return third <= SECOND ? [1, 2, 4, 5] : [1, 2, 3, 5]
    default:
      return [1, 2, 3, 4, 5]
  }
}

export function handFingers(keys: readonly Midi[], hand: Hand): Finger[] {
  const sorted = [...keys].sort((a, b) => a - b)
  if (sorted.length === 0) return []
  const gaps = sorted.slice(1).map((key, i) => key - (sorted[i] ?? key))
  if (hand === 'rh') return fromThumb(gaps)
  if (sorted.length === 1) return [5]
  return fromThumb(gaps.toReversed()).toReversed()
}

function fingersOf({ lh, rh }: HandKeys): ChordFingers {
  const [lone, ...more] = lh
  const besideRight =
    lone !== undefined && more.length === 0 && rh.length > 0 && Math.min(...rh) - lone < OCTAVE
  return { lh: besideRight ? [1] : handFingers(lh, 'lh'), rh: handFingers(rh, 'rh') }
}

export const placedFingering = ({ lh, rh }: PlacedChord): ChordFingers =>
  fingersOf({ lh: lh.map((key) => key.midi), rh: rh.map((key) => key.midi) })

export type HandKeys = Readonly<Record<Hand, readonly Midi[]>>

export const bothHands = ({ lh, rh }: HandKeys): Midi[] => [...lh, ...rh]

export function splitHands(keys: readonly Midi[]): HandKeys {
  const own = [...new Set(keys)].sort((a, b) => a - b)
  if (fits(own))
    return (own.at(-1) ?? MIDDLE_C) < MIDDLE_C ? { lh: own, rh: [] } : { lh: [], rh: own }
  const [widest] = own
    .slice(1)
    .map((key, i) => ({ at: i + 1, gap: key - (own[i] ?? key) }))
    .filter(({ at }) => fits(own.slice(0, at)) && fits(own.slice(at)))
    .toSorted((a, b) => b.gap - a.gap)
  const at = widest?.at ?? own.filter((key) => key < MIDDLE_C).length
  return { lh: own.slice(0, at), rh: own.slice(at) }
}

export function handsFingering(hands: HandKeys): ReadonlyMap<Midi, KeyFinger> {
  if (!handsReach(hands).fits) return new Map()
  const fingers = fingersOf(hands)
  return new Map(
    (['lh', 'rh'] as const).flatMap((hand) =>
      [...hands[hand]]
        .sort((a, b) => a - b)
        .flatMap((key, i) => {
          const number = fingers[hand][i]
          return number ? [[key, { hand, number }] as const] : []
        }),
    ),
  )
}

export const chordFingering = (keys: readonly Midi[]): ReadonlyMap<Midi, KeyFinger> =>
  handsFingering(splitHands(keys))
