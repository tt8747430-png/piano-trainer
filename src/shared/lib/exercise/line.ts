import {
  MIDDLE_C,
  midi,
  PIANO,
  pitchClassOf,
  scaleChordAt,
  scaleHasChords,
  spellChord,
  spellScale,
  type Chord,
  type Finger,
  type Hand,
  type Midi,
  type NoteMarks,
  type ScaleKind,
  type SpelledNote,
  type Tick,
  type Tone,
} from '@/shared/lib/music'
import type { LineNote } from './performance'
import { BAR, EIGHTH } from './time'

export function range(from: number, to: number): number[] {
  const step = to >= from ? 1 : -1
  return Array.from({ length: Math.abs(to - from) + 1 }, (_, i) => from + i * step)
}

const BOTH_HANDS: readonly Hand[] = ['rh', 'lh']

export interface Played {
  readonly midi: Midi
  readonly spelled: SpelledNote
  readonly finger?: Finger
  readonly marks?: NoteMarks
}

export function tonicKey(root: SpelledNote, octaves = 1, highest = 11): Midi {
  let tonic = MIDDLE_C + pitchClassOf(root)
  while (tonic + highest + 12 * octaves > PIANO.to) tonic -= 12
  return midi(tonic)
}

export const leftHandBelow = (octaves: number): number => (octaves >= 2 ? 24 : 12)

export const scaleDegrees = (root: SpelledNote, kind: ScaleKind, tonic: Midi) =>
  toneDegrees(spellScale(root, kind), tonic)

function toneOn(tones: readonly Tone[], degree: number): Tone {
  const count = tones.length
  const tone = tones[((degree % count) + count) % count]
  if (!tone) throw new RangeError(`No tone on degree ${degree}`)
  return tone
}

export const semitonesUp =
  (tones: readonly Tone[]) =>
  (degree: number): number =>
    toneOn(tones, degree).semitones + 12 * Math.floor(degree / tones.length)

export function toneDegrees(tones: readonly Tone[], tonic: Midi) {
  const above = semitonesUp(tones)
  return (degree: number): Played => ({
    midi: midi(tonic + above(degree)),
    spelled: toneOn(tones, degree).note,
  })
}

export const fingered = (keys: readonly Played[], fingers: readonly Finger[]): Played[] =>
  keys.map((key, i) => {
    const finger = fingers[i]
    return finger === undefined ? key : { ...key, finger }
  })

export const handBelow = (keys: readonly Played[], below = 12): Played[] =>
  keys.map(({ finger: _finger, ...key }) => ({ ...key, midi: midi(key.midi - below) }))

export function inEighths(
  hands: Readonly<Partial<Record<Hand, readonly Played[]>>>,
  from: Tick = 0,
  lengths: readonly number[] = [1],
  bar: Tick = BAR,
): LineNote[] {
  return BOTH_HANDS.flatMap((hand) => {
    let startTick = from
    return (hands[hand] ?? []).map((key, i, keys) => {
      const length = Math.round((lengths[i % lengths.length] ?? 1) * EIGHTH)
      const at = startTick
      startTick += length
      const last = i === keys.length - 1
      const durationTicks = last ? Math.ceil((at + length) / bar) * bar - at : length
      return { ...key, hand, startTick: at, durationTicks }
    })
  })
}

export function inBeats(
  hands: Readonly<Partial<Record<Hand, readonly (readonly Played[])[]>>>,
  every: Tick,
  from: Tick = 0,
  bar: Tick = BAR,
): LineNote[] {
  return BOTH_HANDS.flatMap((hand) =>
    (hands[hand] ?? []).flatMap((keys, i, chords) => {
      const startTick = from + i * every
      const last = i === chords.length - 1
      const durationTicks = last ? Math.ceil((startTick + every) / bar) * bar - startTick : every
      return keys.map((key) => ({ ...key, hand, startTick, durationTicks }))
    }),
  )
}

export function shell(chord: Chord): Played[] {
  const pc = pitchClassOf(chord.root)
  const rootKey = midi(MIDDLE_C - 24 + pc + (pc < 5 ? 12 : 0))
  const seventh = spellChord(chord.root, chord.quality).find((tone) => tone.degree.endsWith('7'))
  if (!seventh) throw new RangeError(`${chord.quality} has no 7th to hold`)
  return [
    { midi: rootKey, spelled: chord.root },
    { midi: midi(rootKey + seventh.semitones), spelled: seventh.note },
  ]
}

export function tonicChord(root: SpelledNote, kind: ScaleKind): Chord {
  if (scaleHasChords(kind)) return scaleChordAt(root, kind, 0, 3)
  const degrees = new Set(spellScale(root, kind).map((tone) => tone.degree))
  const minor = degrees.has('♭3') && !degrees.has('3')
  if (degrees.has('5')) return { root, quality: minor ? 'min' : 'maj' }
  if (minor) return { root, quality: degrees.has('♭5') ? 'dim' : 'min' }
  return { root, quality: degrees.has('#5') ? 'aug' : 'maj' }
}
