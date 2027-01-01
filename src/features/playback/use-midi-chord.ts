import { useEffect, useEffectEvent } from 'react'
import type { Midi } from '@piano/music'
import { useServices } from '@/shared/lib/services'
import { chordsAfter, NO_KEYS } from './model/struck-chords'

export function useMidiChord(
  onChord: (keys: readonly Midi[]) => void,
  { alone = false }: { readonly alone?: boolean } = {},
): void {
  const { midi } = useServices()
  const played = useEffectEvent(onChord)
  useEffect(() => {
    let playing = NO_KEYS
    return midi?.onNote(
      (event) => {
        const after = chordsAfter(playing, event)
        playing = after.playing
        if (after.chord) played(after.chord)
      },
      alone ? 'alone' : 'in-turn',
    )
  }, [midi, alone])
}
