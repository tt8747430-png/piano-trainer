import {
  keyScale,
  LETTERS,
  midiOf,
  note,
  spellScale,
  topLineStep,
  type Clef,
  type Key,
  type Midi,
  type SpelledNote,
} from '@/shared/lib/music'

export function noteAtStaffY(
  clef: Clef,
  y: number,
  lines: { readonly top: number; readonly bottom: number },
  key: Key,
): { readonly midi: Midi; readonly spelled: SpelledNote } {
  const step = (lines.bottom - lines.top) / 8
  const index = topLineStep(clef) - Math.round((y - lines.top) / step)
  const letter = LETTERS[((index % 7) + 7) % 7] ?? 'C'
  const accidental =
    spellScale(key.tonic, keyScale(key)).find((tone) => tone.note.letter === letter)?.note
      .accidental ?? 0
  const spelled = note(letter, accidental)
  return { midi: midiOf(spelled, Math.floor(index / 7)), spelled }
}

export const stepsDragged = (
  dy: number,
  lines: { readonly top: number; readonly bottom: number },
) => Math.round(-dy / ((lines.bottom - lines.top) / 8)) || 0
