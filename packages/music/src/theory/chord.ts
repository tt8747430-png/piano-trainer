import { builderParts, builtIntervals, partsOf, partsSuffix, type ChordParts } from './chord-parts'
import {
  plainestRootSpelling,
  qualityWithIntervals,
  tableIntervals,
  tableSuffix,
  type ChordQuality,
} from './chord-quality'
import type { LabelledInterval } from './interval'
import { transposeNote } from './key'
import { noteName, pitchClassOf, plainRoot, sameNote, type SpelledNote } from './note'
import type { PitchClass } from './pitch'
import { toneAbove, type Tone } from './tone'

export type ChordKind = ChordQuality | ChordParts

export interface Chord<Kind extends ChordKind = ChordKind> {
  readonly root: SpelledNote
  readonly quality: Kind
  readonly bass?: SpelledNote
  readonly bassQuality?: ChordKind
}

export const kindOfParts = (parts: ChordParts): ChordKind =>
  qualityWithIntervals(builtIntervals(parts)) ?? builderParts(parts)

export const isTableQuality = (kind: ChordKind): kind is ChordQuality => typeof kind === 'string'

export const partsOfKind = (kind: ChordKind): ChordParts =>
  isTableQuality(kind) ? partsOf(kind) : kind

export const qualitySuffix = (kind: ChordKind): string =>
  isTableQuality(kind) ? tableSuffix(kind) : partsSuffix(kind)

export const qualityIntervals = (kind: ChordKind): readonly LabelledInterval[] =>
  isTableQuality(kind) ? tableIntervals(kind) : builtIntervals(kind)

export const sameSounding = (
  a: Pick<Chord, 'root' | 'quality'>,
  b: Pick<Chord, 'root' | 'quality'>,
): boolean =>
  pitchClassOf(a.root) === pitchClassOf(b.root) &&
  qualitySuffix(a.quality) === qualitySuffix(b.quality)

export function spellChord(root: SpelledNote, kind: ChordKind): Tone[] {
  return qualityIntervals(kind).map((interval) => toneAbove(root, interval))
}

export const qualityRootSpelling = (pc: PitchClass, kind: ChordKind): SpelledNote =>
  plainestRootSpelling(pc, qualityIntervals(kind))

const withoutSlash = (suffix: string): string => suffix.replace('6/9', '6(9)')

export const writtenSymbol = (
  chord: { readonly root: SpelledNote; readonly suffix: string },
  bass?: SpelledNote,
): string =>
  noteName(chord.root) + (bass ? `${withoutSlash(chord.suffix)}/${noteName(bass)}` : chord.suffix)

const MAJOR = 'maj'

export const chordSuffix = ({ quality, bass }: Chord): string =>
  bass ? withoutSlash(qualitySuffix(quality)) : qualitySuffix(quality)

export const bassSuffix = ({ bassQuality }: Chord): string =>
  bassQuality === undefined ? '' : withoutSlash(qualitySuffix(bassQuality)) || MAJOR

export const chordSymbol = (chord: Chord): string =>
  noteName(chord.root) +
  chordSuffix(chord) +
  (chord.bass ? `/${noteName(chord.bass)}${bassSuffix(chord)}` : '')

export function chordBass(root: SpelledNote, kind: ChordKind, bass: SpelledNote): SpelledNote {
  const pc = pitchClassOf(bass)
  const tone = spellChord(root, kind).find((each) => each.pitchClass === pc)?.note
  return tone && plainRoot(tone) === tone ? tone : bass
}

export function bassRole({ root, quality, bass }: Chord): Tone['role'] | null {
  if (!bass) return 'root'
  return spellChord(root, quality).find((tone) => sameNote(tone.note, bass))?.role ?? null
}

export function withQuality(chord: Chord, quality: ChordKind): Chord {
  const role = bassRole(chord)
  if (role === null) return { ...chord, quality }
  const bass = spellChord(chord.root, quality).find((tone) => tone.role === role)?.note
  return role === 'root' || !bass
    ? { root: chord.root, quality }
    : { root: chord.root, quality, bass: chordBass(chord.root, quality, bass) }
}

export function transposeChord(chord: Chord, from: SpelledNote, to: SpelledNote): Chord {
  const root = transposeNote(chord.root, from, to, 2)
  if (!chord.bass) return { root, quality: chord.quality }
  return {
    root,
    quality: chord.quality,
    ...(chord.bassQuality === undefined
      ? { bass: chordBass(root, chord.quality, transposeNote(chord.bass, from, to, 2)) }
      : { bass: transposeNote(chord.bass, from, to, 2), bassQuality: chord.bassQuality }),
  }
}
