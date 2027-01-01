import { spellChord, type Chord } from './chord'
import { MOST_INVERSIONS } from './inversion'
import type { HandKeys } from './chord-fingering'
import { closeFrom } from './place'
import { pitchClassOf } from './note'
import { midi, pitchClass, keyFrom } from './pitch'
import { TENSIONS, type Tone } from './tone'

const BASS_FROM = 48

const ROOTLESS_FROM = 5

const HAND = { lowest: 55, highestStart: 72, top: 79, home: 64 } as const

const WEIGHT = {
  top: 0.5,
  home: 0.25,
  parallels: 4,
} as const

export const middleOf = (keys: readonly number[]): number =>
  keys.reduce((sum, key) => sum + key, 0) / Math.max(keys.length, 1)

function movement(before: readonly number[], after: readonly number[]): number {
  const nearest = (key: number, others: readonly number[]) =>
    Math.min(...others.map((other) => Math.abs(other - key)))
  const there = after.reduce((sum, key) => sum + nearest(key, before), 0)
  const back = before.reduce((sum, key) => sum + nearest(key, after), 0)
  return (there + back) / 2
}

const perfect = (low: number, high: number): number | null => {
  const interval = pitchClass(high - low)
  return interval === 0 || interval === 7 ? interval : null
}

interface BassAndHand {
  readonly bass: number
  readonly hand: readonly number[]
}

function cost(voicing: BassAndHand, before: BassAndHand | null): number {
  const home = WEIGHT.home * Math.abs(middleOf(voicing.hand) - HAND.home)
  if (!before) return home
  const top = Math.max(...voicing.hand)
  const topBefore = Math.max(...before.hand)
  const outer = perfect(voicing.bass, top)
  const parallels =
    outer !== null &&
    outer === perfect(before.bass, topBefore) &&
    voicing.bass !== before.bass &&
    top !== topBefore
  return (
    movement(before.hand, voicing.hand) +
    WEIGHT.top * Math.abs(top - topBefore) +
    home +
    (parallels ? WEIGHT.parallels : 0)
  )
}

const MOST_IN_A_HAND = 5

function fiveAtMost(tones: readonly Tone[]): readonly Tone[] {
  const spare = [
    ...tones.filter((tone) => tone.degree === '5'),
    ...tones.filter((tone) => tone.role === '5th' && tone.degree !== '5'),
    ...tones.filter((tone) => tone.role === 'root'),
    ...tones.filter((tone) => tone.role === '11th'),
  ]
  const leftOut = new Set(spare.slice(0, Math.max(0, tones.length - MOST_IN_A_HAND)))
  return tones.filter((tone) => !leftOut.has(tone))
}

interface Hand {
  readonly keys: number[]
  readonly inversion: number
}

function handsFor(chord: Chord): { hands: Hand[]; rootPosition: Hand[] } {
  const tones = spellChord(chord.root, chord.quality)
  const rootless = tones.length >= ROOTLESS_FROM && !chord.bass
  const held = fiveAtMost(rootless ? tones.slice(1) : tones)
  const tension = rootless ? held.find((tone) => TENSIONS.has(tone.role)) : undefined
  const order = tension ? [tension, ...held.filter((tone) => tone !== tension)] : held
  const hands: Hand[] = []
  const rootPosition: Hand[] = []
  order.forEach((start, inversion) => {
    for (let base = HAND.lowest; base <= HAND.highestStart; base++) {
      if (base % 12 !== start.pitchClass) continue
      const keys = closeFrom(held, start, midi(base)).map((placed) => placed.midi)
      if (Math.max(...keys) > HAND.top) continue
      hands.push({ keys, inversion })
      if (start === tones[0]) rootPosition.push({ keys, inversion })
    }
  })
  return { hands, rootPosition }
}

export interface RowPosition {
  readonly inversion: number
  readonly nearest: boolean
}

function choicesFor(chord: Chord, first: boolean, position: RowPosition | undefined): Hand[] {
  const { hands, rootPosition } = handsFor(chord)
  if (!position) return first && rootPosition.length > 0 ? rootPosition : hands
  if (!first && position.nearest) return hands
  const last = Math.max(...hands.map((hand) => hand.inversion))
  const kept = Math.min(position.inversion, last, MOST_INVERSIONS)
  const inKept = hands.filter((hand) => hand.inversion === kept)
  return inKept.length > 0 ? inKept : hands
}

function bassUnder(chord: Chord, hand: readonly number[]): number {
  const pc = chord.bass ? pitchClassOf(chord.bass) : pitchClassOf(chord.root)
  const bass = BASS_FROM + pc
  return bass < Math.min(...hand) ? bass : bass - 12
}

const LOWER_ROLES: ReadonlySet<string> = new Set(['3rd', '7th'])

function lowerChord(chord: Chord, bass: number, under: number): number[] {
  if (!chord.bass || chord.bassQuality === undefined) return []
  return spellChord(chord.bass, chord.bassQuality)
    .filter((tone) => LOWER_ROLES.has(tone.role))
    .map((tone) => keyFrom(bass, tone.pitchClass))
    .filter((key) => key < under)
}

export function voiceProgression(chords: readonly Chord[], position?: RowPosition): HandKeys[] {
  let before: BassAndHand | null = null
  return chords.map((chord) => {
    const choices = choicesFor(chord, before === null, position)
    let best: BassAndHand | null = null
    let lowest = Infinity
    for (const { keys: hand } of choices) {
      const voicing = { bass: bassUnder(chord, hand), hand }
      const each = cost(voicing, before)
      if (each < lowest) {
        lowest = each
        best = voicing
      }
    }
    if (!best) throw new RangeError(`No hand plays ${chord.root.letter} ${chord.quality}`)
    before = best
    const lower = lowerChord(chord, best.bass, Math.min(...best.hand))
    return { lh: [best.bass, ...lower].map(midi), rh: best.hand.map(midi) }
  })
}
