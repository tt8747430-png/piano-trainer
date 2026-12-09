import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { PIANO_LAYOUT } from '@/shared/lib'
import { useOctaveShift } from '../octave-shift'
import { isBlackKey, octaveOf, pitchClass, plainSpelling, type Midi } from '@/shared/lib/music'

export function useKeyNames(): ReadonlyMap<Midi, string> {
  const { t } = useTranslation('common')
  const shift = useOctaveShift()
  return useMemo(
    () =>
      new Map(
        PIANO_LAYOUT.keys.map(({ midi }) => {
          const spelled = plainSpelling(pitchClass(midi), true)
          const name = t(isBlackKey(midi) ? 'note.sharp' : 'note.natural', {
            letter: spelled.letter,
            octave: octaveOf(midi) + shift,
          })
          return [midi, name]
        }),
      ),
    [t, shift],
  )
}
