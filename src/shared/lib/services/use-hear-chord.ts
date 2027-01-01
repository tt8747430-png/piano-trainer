import type { Midi } from '@piano/music'
import { chordSounds } from '@/shared/lib/schedule'
import { usePlayback } from './use-playback'

const idOf = (keys: readonly Midi[]): string => keys.join(' ')
const soundsOf = (keys: readonly Midi[]) => chordSounds(keys, { arpeggio: false })

export interface HeardChord {
  readonly playing: boolean
  readonly silent: boolean
  toggle(): void
  sound(keys: readonly Midi[]): void
}

export function useHearChord(keys: readonly Midi[]): HeardChord {
  const playback = usePlayback<string>()
  return {
    playing: playback.playing === idOf(keys),
    silent: playback.playing === null,
    toggle: () => playback.toggle(idOf(keys), () => soundsOf(keys)),
    sound: (other) => playback.start(idOf(other), soundsOf(other)),
  }
}
