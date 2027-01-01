import { useEffect, useMemo, useReducer, useState } from 'react'
import type { SavedVoicing } from '@/entities/voicing-library'
import {
  initialPractice,
  practiceReducer,
  useMidiKeyDown,
  type PracticeState,
} from '@/features/playback'
import { voicingDrill } from '@/shared/lib/exercise'
import { drillShapes, type DrillWay, type Midi, type Shape } from '@piano/music'

const NEXT_KEY_MS = 400

export type KeyState = 'done' | 'missed' | 'now' | 'todo'

export interface VoicingDrill {
  readonly shapes: readonly Shape[]
  readonly at: number
  readonly shape: Shape | undefined
  readonly wrong: Midi | null
  readonly done: boolean
  readonly firstTry: number
  readonly seconds: number
  readonly states: readonly KeyState[]
  play(key: Midi): void
  skip(): void
}

export const startDrill = (shapes: readonly Shape[]): PracticeState =>
  practiceReducer(initialPractice(voicingDrill(shapes), 'wait', 'both'), { type: 'play' })

export function useVoicingDrill(voicing: SavedVoicing, way: DrillWay): VoicingDrill {
  const shapes = useMemo(() => drillShapes(voicing, way), [voicing, way])
  const [state, dispatch] = useReducer(practiceReducer, shapes, startDrill)
  const [skipped, setSkipped] = useState<ReadonlySet<number>>(new Set())
  const [started, setStarted] = useState<number | null>(null)
  const [ended, setEnded] = useState<number | null>(null)
  const done = state.outcome === 'finished'
  const at = done ? shapes.length : state.beatGroup
  const begin = () => setStarted((since) => since ?? Date.now())
  const play = (key: Midi) => {
    if (done) return
    begin()
    dispatch({ type: 'noteOn', midi: key })
  }
  useMidiKeyDown(play)
  const last = state.beatGroup === shapes.length - 1
  useEffect(() => {
    if (state.outcome !== 'correct') return
    const id = setTimeout(() => {
      if (last) setEnded(Date.now())
      dispatch({ type: 'advance', arrival: state.arrival })
    }, NEXT_KEY_MS)
    return () => clearTimeout(id)
  }, [state.outcome, state.arrival, last])
  const missed = (index: number) => skipped.has(index) || (state.slips[index] ?? 0) > 0
  const states = shapes.map((_, index): KeyState =>
    index < at ? (missed(index) ? 'missed' : 'done') : index === at ? 'now' : 'todo',
  )
  return {
    shapes,
    at,
    shape: shapes[at],
    wrong: state.outcome === 'wrong' ? state.wrong : null,
    done,
    firstTry: states.filter((each) => each === 'done').length,
    seconds: started !== null && ended !== null ? Math.round((ended - started) / 1000) : 0,
    states,
    play,
    skip: () => {
      begin()
      if (last) setEnded(Date.now())
      if (state.outcome === 'correct') return dispatch({ type: 'advance', arrival: state.arrival })
      setSkipped((now) => new Set([...now, at]))
      dispatch({ type: 'next' })
    },
  }
}
