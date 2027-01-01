import { useEffect, useRef } from 'react'
import {
  isMidiConnected,
  useMidiChord,
  useMidiConnection,
  useMidiKeyDown,
} from '@/features/playback'
import { playsAnswer, wholeAnswer, type TrainerRun } from '@/features/trainer'
import type { Midi } from '@piano/music'

const GOES_ON = ['build-chord', 'build-scale', 'build-interval', 'read-note']
const LONGEST_LINE = 16

export function usePlayedAnswers(trainer: TrainerRun): { readonly goesOn: boolean } {
  const { question, selected, result } = trainer.round
  const connected = isMidiConnected(useMidiConnection().connection)
  const line = useRef<readonly Midi[]>([])
  const cleared = selected.length === 0
  useEffect(() => {
    line.current = []
  }, [question, result])
  useEffect(() => {
    if (cleared) line.current = []
  }, [cleared])
  useMidiKeyDown((key) => {
    line.current = [...line.current, key].slice(-LONGEST_LINE)
  })
  useMidiChord((together) => {
    const played = { together, line: line.current }
    if (!result) {
      const answer = wholeAnswer(question, played)
      if (answer) trainer.playKeys(answer)
    } else if (together.every((key) => line.current.includes(key))) {
      if (playsAnswer(question, played)) trainer.next()
      else if (wholeAnswer(question, played)) line.current = []
    }
  })
  return { goesOn: connected && result !== null && GOES_ON.includes(question.mode) }
}
