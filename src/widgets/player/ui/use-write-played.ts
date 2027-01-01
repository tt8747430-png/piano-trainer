import { useState } from 'react'
import { useChordsPlayedIn } from '@/features/playback'
import { chordPlayed } from '@piano/music'
import type { ChordTrackInHand } from '../model/use-chord-track'
import type { ChartEdits } from './use-chart-edits'

type Step = ChordTrackInHand['history']['undo'][number]

export interface WritePlayed {
  readonly on: boolean
  readonly missed: boolean
  readonly canTakeBack: boolean
  turn(on: boolean): void
  takeBack(): void
}

export function useWritePlayed({
  hand,
  edits,
  rests,
}: {
  hand: ChordTrackInHand
  edits: Pick<ChartEdits, 'writeChord'>
  rests: boolean
}): WritePlayed {
  const [on, setOn] = useState(false)
  const [missed, setMissed] = useState(false)
  const [written, setWritten] = useState<readonly Step[]>([])
  const last = written.at(-1)
  const canTakeBack = last !== undefined && hand.history.undo.at(-1) === last
  const takeBack = () => {
    setMissed(false)
    if (!canTakeBack) return
    setWritten(written.slice(0, -1))
    hand.undo()
  }
  useChordsPlayedIn({
    on: on && !rests,
    onChord: (keys) => {
      const chord = chordPlayed(keys, hand.shown.key)
      setMissed(!chord && keys.length > 1)
      if (!chord) return
      edits.writeChord(chord)
      const step = hand.history.undo.at(-1)
      if (step) setWritten([...written, step])
    },
    onTakeBack: takeBack,
  })
  return {
    on,
    missed,
    canTakeBack,
    turn: (next) => {
      setMissed(false)
      setOn(next)
    },
    takeBack,
  }
}
