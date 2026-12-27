import { useNoteSpelling } from '../lib/note-spelling'
import { useMemo } from 'react'
import { pitchNamer, type PitchNamer } from '@piano/music'
import { useOctaveShift } from './octave-shift'

export function usePitchName(): PitchNamer {
  const shift = useOctaveShift()
  const spell = useNoteSpelling()
  return useMemo(() => pitchNamer(shift, spell), [shift, spell])
}
