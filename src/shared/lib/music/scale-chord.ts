import { type Chord } from './chord'
import { qualityWithIntervals, type ChordQuality } from './chord-quality'
import { seventhName, triadName } from './chord-name'
import { labelled } from './interval'
import type { Key } from './key'
import { pitchClassOf, plainRoot, type SpelledNote } from './note'
import { pitchClass, type PitchClass } from './pitch'
import { keyScale, spellScale, type ScaleKind } from './scale'
import { availableTensions } from './colour-notes'
import { toneAbove, type Tone } from './tone'

export const CHORD_NOTES = [3, 4, 5, 6, 7] as const
export type ChordNotes = (typeof CHORD_NOTES)[number]

export const CHORD_SIZES = ['triads', 'sevenths', 'ninths'] as const
export type ChordSize = (typeof CHORD_SIZES)[number]

export const STACK_SIZES = {
  3: 'triads',
  4: 'sevenths',
  5: 'ninths',
  6: 'elevenths',
  7: 'thirteenths',
} as const satisfies Readonly<Record<ChordNotes, string>>

export const SIZE_NOTES: Readonly<Record<ChordSize, 3 | 4 | 5>> = {
  triads: 3,
  sevenths: 4,
  ninths: 5,
}

export interface ScaleChord {
  readonly degree: number
  readonly roman: string
  readonly root: SpelledNote
  readonly tones: readonly Tone[]
  readonly suffix: string
  readonly quality?: ChordQuality
}

const NATURAL: Readonly<Record<number, number>> = { 9: 14, 11: 17, 13: 21 }
const ALTERATIONS = new Map([
  [-1, '♭'],
  [1, '#'],
])
export const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'] as const

function stackSuffix(tones: readonly Tone[]): string {
  const semitones = tones.map((tone) => tone.semitones)
  if (tones.length === 3) return triadName(semitones.slice(1, 3)).suffix
  const seventh = seventhName(semitones.slice(1, 4))
  let highest = 7
  const altered: string[] = []
  semitones.slice(4).forEach((above, i) => {
    const extension = 9 + 2 * i
    const alteration = above - (NATURAL[extension] ?? above)
    if (alteration === 0) highest = extension
    else altered.push(`${ALTERATIONS.get(alteration) ?? ''}${extension}`)
  })
  const keptEleventh = highest === 13 && semitones[1] === 4 && semitones[5] === NATURAL[11]
  return `${seventh.lead}${highest}${seventh.trail}${altered.join('')}${keptEleventh ? '(11)' : ''}`
}

function numeralMark(tones: readonly Tone[]): string {
  const semitones = tones.map((tone) => tone.semitones)
  return tones.length === 3
    ? triadName(semitones.slice(1, 3)).mark
    : seventhName(semitones.slice(1, 4)).mark
}

export function scaleChords(root: SpelledNote, kind: ScaleKind, notes: ChordNotes): ScaleChord[] {
  const scale = spellScale(root, kind)
  if (scale.length !== 7) return []
  return scale.map((degreeTone, degree) => {
    const tones = Array.from({ length: notes }, (_, third) => {
      const index = degree + 2 * third
      const above = scale[index % 7]?.semitones ?? 0
      const semitones = above + 12 * Math.floor(index / 7) - degreeTone.semitones
      return toneAbove(degreeTone.note, labelled(2 * third, semitones))
    })
    const numeral = ROMAN_NUMERALS[degree] ?? ''
    const quality = qualityWithIntervals(tones)
    return {
      degree,
      roman: (tones[1]?.semitones === 3 ? numeral.toLowerCase() : numeral) + numeralMark(tones),
      root: degreeTone.note,
      tones,
      suffix: stackSuffix(tones),
      ...(quality ? { quality } : {}),
    }
  })
}

const FIGURES: Readonly<Partial<Record<ChordNotes, readonly string[]>>> = {
  3: ['', '⁶', '⁶₄'],
  4: ['⁷', '⁶₅', '⁴₃', '⁴₂'],
}

export const romanFigure = (notes: ChordNotes, inversion: number): string =>
  FIGURES[notes]?.[inversion] ?? ''

export const scaleChordHolds = (chord: ScaleChord, pc: PitchClass): boolean =>
  chord.tones.some((tone) => tone.pitchClass === pc)

function ninthAvailable(ninth: ScaleChord, seventh: ChordQuality): boolean {
  const above = ninth.tones[4]?.semitones
  return availableTensions(seventh).some((tension) => tension.semitones === above)
}

export function scaleChordAt(
  root: SpelledNote,
  kind: ScaleKind,
  degree: number,
  notes: 3 | 4 | 5,
): Chord<ChordQuality> {
  const base = scaleChords(root, kind, notes === 3 ? 3 : 4)[degree]
  const ninth = notes === 5 ? scaleChords(root, kind, 5)[degree] : undefined
  const quality =
    ninth?.quality && base?.quality && ninthAvailable(ninth, base.quality)
      ? ninth.quality
      : base?.quality
  if (!base || !quality) throw new RangeError(`${kind} has no chord on degree ${degree}`)
  return { root: base.root, quality }
}

interface BorrowedChord extends ScaleChord {
  readonly from: ScaleKind
}

const BORROWED: Readonly<
  Record<'major' | 'minor', readonly { readonly degree: number; readonly from: ScaleKind }[]>
> = {
  major: [
    { degree: 2, from: 'natural' },
    { degree: 3, from: 'natural' },
    { degree: 5, from: 'natural' },
    { degree: 6, from: 'natural' },
  ],
  minor: [
    { degree: 0, from: 'major' },
    { degree: 1, from: 'phrygian' },
  ],
}

export type BorrowedName = 'picardy' | 'neapolitan' | 'minorPlagal'

export function borrowedName(key: Key, degree: number): BorrowedName | undefined {
  if (key.minor) return degree === 0 ? 'picardy' : degree === 1 ? 'neapolitan' : undefined
  return degree === 3 ? 'minorPlagal' : undefined
}
const SHIFT_SIGNS = new Map([
  [1, '#'],
  [11, '♭'],
])

export function borrowedChords(key: Key, notes: ChordNotes): BorrowedChord[] {
  const own = spellScale(key.tonic, keyScale(key))
  return BORROWED[key.minor ? 'minor' : 'major'].flatMap(({ degree, from }) => {
    const chord = scaleChords(key.tonic, from, notes)[degree]
    const ownRoot = own[degree]
    if (!chord || !ownRoot) return []
    const shift = pitchClass(pitchClassOf(chord.root) - pitchClassOf(ownRoot.note))
    const neapolitan = borrowedName(key, degree) === 'neapolitan'
    const root =
      neapolitan && Math.abs(chord.root.accidental) < 2 ? chord.root : plainRoot(chord.root)
    return [
      {
        ...chord,
        root,
        tones: chord.tones.map((tone, third) =>
          toneAbove(root, labelled(2 * third, tone.semitones)),
        ),
        roman: (SHIFT_SIGNS.get(shift) ?? '') + chord.roman,
        from,
      },
    ]
  })
}
