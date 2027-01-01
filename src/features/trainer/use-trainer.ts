import { useEffect, useEffectEvent, useRef, useState } from 'react'
import type { QuizAnswer, RunKey, FinishedRun } from '@/entities/progress'
import type { Midi } from '@piano/music'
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
  isWhole,
  runAnswered,
  runShown,
  runSummary,
  savedAnswers,
  startRun,
  stopRun,
  type RunState,
  type RunSummary,
} from './run'

const AUTO_NEXT_MS = 900

export interface TrainerRun {
  readonly round: RoundState
  readonly run: RunState
  readonly number: number
  readonly summary: RunSummary | null
  toggleKey(key: Midi): void
  pressKey(key: Midi): void
  playKeys(keys: readonly Midi[]): void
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

interface TrainerRecord {
  answered(answer: QuizAnswer | null, at: Date): void
  ran(key: RunKey, run: FinishedRun, at: Date): void
}

export interface TrainerOptions {
  readonly record: TrainerRecord
  readonly rounds: number
  readonly questions?: readonly Question[] | undefined
  readonly ended?: RunState | undefined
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
  const { audio } = useServices()
  const play = usePlay()
  const playback = usePlayback<'round'>()
  const asked = options.questions?.length ? options.questions : null
  const rounds = asked ? asked.length : options.rounds
  const first = () => startRound(asked?.[0] ?? drawRound(asks, { index: 0, random }))
  const { ended } = options
  const [round, setRound] = useState<RoundState>(() => {
    const last = ended?.answered.at(-1)
    return last ? startRound(last.question) : first()
  })
  const [run, setRun] = useState<RunState>(() => ended ?? startRun(rounds, now(), asked !== null))
  const [summed, setSummed] = useState(ended !== undefined)
  const current = useRef({ round, run })
  const reviewing = useRef<readonly Question[] | null>(asked)
  const { question, result } = round

  const { start } = playback
  useEffect(() => {
    if (!summed && heardFirst(question)) start('round', roundSounds(question))
  }, [question, start, summed])

  useEffect(() => () => audio.stop(), [audio])

  const commit = (next: { round: RoundState; run: RunState }) => {
    current.current = next
    setRound(next.round)
    setRun(next.run)
  }

  const send = (event: RoundEvent) => {
    const before = current.current
    const after = roundReducer(before.round, event)
    if (after === before.round) return
    const answered = !before.round.result && after.result
    commit({
      round: after,
      run: answered ? runAnswered(before.run, after, now()) : before.run,
    })
    if (!answered) return
    options.record.answered(answerOf(after), new Date())
    if (!heardFirst(after.question)) play(roundSounds(after.question))
  }

  const sumUp = (ended: RunState) => {
    audio.stop()
    const summary = runSummary(ended)
    if (options.runKey && ended.answered.length > 0 && !summary.cards) {
      const { accuracy, bestStreak, answered, averageMs } = summary
      options.record.ran(
        options.runKey,
        {
          accuracy,
          streak: bestStreak,
          answered,
          averageMs,
          answers: savedAnswers(ended),
          whole: !ended.review && isWhole(ended),
        },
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
    audio.stop()
    const question =
      reviewing.current?.[going.answered.length] ??
      drawRound(asks, {
        index: going.answered.length,
        random,
        before: going.answered.map((answered) => answered.question),
      })
    commit({ round: startRound(question), run: runShown(going, now()) })
  }

  const moveOn = useEffectEvent(next)
  const settled = result?.correct === true || result?.kind === 'revealed'
  const autoNext = options.autoNext === true && settled && !summed
  useEffect(() => {
    if (!autoNext) return
    const timer = setTimeout(moveOn, AUTO_NEXT_MS)
    return () => clearTimeout(timer)
  }, [autoNext, round])

  const timeUp = useEffectEvent(() => send({ type: 'timeUp' }))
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
    playKeys: (keys) => send({ type: 'playKeys', keys }),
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
      reviewing.current = asked
      commit({ round: first(), run: startRun(rounds, now(), asked !== null) })
      setSummed(false)
    },
    review() {
      const missed = runSummary(current.current.run).missed
      const [opening] = missed
      if (!opening) return
      audio.stop()
      reviewing.current = missed
      commit({ round: startRound(opening), run: startRun(missed.length, now(), true) })
      setSummed(false)
    },
    hear() {
      playback.toggle('round', () => roundSounds(current.current.round.question))
    },
    hearing: playback.playing === 'round',
  }
}
