import { useState } from 'react'
import { useMidiKeyDown } from '@/features/playback'
import type { Tick } from '@piano/music'
import type { TimedMusic } from '@piano/music/notation'
import { scalePlace } from './scale-place'

export function usePlayedStep(music: TimedMusic): Tick | null {
  const [place, setPlace] = useState<{ readonly music: TimedMusic; readonly at: number | null }>({
    music,
    at: null,
  })
  const steps = [...new Map(music.notes.map((note) => [note.startTick, note.midi]))].toSorted(
    ([a], [b]) => a - b,
  )
  const at = place.music === music ? place.at : null
  useMidiKeyDown((key) =>
    setPlace((was) => ({
      music,
      at: scalePlace(
        steps.map(([, step]) => step),
        was.music === music ? was.at : null,
        key,
      ),
    })),
  )
  return at === null ? null : (steps[at]?.[0] ?? null)
}
