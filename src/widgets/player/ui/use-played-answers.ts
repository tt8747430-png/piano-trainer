import { useEffect, useRef } from 'react'
import {
  isMidiConnected,
  useMidiChord,
  useMidiConnection,
  useMidiKeyDown,
} from '@/features/playback'
import { isWholeChord, playsAnswer, type TrainerRun } from '@/features/trainer'
import type { Midi } from '@piano/music'

const GOES_ON = ['build-chord', 'build-interval', 'read-note']

export function usePlayedAnswers(trainer: TrainerRun): { readonly goesOn: boolean } {
  const { question, result } = trainer.round
  const connected = isMidiConnected(useMidiConnection().connection)
  const sinceAnswer = useRef(new Set<Midi>())
  useEffect(() => sinceAnswer.current.clear(), [result])
  useMidiKeyDown((key) => {
    if (result) sinceAnswer.current.add(key)
  })
  useMidiChord((keys) => {
    if (!result) {
      if (isWholeChord(question, keys)) trainer.playChord(keys)
    } else if (keys.every((key) => sinceAnswer.current.has(key)) && playsAnswer(question, keys))
      trainer.next()
  })
  return { goesOn: connected && result !== null && GOES_ON.includes(question.mode) }
}
