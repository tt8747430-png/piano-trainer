import {
  nameMark,
  NONE_SHOWN,
  scaleFace,
  toneMark,
  type KeyMark,
  type KeyMarks,
  type ShownKeys,
} from '@piano/ui/music'
import {
  chordFingering,
  pitchClass,
  readChordSymbol,
  spellChord,
  type Chord,
  type Finger,
  type Hand,
  type Key,
  type Midi,
  type PlacedTone,
  type RowPosition,
  voiceLead,
} from '@piano/music'
import type { TimedMusic } from '@piano/music/notation'
import { voicingsMusic, type WrittenVoicing } from '@/shared/lib/schedule'
import type { RowChord } from './chord-row'

export function notesShown({ notes }: TimedMusic): ShownKeys {
  const marks = new Map<Midi, KeyMark>()
  for (const { midi, spelled } of notes) marks.set(midi, { tone: 'scale', note: spelled })
  return { keys: [...marks.keys()].sort((a, b) => a - b), marks }
}

export function withFingers(marks: KeyMarks): KeyMarks {
  const asked = [...marks].flatMap(([key, { state }]) => (state ? [] : [key]))
  const fingers = chordFingering(asked)
  return new Map(
    [...marks].map(([key, mark]) => {
      const finger = fingers.get(key)
      return [key, finger ? { ...mark, finger } : mark]
    }),
  )
}

export const hasFingers = (marks: KeyMarks): boolean =>
  [...marks.values()].some(({ finger }) => finger !== undefined)

export const chordShown = (placed: readonly PlacedTone[]): ShownKeys => ({
  keys: placed.map((key) => key.midi),
  marks: withFingers(new Map(placed.map((key) => [key.midi, toneMark(key.tone)]))),
})

export const scaleShown = (
  placed: readonly PlacedTone[],
  fingering?: { readonly hand: Hand; readonly fingers: readonly Finger[] },
): ShownKeys => ({
  keys: placed.map((key) => key.midi),
  marks: new Map(
    placed.map((key, i) => {
      const number = fingering?.fingers[i]
      return [
        key.midi,
        {
          tone: scaleFace(key.tone.role),
          note: key.tone.note,
          ...(fingering && number ? { finger: { hand: fingering.hand, number } } : {}),
        },
      ]
    }),
  ),
})

export function voicedShown(chord: Chord, keys: readonly Midi[]): ShownKeys {
  const tones = spellChord(chord.root, chord.quality)
  const marks = new Map<Midi, KeyMark>()
  for (const key of keys) {
    const tone = tones.find((each) => each.pitchClass === pitchClass(key))
    if (tone) marks.set(key, nameMark(tone))
    else if (chord.bass) marks.set(key, { tone: 'scale', note: chord.bass })
  }
  return { keys, marks: withFingers(marks) }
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
  if (!first) return NONE_SHOWN
  return voicedShown(
    first.chord,
    voiceLead(
      chords.map(({ chord }) => chord),
      position,
    )[0] ?? [],
  )
}
