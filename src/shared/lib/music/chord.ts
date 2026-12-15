import { builderParts, builtIntervals, partsOf, partsSuffix, type ChordParts } from './chord-parts'
import {
  chordRootSpelling,
  qualityWithIntervals,
  tableIntervals,
  tableSuffix,
  type ChordQuality,
} from './chord-quality'
import type { LabelledInterval } from './interval'
import { noteName, pitchClassOf, plainRoot, type SpelledNote } from './note'
import type { PitchClass } from './pitch'
import { toneAbove, type Tone } from './tone'

export type ChordKind = ChordQuality | ChordParts

export interface Chord<Kind extends ChordKind = ChordKind> {
  readonly root: SpelledNote
  readonly quality: Kind
  readonly bass?: SpelledNote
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

export function spellChord(root: SpelledNote, kind: ChordKind): Tone[] {
  return qualityIntervals(kind).map((interval) => toneAbove(root, interval))
}

export const qualityRootSpelling = (pc: PitchClass, kind: ChordKind): SpelledNote =>
  chordRootSpelling(pc, qualityIntervals(kind))

export const writtenSymbol = (
  chord: { readonly root: SpelledNote; readonly suffix: string },
  bass?: SpelledNote,
): string =>
  noteName(chord.root) +
  (bass ? `${chord.suffix.replace('6/9', '6(9)')}/${noteName(bass)}` : chord.suffix)

export const chordSymbol = (chord: Chord): string =>
  writtenSymbol({ root: chord.root, suffix: qualitySuffix(chord.quality) }, chord.bass)

export function chordBass(root: SpelledNote, kind: ChordKind, bass: SpelledNote): SpelledNote {
  const pc = pitchClassOf(bass)
  const tone = spellChord(root, kind).find((each) => each.pitchClass === pc)?.note
  return tone && plainRoot(tone) === tone ? tone : bass
}
