import type { LessonBlock } from '@/entities/lesson'
import { toneMark, type ShownKeys } from '@piano/ui/music'
import { chordShown, ROW_TEMPO, voicedUnder } from '@/features/playback'
import { walkSounds, type NoteSound } from '@/shared/lib/schedule'
import {
  midi,
  MIDDLE_C,
  parseChordSymbol,
  pitchClassOf,
  placeChord,
  spellChord,
  type Midi,
  type PitchClass,
  type SpelledNote,
} from '@piano/music'

const nearMiddleC = (pc: PitchClass): Midi => midi(MIDDLE_C + (pc > 5 ? pc - 12 : pc))

export function placeExample(symbol: string): ShownKeys {
  const chord = parseChordSymbol(symbol)
  const tones = spellChord(chord.root, chord.quality)
  const bass = chord.bass
  const inversion = bass ? tones.findIndex((tone) => tone.pitchClass === pitchClassOf(bass)) : -1
  const placed = placeChord(tones, { inversion: Math.max(inversion, 0), bothHands: false }).rh
  const lowest = placed[0]
  const shift = bass && inversion >= 0 && lowest ? nearMiddleC(pitchClassOf(bass)) - lowest.midi : 0
  const rh = placed.map((key) => ({ tone: key.tone, midi: midi(key.midi + shift) }))
  const { keys, marks } = chordShown(rh)
  if (!bass || inversion >= 0) return { keys, marks }
  const below = midi(MIDDLE_C - 12 + pitchClassOf(bass))
  return {
    keys: [below, ...keys],
    marks: new Map([[below, { tone: 'scale', note: bass }], ...marks]),
  }
}

export const writtenAsRow = ({
  symbols,
  apart,
  melody,
}: Extract<LessonBlock, { readonly kind: 'chords' }>): boolean =>
  !melody &&
  !apart &&
  new Set(symbols.map((symbol) => pitchClassOf(parseChordSymbol(symbol).root))).size > 1

function placeUnder(symbol: string, melody: SpelledNote): ShownKeys {
  const chord = parseChordSymbol(symbol)
  const tones = spellChord(chord.root, chord.quality)
  const pc = pitchClassOf(melody)
  const tone = tones.find((each) => each.pitchClass === pc)
  return voicedUnder(tones, pc, tone ? toneMark(tone) : { tone: 'scale', note: melody })
}

export const placedChords = (
  symbols: readonly string[],
  melody?: SpelledNote,
): readonly ShownKeys[] =>
  symbols.map((symbol) => (melody ? placeUnder(symbol, melody) : placeExample(symbol)))

export const placedSounds = (chords: readonly ShownKeys[]): NoteSound[] =>
  walkSounds(
    chords.map(({ keys }) => keys),
    { arpeggio: false, tempo: ROW_TEMPO },
  )
