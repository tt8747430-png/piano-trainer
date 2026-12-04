import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { useProgressStoreApi, type RunKey } from '@/entities/progress'
import { recordAnswer } from '@/features/record-answer'
import { recordDay, usePracticeClock } from '@/features/record-practised'
import { recordRun } from '@/features/record-run'
import type { Midi } from '@/shared/lib/music'
import { usePlay, usePlayback, useServices } from '@/shared/lib/services'
import { drawRound, type Asks } from './draw'
import { heardFirst, roundSounds } from './round-keys'
import {
  answerOf,
  roundReducer,
  startRound,
  type Question,
  type RoundEvent,
  type RoundState,
} from './round-machine'
import {
  runAnswered,
  runShown,
  runSummary,
  startRun,
  stopRun,
  type RunState,
  type RunSummary,
} from './run'

export const AUTO_NEXT_MS = 900

export interface TrainerRun {
  readonly round: RoundState
  readonly run: RunState
  readonly number: number
  readonly summary: RunSummary | null
  toggleKey(key: Midi): void
  pressKey(key: Midi): void
  clear(): void
  check(): void
  choose(option: string): void
  reveal(): void
  next(): void
  stop(): void
  again(): void
  review(): void
  hear(): void
  readonly hearing: boolean
}

export interface TrainerOptions {
  readonly rounds: number
  readonly runKey?: RunKey
  readonly autoNext?: boolean
  readonly limit?: number
  readonly random?: () => number
  readonly now?: () => number
}

const clock = () => performance.now()

export function useTrainer(asks: Asks, options: TrainerOptions): TrainerRun {
  const random = options.random ?? Math.random
  const now = options.now ?? clock
  const store = useProgressStoreApi()
  const { audio } = useServices()
  const play = usePlay()
  const playback = usePlayback<'round'>()
  const first = () => startRound(drawRound(asks, { index: 0, random }))
  const [round, setRound] = useState<RoundState>(first)
  const [run, setRun] = useState<RunState>(() => startRun(options.rounds, now()))
  const [summed, setSummed] = useState(false)
  const current = useRef({ round, run })
  const reviewing = useRef<readonly Question[] | null>(null)
  const { question, result } = round

  const { start } = playback
  useEffect(() => {
    if (heardFirst(question)) start('round', roundSounds(question))
  }, [question, start])

  useEffect(() => () => audio.stop(), [audio])

  const commit = (next: { round: RoundState; run: RunState }) => {
    current.current = next
    setRound(next.round)
    setRun(next.run)
  }

  const practiceClock = usePracticeClock(false)
  const send = (event: RoundEvent) => {
    const before = current.current
    const after = roundReducer(before.round, event)
    if (after === before.round) return
    const answered = !before.round.result && after.result
    commit({
      round: after,
      run: answered
        ? runAnswered(before.run, after.question, after.result.correct, now())
        : before.run,
    })
    if (!answered) return
    const answeredAt = new Date()
    recordDay(store, answeredAt)
    practiceClock.touch()
    const answer = answerOf(after)
    if (answer) recordAnswer(store, answer, answeredAt)
    if (!heardFirst(after.question)) play(roundSounds(after.question))
  }

  const sumUp = (ended: RunState) => {
    const summary = runSummary(ended)
    if (options.runKey && ended.answered.length > 0 && !summary.cards) {
      const { accuracy, bestStreak, answered, averageMs } = summary
      recordRun(
        store,
        options.runKey,
        { accuracy, streak: bestStreak, answered, averageMs },
        new Date(),
      )
    }
    setSummed(true)
  }

  const next = () => {
    const { round: shown, run: going } = current.current
    if (!shown.result) return
    if (going.over) {
      sumUp(going)
      return
    }
    const question =
      reviewing.current?.[going.answered.length] ??
      drawRound(asks, { index: going.answered.length, random, previous: shown.question })
    commit({ round: startRound(question), run: runShown(going, now()) })
  }

  const moveOn = useEffectEvent(next)
  const autoNext = options.autoNext === true && result?.correct === true && !summed
  useEffect(() => {
    if (!autoNext) return
    const timer = setTimeout(moveOn, AUTO_NEXT_MS)
    return () => clearTimeout(timer)
  }, [autoNext, round])

  const timeUp = useEffectEvent(() => send({ type: 'reveal' }))
  const limitMs = (options.limit ?? 0) * 1000
  const waiting = limitMs > 0 && result === null && !summed
  useEffect(() => {
    if (!waiting) return
    const timer = setTimeout(timeUp, limitMs)
    return () => clearTimeout(timer)
  }, [waiting, limitMs, question])

  return {
    round,
    run,
    number: run.answered.length + (result ? 0 : 1),
    summary: summed ? runSummary(run) : null,
    toggleKey: (key) => send({ type: 'toggleKey', midi: key }),
    pressKey: (key) => send({ type: 'pressKey', midi: key }),
    clear: () => send({ type: 'clear' }),
    check: () => send({ type: 'check' }),
    choose: (option) => send({ type: 'choose', option }),
    reveal: () => send({ type: 'reveal' }),
    next,
    stop() {
      const stopped = stopRun(current.current.run)
      commit({ round: current.current.round, run: stopped })
      sumUp(stopped)
    },
    again() {
      audio.stop()
      reviewing.current = null
      commit({ round: first(), run: startRun(options.rounds, now()) })
      setSummed(false)
    },
    review() {
      const missed = runSummary(current.current.run).missed
      const [opening] = missed
      if (!opening) return
      audio.stop()
      reviewing.current = missed
      commit({ round: startRound(opening), run: startRun(missed.length, now()) })
      setSummed(false)
    },
    hear() {
      playback.toggle('round', () => roundSounds(current.current.round.question))
    },
    hearing: playback.playing === 'round',
  }
}
