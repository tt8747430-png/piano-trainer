import { PIANO_LAYOUT } from '../../lib/keyboard-layout'
import { useNoteSpelling } from '../../lib/note-spelling'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useOctaveShift } from '../octave-shift'
import { isBlackKey, pitchClass, plainSpelling, writtenOctave, type Midi } from '@piano/music'

export function useKeyNames(): ReadonlyMap<Midi, string> {
  const { t } = useTranslation('common')
  const shift = useOctaveShift()
  const spell = useNoteSpelling()
  return useMemo(
    () =>
      new Map(
        PIANO_LAYOUT.keys.map(({ midi }) => {
          const spelled = plainSpelling(pitchClass(midi), true)
          const name = t(isBlackKey(midi) ? 'note.sharp' : 'note.natural', {
            letter: spell({ ...spelled, accidental: 0 }),
            octave: writtenOctave(midi, spelled) + shift,
          })
          return [midi, name]
        }),
      ),
    [t, shift, spell],
  )
}
