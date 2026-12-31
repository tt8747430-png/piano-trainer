import { PIANO_LAYOUT } from '../keyboard-layout'
import { useNoteSpelling } from '../../lib/note-spelling'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useOctaveShift } from '../octave-shift'
import {
  pitchClass,
  plainSpelling,
  writtenOctave,
  type Accidental,
  type Midi,
  type SpelledNote,
} from '@piano/music'
import type { KeyMarks } from './key-look'

const SAID = {
  [-3]: 'note.tripleFlat',
  [-2]: 'note.doubleFlat',
  [-1]: 'note.flat',
  0: 'note.natural',
  1: 'note.sharp',
  2: 'note.doubleSharp',
  3: 'note.tripleSharp',
} as const satisfies Record<Accidental, string>

function moreFlats(marks: KeyMarks | undefined): boolean {
  let lean = 0
  for (const { note } of marks?.values() ?? []) lean += Math.sign(note?.accidental ?? 0)
  return lean < 0
}

export function useKeyNames(marks: KeyMarks | undefined): ReadonlyMap<Midi, string> {
  const { t } = useTranslation('common')
  const shift = useOctaveShift()
  const spell = useNoteSpelling()
  const flats = moreFlats(marks)
  const { say, plain } = useMemo(() => {
    const said = (key: Midi, note: SpelledNote) =>
      t(SAID[note.accidental], {
        letter: spell({ ...note, accidental: 0 }),
        octave: writtenOctave(key, note) + shift,
      })
    return {
      say: said,
      plain: PIANO_LAYOUT.keys.map(
        ({ midi }) => [midi, said(midi, plainSpelling(pitchClass(midi), !flats))] as const,
      ),
    }
  }, [t, shift, spell, flats])
  return useMemo(() => {
    const names = new Map(plain)
    for (const [key, { note }] of marks ?? []) if (note) names.set(key, say(key, note))
    return names
  }, [plain, say, marks])
}
