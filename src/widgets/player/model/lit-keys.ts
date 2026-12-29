import { NONE_SHOWN, type KeyMark, type ShownKeys } from '@piano/ui/music'
import { withFingers } from '@/features/playback'
import {
  handsReach,
  midi,
  pitchClassOf,
  printedChord,
  spellChord,
  type Chord,
  type KeyRange,
  type Midi,
  type SpelledNote,
} from '@piano/music'

const LEFT_FROM = 43

export const CHORD_PLAYER_KEYS: KeyRange = { from: midi(41), to: midi(69) }

export const CHORD_PLAYER_LAPTOP_KEYS: KeyRange = { from: midi(36), to: midi(96) }

export const WIDER_THAN_PHONE = '(min-width: 37.5rem)'

const inOctave = (note: SpelledNote, from: number): Midi =>
  midi(from + ((((pitchClassOf(note) - from) % 12) + 12) % 12))

export function litKeys(chord: Chord | undefined): ShownKeys {
  if (!chord) return NONE_SHOWN
  const name = printedChord(chord)
  const known = SHOWN.get(name)
  if (known) return known
  const shown = keysOf(chord)
  SHOWN.set(name, shown)
  return shown
}

const SHOWN = new Map<string, ShownKeys>()

function keysOf(chord: Chord): ShownKeys {
  const bass = chord.bass ?? chord.root
  const low = inOctave(bass, LEFT_FROM)
  const over = spellChord(chord.root, chord.quality).map(
    ({ note }) => [inOctave(note, low + 1), note] as const,
  )
  const reach = handsReach({ lh: [low], rh: over.map(([key]) => key) })
  const moved = reach.fits ? [] : reach.move
  const marks = new Map<Midi, KeyMark>([[low, { tone: 'lh', note: bass }]])
  for (const [key, note] of over) marks.set(key, { tone: moved.includes(key) ? 'lh' : 'rh', note })
  return { keys: [...marks.keys()].sort((x, y) => x - y), marks: withFingers(marks) }
}
