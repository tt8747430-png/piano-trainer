import type { Midi } from '@piano/music'
import { isHandful } from './model/handful'
import { useMidiChord } from './use-midi-chord'
import { useMidiCommands } from './use-midi-commands'

export function useChordsPlayedIn({
  on,
  onChord,
  onTakeBack,
  onPlay,
  alone,
}: {
  on: boolean
  onChord: (keys: readonly Midi[]) => void
  onTakeBack: () => void
  onPlay?: (() => void) | undefined
  alone?: boolean
}): void {
  useMidiChord(
    (keys) => {
      if (!on) return
      if (isHandful(keys)) onTakeBack()
      else onChord(keys)
    },
    { alone: on && alone === true },
  )
  useMidiCommands(on ? { undo: onTakeBack, ...(onPlay ? { play: onPlay } : {}) } : {})
}
