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
  bothHands,
  chordFingering,
  handsFingering,
  keyboardRange,
  splitHands,
  type HandKeys,
  type KeyFinger,
  pitchClass,
  readChordSymbol,
  spellChord,
  type Chord,
  type Finger,
  type Hand,
  type Key,
  type KeysAround,
  type Midi,
  type PlacedTone,
  type RowPosition,
  voiceProgression,
} from '@piano/music'
import type { TimedMusic } from '@piano/music/notation'
import { voicingsMusic, type WrittenVoicing } from '@/shared/lib/schedule'
import type { RowChord } from './chord-row'
import { satbShown } from './satb'

export function notesShown({ notes }: TimedMusic): ShownKeys {
  const marks = new Map<Midi, KeyMark>()
  for (const { midi, spelled } of notes) marks.set(midi, { tone: 'scale', note: spelled })
  return { keys: [...marks.keys()].sort((a, b) => a - b), marks }
}

export function withFingers(marks: KeyMarks): KeyMarks {
  const asked = [...marks].filter(([, { state }]) => !state)
  const of = (hand: Hand) => asked.flatMap(([key, { tone }]) => (tone === hand ? [key] : []))
  const hands: HandKeys = { lh: of('lh'), rh: of('rh') }
  const named = bothHands(hands).length === asked.length
  return fingered(marks, named ? handsFingering(hands) : chordFingering(asked.map(([key]) => key)))
}

function fingered(marks: KeyMarks, fingers: ReadonlyMap<Midi, KeyFinger>): KeyMarks {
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

export function voicedShown(chord: Chord, hands: HandKeys): ShownKeys {
  const keys = bothHands(hands)
  const tones = spellChord(chord.root, chord.quality)
  const marks = new Map<Midi, KeyMark>()
  for (const key of keys) {
    const tone = tones.find((each) => each.pitchClass === pitchClass(key))
    if (tone) marks.set(key, nameMark(tone))
    else if (chord.bass) marks.set(key, { tone: 'scale', note: chord.bass })
  }
  return { keys, marks: fingered(marks, handsFingering(hands)) }
}

export function voicingShown(
  voicing: WrittenVoicing,
  {
    key,
    satb = false,
    before,
  }: { key?: Key | undefined; satb?: boolean; before?: readonly Midi[] | undefined } = {},
): ShownKeys {
  const { keys, marks } = notesShown(voicingsMusic([voicing], key))
  const chord = readChordSymbol(voicing.symbol)
  if (satb && chord) return satbShown(chord, keys, before)
  return {
    keys,
    marks: chord ? new Map([...marks, ...voicedShown(chord, splitHands(keys)).marks]) : marks,
  }
}

export function rowRange(
  chords: readonly RowChord[],
  position: RowPosition,
  least: KeysAround,
): KeysAround {
  const keys = voiceProgression(
    chords.map(({ chord }) => chord),
    position,
  ).flatMap(bothHands)
  return { phone: keyboardRange(keys, least.phone), laptop: keyboardRange(keys, least.laptop) }
}

export function firstChordShown(chords: readonly RowChord[], position?: RowPosition): ShownKeys {
  const first = chords[0]
  if (!first) return NONE_SHOWN
  const [hands] = voiceProgression(
    chords.map(({ chord }) => chord),
    position,
  )
  return hands ? voicedShown(first.chord, hands) : NONE_SHOWN
}
