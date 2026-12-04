import { chordShown, voicedUnder } from '@/features/play-example'
import {
  midi,
  MIDDLE_C,
  noteName,
  parseChordSymbol,
  pitchClassOf,
  placeChord,
  spellChord,
  type Midi,
  type PitchClass,
  type SpelledNote,
} from '@/shared/lib/music'
import { toneMark, type ShownKeys } from '@/shared/ui'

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
    marks: new Map([[below, { tone: 'scale', label: noteName(bass) }], ...marks]),
  }
}

export const isProgressionRow = (symbols: readonly string[], apart = false): boolean =>
  !apart && new Set(symbols.map((symbol) => pitchClassOf(parseChordSymbol(symbol).root))).size > 1

export function placeUnder(symbol: string, melody: SpelledNote): ShownKeys {
  const chord = parseChordSymbol(symbol)
  const tones = spellChord(chord.root, chord.quality)
  const pc = pitchClassOf(melody)
  const tone = tones.find((each) => each.pitchClass === pc)
  return voicedUnder(tones, pc, tone ? toneMark(tone) : { tone: 'scale', label: noteName(melody) })
}
