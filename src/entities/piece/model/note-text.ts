import {
  midiOf,
  parseNoteName,
  writtenOctave,
  type Accidental,
  type Midi,
  type SpelledNote,
} from '@piano/music'

interface Pitch {
  readonly midi: Midi
  readonly spelled: SpelledNote
}

const known = new Map<string, Pitch>()

export function readPitch(text: string): Pitch | null {
  const before = known.get(text)
  if (before) return before
  const pitch = pitchOf(text)
  if (pitch) known.set(text, pitch)
  return pitch
}

function pitchOf(pitch: string): Pitch | null {
  const written = /^(.+?)(\d)$/.exec(pitch)
  const spelled = written?.[1] ? parseNoteName(written[1]) : null
  if (!written || !spelled) return null
  try {
    return { midi: midiOf(spelled, Number(written[2])), spelled }
  } catch (error) {
    if (error instanceof RangeError) return null
    throw error
  }
}

const ASCII_ACCIDENTALS: Readonly<Record<Accidental, string>> = {
  [-3]: 'bbb',
  [-2]: 'bb',
  [-1]: 'b',
  0: '',
  1: '#',
  2: '##',
  3: '###',
}

export const pitchText = (n: { readonly midi: Midi; readonly spelled: SpelledNote }): string =>
  `${n.spelled.letter}${ASCII_ACCIDENTALS[n.spelled.accidental]}${writtenOctave(n.midi, n.spelled)}`
