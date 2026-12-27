import type { DiagramChord } from '@/features/playback'
import { pitchClass, type Midi } from '@piano/music'

export function holdsChord(
  keys: Iterable<Midi>,
  chord: Pick<DiagramChord, 'keys' | 'pitchClasses'>,
): boolean {
  const held = new Set([...keys].map((key) => pitchClass(key)))
  return (
    held.size > 0 &&
    chord.keys.every((key) => held.has(pitchClass(key))) &&
    [...held].every((pc) => chord.pitchClasses.includes(pc))
  )
}
