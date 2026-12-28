import { writtenSymbol } from './chord'
import { keyDegrees } from './harmony'
import { MIDDLE_C } from './keyboard'
import { pitchClassOf, type SpelledNote } from './note'
import { midi, pitchClass, type Midi } from './pitch'
import { spellScale, type ScaleKind } from './scale'
import { romanFigure, scaleChords, type ChordNotes, type ScaleChord } from './scale-chord'
import { TWO_HANDS_FROM_TONES, type Tone } from './tone'

export interface PlacedTone {
  readonly tone: Tone
  readonly midi: Midi
}

export interface PlacedChord {
  readonly rh: readonly PlacedTone[]
  readonly lh: readonly PlacedTone[]
}

export const INVERSIONS = [0, 1, 2, 3] as const
export type Inversion = (typeof INVERSIONS)[number]

export const isInversion = (value: unknown): value is Inversion =>
  INVERSIONS.some((inversion) => inversion === value)

export const MOST_INVERSIONS = INVERSIONS.length - 1

const INVERTED_FROM = 3

export const lastInversion = (notes: number): number =>
  notes < INVERTED_FROM ? 0 : Math.min(notes - 1, MOST_INVERSIONS)

export const fitInversion = (inversion: number, notes: number): number =>
  Math.min(inversion, lastInversion(notes))

function inverted(tones: readonly Tone[], key: Midi, inversion: number): PlacedTone[] {
  const last = lastInversion(tones.length)
  if (!Number.isInteger(inversion) || inversion < 0 || inversion > last) {
    throw new RangeError(
      `A chord of ${tones.length} notes has inversions 0–${last}, not ${inversion}`,
    )
  }
  return tones
    .map((tone, i) => ({ tone, midi: midi(key + tone.semitones + (i < inversion ? 12 : 0)) }))
    .sort((a, b) => a.midi - b.midi)
}

const HAND_KEYS = 5
const PERFECT_FIFTH = 7
const FROM_SEVENTH = 3

function sharedOut(tones: readonly Tone[]): { lh: Tone[]; rh: Tone[] } {
  const [root, ...rest] = tones
  if (!root) throw new RangeError('A chord has at least its root')
  const lh = [root]
  let rh = rest
  const give = (wanted: (tone: Tone) => boolean) => {
    const tone = rh.find(wanted)
    if (!tone) return
    lh.push(tone)
    rh = rh.filter((each) => each !== tone)
  }
  if (tones.length > TWO_HANDS_FROM_TONES) {
    give((tone) => tone.role === '5th' && tone.semitones === PERFECT_FIFTH)
  }
  if (rh.length > HAND_KEYS) give((tone) => tone.role === '7th')
  if (rh.length > HAND_KEYS) give((tone) => tone.role === '5th')
  return { lh, rh }
}

const turnTone = (rh: readonly Tone[]): Tone | undefined =>
  rh.find((tone) => tone.role === '7th') ??
  rh.find((tone) => tone.role === '13th' && tone.semitones < 12)

export const closeFrom = (tones: readonly Tone[], start: Tone, startKey: Midi): PlacedTone[] =>
  tones
    .map((tone) => ({
      tone,
      midi: midi(startKey + pitchClass(tone.pitchClass - start.pitchClass)),
    }))
    .sort((a, b) => a.midi - b.midi)

export function chordInversions(tones: readonly Tone[]): readonly number[] {
  if (tones.length < TWO_HANDS_FROM_TONES)
    return INVERSIONS.slice(0, lastInversion(tones.length) + 1)
  return turnTone(sharedOut(tones).rh) ? [0, FROM_SEVENTH] : [0]
}

export const fitChordInversion = (inversion: number, tones: readonly Tone[]): number =>
  chordInversions(tones).findLast((each) => each <= inversion) ?? 0

function twoHands(tones: readonly Tone[], key: Midi, inversion: number): PlacedChord {
  if (!chordInversions(tones).includes(inversion)) {
    throw new RangeError(
      `A chord of ${tones.length} notes in two hands has no inversion ${inversion}`,
    )
  }
  const { lh, rh } = sharedOut(tones)
  const turn = inversion === FROM_SEVENTH ? turnTone(rh) : undefined
  const start = turn ?? rh[0]
  if (!start) throw new RangeError('A chord in two hands has a note for the right hand')
  const startKey = midi(key + (start.semitones % 12) - (turn ? 12 : 0))
  return {
    lh: lh.map((tone) => ({ tone, midi: midi(key - 12 + tone.semitones) })),
    rh: closeFrom(rh, start, startKey),
  }
}

export function placeChord(
  tones: readonly Tone[],
  options: { readonly inversion: number; readonly bothHands: boolean },
): PlacedChord {
  const [root] = tones
  if (!root) throw new RangeError('A chord has at least its root')
  const key = midi(MIDDLE_C + root.pitchClass)
  if (options.bothHands && tones.length >= TWO_HANDS_FROM_TONES) {
    return twoHands(tones, key, options.inversion)
  }
  return {
    rh: inverted(tones, key, options.inversion),
    lh: options.bothHands ? [{ tone: root, midi: midi(key - 12) }] : [],
  }
}

export function placeScale(
  root: SpelledNote,
  kind: ScaleKind,
  start = 0,
  octaves = 1,
): PlacedTone[] {
  const base = MIDDLE_C + pitchClassOf(root)
  const tones = spellScale(root, kind)
  return Array.from({ length: tones.length * octaves + 1 }, (_, i) => {
    const index = start + i
    const tone = tones[index % tones.length]
    if (!tone) throw new RangeError(`${kind} has no degree ${start}`)
    return { tone, midi: midi(base + tone.semitones + 12 * Math.floor(index / tones.length)) }
  })
}

export interface PlacedScaleChord {
  readonly chord: ScaleChord
  readonly key: Midi
  readonly tones: readonly PlacedTone[]
  readonly symbol: string
  readonly numeral: string
}

function placeStack(
  chord: ScaleChord,
  notes: ChordNotes,
  key: Midi,
  inversion: number,
): PlacedScaleChord {
  const tones = inverted(chord.tones, key, inversion)
  const bass = inversion > 0 ? tones[0]?.tone.note : undefined
  return {
    chord,
    key,
    tones,
    symbol: writtenSymbol(chord, bass),
    numeral: chord.roman + romanFigure(notes, inversion),
  }
}

export function placeScaleChords(
  root: SpelledNote,
  kind: ScaleKind,
  notes: ChordNotes,
  inversion: number,
): PlacedScaleChord[] {
  const degrees = placeScale(root, kind)
  return scaleChords(root, kind, notes).flatMap((chord) => {
    const degree = degrees[chord.degree]
    return degree ? [placeStack(chord, notes, degree.midi, inversion)] : []
  })
}

export function placeMinorKeyChords(
  tonic: SpelledNote,
  notes: ChordNotes,
  inversion: number,
): PlacedScaleChord[] {
  const degrees = keyDegrees({ tonic, minor: true }, 'natural-and-raised')
  const placed = new Map(
    [...new Set(degrees.map(({ scale }) => scale))].map((scale) => [
      scale,
      placeScaleChords(tonic, scale, notes, inversion),
    ]),
  )
  return degrees.flatMap(({ degree, scale }) => {
    const chord = placed.get(scale)?.[degree]
    return chord ? [chord] : []
  })
}
