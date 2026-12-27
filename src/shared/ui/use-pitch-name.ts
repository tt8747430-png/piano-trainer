import { useMemo } from 'react'
import { useNoteSpelling } from '@/shared/i18n'
import { pitchNamer, type PitchNamer } from '@/shared/lib/music'
import { useOctaveShift } from './octave-shift'

export function usePitchName(): PitchNamer {
  const shift = useOctaveShift()
  const spell = useNoteSpelling()
  return useMemo(() => pitchNamer(shift, spell), [shift, spell])
}
