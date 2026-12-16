import {
  midiOf,
  parseNoteName,
  writtenOctave,
  type Accidental,
  type Midi,
  type SpelledNote,
} from '@/shared/lib/music'

export function readPitch(pitch: string): { midi: Midi; spelled: SpelledNote } | null {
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
