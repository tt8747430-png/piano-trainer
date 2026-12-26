import {
  pitchClass,
  readChordSymbol,
  spellChord,
  type Chord,
  type Key,
  type Midi,
  type PlacedTone,
  type RowPosition,
  voiceLead,
} from '@/shared/lib/music'
import { voicingsMusic, type WrittenVoicing } from '@/shared/lib/schedule'
import type { RowChord } from './chord-row'
import { notesShown } from './notes-example'
import { nameMark, NO_KEYS, toneMark, type KeyMark, type ShownKeys } from '@/shared/ui'

export const chordShown = (placed: readonly PlacedTone[]): ShownKeys => ({
  keys: placed.map((key) => key.midi),
  marks: new Map(placed.map((key) => [key.midi, toneMark(key.tone)])),
})

export const scaleShown = (placed: readonly PlacedTone[]): ShownKeys => ({
  keys: placed.map((key) => key.midi),
  marks: new Map(
    placed.map((key) => [
      key.midi,
      { tone: key.tone.role === 'root' ? 'tonic' : 'scale', label: key.tone.note },
    ]),
  ),
})

export function voicedShown(chord: Chord, keys: readonly Midi[]): ShownKeys {
  const tones = spellChord(chord.root, chord.quality)
  const marks = new Map<Midi, KeyMark>()
  for (const key of keys) {
    const tone = tones.find((each) => each.pitchClass === pitchClass(key))
    if (tone) marks.set(key, nameMark(tone))
    else if (chord.bass) marks.set(key, { tone: 'scale', label: chord.bass })
  }
  return { keys, marks }
}

export function voicingShown(voicing: WrittenVoicing, key?: Key): ShownKeys {
  const { keys, marks } = notesShown(voicingsMusic([voicing], key))
  const chord = readChordSymbol(voicing.symbol)
  return {
    keys,
    marks: chord ? new Map([...marks, ...voicedShown(chord, keys).marks]) : marks,
  }
}

export function firstChordShown(chords: readonly RowChord[], position?: RowPosition): ShownKeys {
  const first = chords[0]
  if (!first) return NO_KEYS
  return voicedShown(
    first.chord,
    voiceLead(
      chords.map(({ chord }) => chord),
      position,
    )[0] ?? [],
  )
}
