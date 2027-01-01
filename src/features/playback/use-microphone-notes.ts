import { selectTuner, useSettings } from '@/entities/settings'
import type { OpenMicrophone } from '@/shared/api/audio'
import {
  detectPitchSoon,
  hear,
  levelOf,
  midi,
  nearestNote,
  NOTHING_HEARD,
  type Hearing,
  type Midi,
} from '@piano/music'
import { useMicrophone, type MicrophoneInput } from './use-microphone'

const NOTES = { frames: 4096, everyMs: 50, nothing: NOTHING_HEARD } as const

export function useMicrophoneNotes(
  active: boolean,
  onKey: (key: Midi) => void,
  microphone?: OpenMicrophone,
): MicrophoneInput {
  const { a4 } = useSettings(selectTuner)
  return useMicrophone<Hearing>(
    active,
    NOTES,
    (before, samples, sampleRate) => {
      const frequency = detectPitchSoon(samples, sampleRate)
      const { hearing, onset } = hear(
        before,
        frequency === null ? null : midi(nearestNote(frequency, a4)),
        levelOf(samples),
      )
      if (onset !== null) onKey(onset)
      return hearing
    },
    microphone,
  )
}
