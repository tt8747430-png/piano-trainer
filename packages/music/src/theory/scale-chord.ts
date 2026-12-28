import { type Chord } from './chord'
import { availableTensions, qualityWithIntervals, type ChordQuality } from './chord-quality'
import { partsOfThirds, partsSuffix } from './chord-parts'
import { seventhName, triadName } from './chord-name'
import { labelled } from './interval'
import type { SpelledNote } from './note'
import { spellScale, type ScaleKind } from './scale'
import { toneAbove, type Tone } from './tone'

export type ChordNotes = 3 | 4 | 5

export const CHORD_SIZES = ['triads', 'sevenths', 'ninths'] as const
export type ChordSize = (typeof CHORD_SIZES)[number]

export const SIZE_NOTES: Readonly<Record<ChordSize, ChordNotes>> = {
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

export const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'] as const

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
      suffix: partsSuffix(partsOfThirds(tones)),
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

function ninthAvailable(ninth: ScaleChord, seventh: ChordQuality): boolean {
  const above = ninth.tones[4]?.semitones
  return availableTensions(seventh).some((tension) => tension.semitones === above)
}

export function scaleChordAt(
  root: SpelledNote,
  kind: ScaleKind,
  degree: number,
  notes: ChordNotes,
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
