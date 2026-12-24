import { selectTuner, useSettings } from '@/entities/settings'
import type { OpenMicrophone } from '@/shared/api/audio'
import {
  CHORD_FRAMES,
  hearChord,
  levelOf,
  NO_CHORD_HEARD,
  steadyChord,
  type ChordHearing,
  type Midi,
} from '@/shared/lib/music'
import { useMicrophone, type MicrophoneInput } from './use-microphone'

const CHORDS = { frames: CHORD_FRAMES, everyMs: 120, nothing: NO_CHORD_HEARD } as const

export function useMicrophoneChords(
  active: boolean,
  onChord: (keys: readonly Midi[]) => void,
  microphone?: OpenMicrophone,
): MicrophoneInput {
  const { a4 } = useSettings(selectTuner)
  return useMicrophone<ChordHearing>(
    active,
    CHORDS,
    (before, samples, sampleRate) => {
      const { hearing, chord } = steadyChord(
        before,
        hearChord(samples, sampleRate, a4),
        levelOf(samples),
      )
      if (chord) onChord(chord)
      return hearing
    },
    microphone,
  )
}
